import { enemies } from "../data/enemies";
import { forestTexts } from "../data/events";
import {
  ARENA_TICKET_RECOVERY_INTERVAL_MS,
  applyArenaRank,
  getArenaOpponent,
  getNextArenaOpponentId,
  resolveArenaBattle,
} from "./arena";
import { canRunAway, enemyAttackPlayer, getPlayerStats, resolveBattle } from "./battle";
import { getEquipmentScore, getRarityLabel, getSellPrice, rollEquipment } from "./equipment";
import { deleteSave, hasSavedGame, loadAutoSettings, saveAutoSettings, saveGame } from "./storage";
import type { Action, ArenaState, AutoSettings, BattleResult, Equipment, GameState, Player, Screen, Toast } from "./types";

export const innCost = 10;
export const RECOVERY_INTERVAL_MS = 3 * 60 * 1000;
export const GAME_STATE_VERSION = 1;

export const initialAutoSettings: AutoSettings = {
  explore: false,
  battle: true,
  heal: true,
  equip: true,
  sell: false,
  intervalMs: 1200,
};

export function createInitialState(): GameState {
  return {
    meta: createGameStateMeta(),
    ui: createUiState(),
    screen: "title",
    messages: ["ぽちぽち勇者と宝箱の森"],
    hasSave: hasSavedGame(),
    auto: loadAutoSettings(initialAutoSettings),
    arena: createInitialArenaState(),
  };
}

function createUiState() {
  return {
    isProcessing: false,
    toasts: [],
  };
}

function createGameStateMeta() {
  return {
    version: GAME_STATE_VERSION,
    client: "browser-beta" as const,
  };
}

function createInitialArenaState(): ArenaState {
  return {
    tickets: {
      current: 3,
      max: 3,
      lastRecoveredAt: Date.now(),
    },
    rank: "E",
    rankPoint: 0,
    point: 0,
    selectedOpponentId: "rookie",
  };
}

export function createPlayer(name: string): Player {
  return {
    name: name.trim() || "ぽちぽち勇者",
    level: 1,
    exp: 0,
    nextExp: 10,
    hp: 30,
    maxHp: 30,
    attack: 5,
    defense: 2,
    gold: 0,
    stamina: {
      current: 30,
      max: 30,
      lastRecoveredAt: Date.now(),
    },
    inventoryLimit: 10,
    equipment: {},
    inventory: [],
  };
}

export function gameReducer(rawState: GameState, action: Action): GameState {
  const state = recoverArenaTickets(recoverStamina(normalizeGameState(rawState)));

  switch (action.type) {
    case "SET_PROCESSING":
      return {
        ...state,
        ui: {
          ...state.ui,
          isProcessing: action.isProcessing,
        },
      };
    case "ADD_TOAST":
      return addToast(state, action.toast);
    case "REMOVE_TOAST":
      return {
        ...state,
        ui: {
          ...state.ui,
          toasts: state.ui.toasts.filter((toast) => toast.id !== action.id),
        },
      };
    case "CLEAR_TOASTS":
      return {
        ...state,
        ui: {
          ...state.ui,
          toasts: [],
        },
      };
    case "START_GAME": {
      const player = createPlayer(action.name);
      return {
        meta: createGameStateMeta(),
        ui: createUiState(),
        screen: "town",
        player,
        messages: [
          `${player.name}の冒険が始まりました。`,
          "ここは小さな冒険者の街。",
          "今日も森の奥から、宝箱のうわさが聞こえてくる。",
        ],
        hasSave: hasSavedGame(),
        auto: { ...state.auto, stopReason: undefined },
        arena: createInitialArenaState(),
      };
    }
    case "LOAD_GAME":
      return recoverArenaTickets(recoverStamina(normalizeGameState(action.state)));
    case "GO_TOWN":
      return withPlayer(state, (player) => ({
        ...state,
        screen: "town",
        previousScreen: undefined,
        player,
        encounter: undefined,
        battleResult: undefined,
        messages: ["街に戻りました。次は何をしましょう？"],
      }));
    case "GO_FOREST":
      if (state.screen !== "town" && state.screen !== "inn") {
        return state;
      }
      return withPlayer(state, (player) => ({
        ...state,
        screen: "forest",
        previousScreen: undefined,
        player,
        encounter: undefined,
        battleResult: undefined,
        messages: ["森の入口に立ちました。", pick(forestTexts)],
      }));
    case "EXPLORE":
      if (state.screen !== "forest" && state.screen !== "battleResult") {
        return state;
      }
      return exploreForest(state);
    case "FIGHT_ENCOUNTER":
      if (state.screen !== "encounter") {
        return state;
      }
      return fightEncounter(state);
    case "RUN_ENCOUNTER":
      if (state.screen !== "encounter") {
        return state;
      }
      return runFromEncounter(state);
    case "AUTO_STEP":
      if (state.ui.isProcessing) {
        return state;
      }
      return autoStep(state);
    case "TOGGLE_AUTO":
      {
        const nextValue = !state.auto[action.key];
        const auto = {
          ...state.auto,
          [action.key]: nextValue,
          stopReason: action.key === "explore" && nextValue ? undefined : state.auto.stopReason,
        };
        saveAutoSettings(auto);
        return {
          ...state,
          auto,
        };
      }
    case "GO_INN":
      if (state.screen !== "town") {
        return state;
      }
      return withPlayer(state, (player) => ({
        ...state,
        screen: "inn",
        previousScreen: undefined,
        player,
        encounter: undefined,
        battleResult: undefined,
        messages: [`宿屋です。${innCost}GでHPを全回復できます。`],
      }));
    case "REST_INN":
      if (state.screen !== "inn") {
        return state;
      }
      return restInn(state);
    case "GO_ARENA":
      if (state.screen !== "town") {
        return state;
      }
      return withPlayer(state, (player) => ({
        ...state,
        screen: "arena",
        previousScreen: undefined,
        player,
        encounter: undefined,
        battleResult: undefined,
        messages: ["闘技場に来ました。相手を選んで、腕試しをしましょう。"],
      }));
    case "SELECT_NEXT_ARENA_OPPONENT":
      if (state.screen !== "arena") {
        return state;
      }
      return {
        ...state,
        arena: {
          ...state.arena,
          selectedOpponentId: getNextArenaOpponentId(state.arena.selectedOpponentId),
        },
        messages: ["対戦相手を変更しました。"],
      };
    case "FIGHT_ARENA":
      if (state.screen !== "arena") {
        return state;
      }
      return fightArena(state);
    case "ARENA_REMATCH":
      if (state.screen !== "arenaResult") {
        return state;
      }
      return fightArena({
        ...state,
        screen: "arena",
        messages: state.messages,
      });
    case "OPEN_EQUIPMENT":
      return withPlayer(state, (player) => ({
        ...state,
        screen: "equipment",
        previousScreen: state.screen === "equipment" ? state.previousScreen : state.screen,
        player,
        messages: ["持っている装備を確認できます。装備したいものを選んでください。"],
      }));
    case "CLOSE_EQUIPMENT":
      return withPlayer(state, (player) => ({
        ...state,
        screen: getReturnScreen(state.previousScreen),
        previousScreen: undefined,
        player,
        messages: ["装備画面を閉じました。"],
      }));
    case "OPEN_SETTINGS":
      return {
        ...state,
        screen: "settings",
        previousScreen: state.screen === "settings" ? state.previousScreen : state.screen,
        messages: ["設定を変更できます。"],
      };
    case "CLOSE_SETTINGS":
      return {
        ...state,
        screen: getReturnScreen(state.previousScreen),
        previousScreen: undefined,
        messages: ["設定画面を閉じました。"],
      };
    case "EQUIP_ITEM":
      return equipItem(state, action.id);
    case "SELL_ITEM":
      return sellItem(state, action.id);
    case "SAVE_GAME":
      saveGame(state);
      return { ...state, hasSave: true, messages: ["セーブしました。"] };
    case "RESET_GAME":
      deleteSave();
      return {
        meta: createGameStateMeta(),
        ui: createUiState(),
        screen: "title",
        messages: ["セーブデータを削除しました。"],
        hasSave: false,
        auto: initialAutoSettings,
        arena: createInitialArenaState(),
      };
    default:
      return state;
  }
}

function fightArena(state: GameState): GameState {
  return withPlayer(state, (player) => {
    if (state.arena.tickets.current <= 0) {
      return {
        ...state,
        player,
        messages: ["闘技場チケットがありません。回復を待ちましょう。"],
      };
    }

    const opponent = getArenaOpponent(state.arena.selectedOpponentId);
    const result = resolveArenaBattle(player, opponent);
    const nextRankPoint = state.arena.rankPoint + result.rankPointGained;
    const nextRank = applyArenaRank(state.arena.rank, nextRankPoint);
    const rankUp = nextRank !== state.arena.rank
      ? { beforeRank: state.arena.rank, afterRank: nextRank }
      : undefined;
    const nextResult = rankUp ? { ...result, rankUp } : result;
    const nextState: GameState = {
      ...state,
      screen: "arenaResult",
      previousScreen: undefined,
      player: {
        ...player,
        hp: nextResult.remainingPlayerHp,
        gold: player.gold + nextResult.goldGained,
      },
      arena: {
        ...state.arena,
        tickets: {
          ...state.arena.tickets,
          current: Math.max(0, state.arena.tickets.current - 1),
        },
        rank: nextRank,
        rankPoint: nextRankPoint,
        point: state.arena.point + nextResult.arenaPointGained,
        lastResult: nextResult,
      },
      messages: [
        nextResult.outcome === "victory"
          ? `${opponent.name}に勝利しました！`
          : `${opponent.name}に敗北しました。`,
      ],
    };

    return rankUp
      ? addToast(nextState, createToast("rare", `ランクアップ！ ${rankUp.beforeRank} → ${rankUp.afterRank}`, "闘技場での評価が上がりました。"))
      : nextState;
  });
}

function exploreForest(state: GameState): GameState {
  return withPlayer(state, (player) => {
    const roll = Math.random();

    if (roll < 0.58) {
      const enemy = pick(enemies);
      return {
        ...state,
        screen: "encounter",
        player,
        encounter: enemy,
        battleResult: undefined,
        messages: [pick(forestTexts), `${enemy.name}があらわれた！`],
      };
    }

    if (roll < 0.74) {
      return {
        ...state,
        screen: "forest",
        player,
        encounter: undefined,
        battleResult: undefined,
        messages: [pick(forestTexts), "今日は静かな森です。何も起きませんでした。"],
      };
    }

    if (roll < 0.86) {
      const gold = randomInt(1, 5);
      return {
        ...state,
        screen: "forest",
        player: { ...player, gold: player.gold + gold },
        encounter: undefined,
        battleResult: undefined,
        messages: [pick(forestTexts), `落ち葉の下から${gold}Gを見つけました。`],
      };
    }

    if (roll < 0.94) {
      const stats = getPlayerStats(player);
      const heal = randomInt(3, 7);
      const healedPlayer = { ...player, hp: Math.min(stats.maxHp, player.hp + heal) };
      return {
        ...state,
        screen: "forest",
        player: healedPlayer,
        encounter: undefined,
        battleResult: undefined,
        messages: [pick(forestTexts), `きれいな泉を見つけ、HPが${heal}回復しました。`],
      };
    }

    const equipment = rollEquipment();
    const equipped = addEquipment(player, equipment, state.auto.equip, state.auto.sell);
    const nextState: GameState = {
      ...state,
      screen: "forest",
      player: equipped.player,
      encounter: undefined,
      battleResult: undefined,
      messages: [
        pick(forestTexts),
        `宝箱を見つけた！ ${equipment.name}を手に入れました。`,
        ...(equipped.action === "autoEquipped"
          ? ["現在装備より強いため、自動装備しました。"]
          : equipped.action === "kept"
            ? ["現在装備の方が強いため、持ち物に入れました。"]
            : equipped.action === "sold"
              ? [`ふつう装備だったため、自動売却しました。+${equipped.soldGold ?? 0}G`]
              : equipped.action === "bagFull"
                ? ["バッグがいっぱいで装備を持てませんでした。"]
            : []),
      ],
    };
    return addEquipmentToast(nextState, equipment, equipped.action, equipped.soldGold);
  });
}

function fightEncounter(state: GameState): GameState {
  if (!state.player || !state.encounter) {
    return state;
  }

  if (state.player.stamina.current <= 0) {
    return stopAuto(state, "スタミナがなくなったため、自動探索を停止しました。");
  }

  const playerBeforeBattle = {
    ...state.player,
    stamina: {
      ...state.player.stamina,
      current: state.player.stamina.current - 1,
    },
  };
  const result = resolveBattle(playerBeforeBattle, state.encounter);
  const applied = applyBattleResult(playerBeforeBattle, result, state.auto.equip, state.auto.sell);

  const nextState: GameState = {
    ...state,
    screen: "battleResult",
    previousScreen: undefined,
    player: applied.player,
    encounter: undefined,
    battleResult: applied.result,
    messages: [applied.result.outcome === "victory" ? "戦闘に勝利しました。" : "戦闘に敗北しました。"],
  };
  return addBattleResultToasts(nextState, applied.result);
}

function runFromEncounter(state: GameState): GameState {
  if (!state.player || !state.encounter) {
    return state;
  }

  if (canRunAway()) {
    return {
      ...state,
      screen: "forest",
      encounter: undefined,
      battleResult: undefined,
      messages: ["うまく逃げ切りました。森の静けさが戻ってきます。"],
    };
  }

  const playerStats = getPlayerStats(state.player);
  const damage = enemyAttackPlayer(state.encounter, playerStats, false);
  const player = { ...state.player, hp: Math.max(0, state.player.hp - damage) };
  const messages = ["逃げられなかった！", `${state.encounter.name}の先制攻撃！ ${damage}ダメージを受けた。`];

  if (player.hp <= 0) {
    const recoveryHp = Math.max(1, Math.floor(playerStats.maxHp / 2));
    return {
      ...state,
      screen: "battleResult",
      player: { ...player, hp: recoveryHp },
      encounter: undefined,
      battleResult: {
        outcome: "defeat",
        turns: 0,
        totalDamageToEnemy: 0,
        totalDamageToPlayer: damage,
        remainingPlayerHp: recoveryHp,
        expGained: 0,
        goldGained: 0,
      },
      messages: [...messages, "街の人に助けられ、HP半分で戻りました。"],
    };
  }

  return {
    ...state,
    player,
    screen: "encounter",
    battleResult: undefined,
    messages,
  };
}

function restInn(state: GameState): GameState {
  return withPlayer(state, (player) => {
    const stats = getPlayerStats(player);

    if (player.gold < innCost) {
      return {
        ...state,
        player,
        messages: [`お金が足りません。宿屋には${innCost}G必要です。`],
      };
    }

    return {
      ...state,
      screen: "town",
      previousScreen: undefined,
      player: { ...player, gold: player.gold - innCost, hp: stats.maxHp },
      encounter: undefined,
      battleResult: undefined,
      messages: [`ぐっすり休みました。HPが全回復しました。${innCost}G支払いました。`],
    };
  });
}

function applyBattleResult(
  player: Player,
  result: BattleResult,
  autoEquip: boolean,
  autoSell: boolean,
): { player: Player; result: BattleResult } {
  if (result.outcome === "defeat") {
    return {
      player: {
        ...player,
        hp: result.remainingPlayerHp,
      },
      result,
    };
  }

  let exp = player.exp + result.expGained;
  let nextExp = player.nextExp;
  let level = player.level;

  while (result.levelUp && level < result.levelUp.afterLevel) {
    exp -= nextExp;
    nextExp = Math.floor(nextExp * 1.5);
    level += 1;
  }

  const maxHp = player.maxHp + (result.levelUp?.hpGain ?? 0);
  let nextPlayer: Player = {
    ...player,
    level,
    exp,
    nextExp,
    maxHp,
    attack: player.attack + (result.levelUp?.attackGain ?? 0),
    defense: player.defense + (result.levelUp?.defenseGain ?? 0),
    hp: result.remainingPlayerHp,
    gold: player.gold + result.goldGained,
    inventory: player.inventory,
  };

  let nextResult = result;
  if (result.droppedEquipment) {
    const equipped = addEquipment(nextPlayer, result.droppedEquipment, autoEquip, autoSell);
    nextPlayer = equipped.player;
    nextResult = {
      ...result,
      equipmentAction: equipped.action,
      soldGold: equipped.soldGold,
      goldGained: result.goldGained + (equipped.soldGold ?? 0),
    };
  }

  return { player: nextPlayer, result: nextResult };
}

function equipItem(state: GameState, id: string): GameState {
  return withPlayer(state, (player) => {
    const item = player.inventory.find((equipment) => equipment.id === id);
    if (!item) {
      return state;
    }

    const equipment = {
      ...player.equipment,
      [item.type]: item,
    };
    const nextPlayer = { ...player, equipment };
    const stats = getPlayerStats(nextPlayer);

    return {
      ...state,
      player: { ...nextPlayer, hp: Math.min(nextPlayer.hp, stats.maxHp) },
      messages: [`${item.name}を装備しました。`],
    };
  });
}

function sellItem(state: GameState, id: string): GameState {
  return withPlayer(state, (player) => {
    const item = player.inventory.find((equipment) => equipment.id === id);
    if (!item) {
      return state;
    }

    if (player.equipment[item.type]?.id === item.id) {
      return {
        ...state,
        player,
        messages: [`${item.name}は装備中のため売却できません。`],
      };
    }

    if (item.locked) {
      return {
        ...state,
        player,
        messages: [`${item.name}はロック中のため売却できません。`],
      };
    }

    const sellPrice = getSellPrice(item);

    return {
      ...state,
      player: {
        ...player,
        gold: player.gold + sellPrice,
        inventory: player.inventory.filter((equipment) => equipment.id !== id),
      },
      messages: [`${item.name}を売却しました。+${sellPrice}G`],
    };
  });
}

function autoStep(state: GameState): GameState {
  if (!state.auto.explore || !state.player || state.screen === "equipment" || state.screen === "settings") {
    return state;
  }

  if (state.player.stamina.current <= 0) {
    return stopAuto(state, "スタミナがなくなったため、自動探索を停止しました。");
  }

  if (isInventoryFull(state.player)) {
    return stopAuto(state, "バッグがいっぱいになったため、自動探索を停止しました。");
  }

  const hpRate = getHpRate(state.player);

  if (state.screen === "town") {
    if (hpRate >= 0.7) {
      return gameReducer(state, { type: "GO_FOREST" });
    }
    if (!state.auto.heal) {
      return state;
    }
    if (state.player.gold < innCost) {
      return stopAuto(state, "宿屋代が足りないため、自動探索を停止しました。");
    }
    const rested = restInn(state);
    return {
      ...rested,
      screen: "forest",
      messages: ["宿屋で回復しました。自動探索を続けます。", pick(forestTexts)],
    };
  }

  if (state.screen === "forest") {
    if (hpRate < 0.3) {
      return gameReducer(state, { type: "GO_TOWN" });
    }
    return exploreForest(state);
  }

  if (state.screen === "encounter") {
    if (!state.auto.battle) {
      return stopAuto(state, "敵と遭遇したため、自動探索を停止しました。");
    }
    return fightEncounter(state);
  }

  if (state.screen === "battleResult") {
    if (state.battleResult?.outcome === "defeat") {
      return stopAuto(
        {
          ...state,
          screen: "town",
          battleResult: undefined,
        },
        "敗北したため、自動探索を停止しました。街へ戻りました。",
      );
    }
    if (hpRate < 0.3) {
      return gameReducer(state, { type: "GO_TOWN" });
    }
    return exploreForest(state);
  }

  return state;
}

function stopAuto(state: GameState, message: string): GameState {
  return addToast({
    ...state,
    auto: {
      ...state.auto,
      explore: false,
      stopReason: message,
    },
    messages: [message],
  }, createToast("warning", "自動探索停止", message));
}

function addEquipment(
  player: Player,
  equipment: Equipment,
  autoEquip: boolean,
  autoSell: boolean,
): { player: Player; action?: BattleResult["equipmentAction"]; soldGold?: number } {
  if (autoSell && equipment.rarity === "common" && !shouldAutoEquip(player, equipment)) {
    const soldGold = getSellPrice(equipment);
    return {
      player: {
        ...player,
        gold: player.gold + soldGold,
      },
      action: "sold",
      soldGold,
    };
  }

  if (isInventoryFull(player)) {
    return {
      player,
      action: "bagFull",
    };
  }

  const playerWithItem = {
    ...player,
    inventory: [equipment, ...player.inventory],
  };

  if (!autoEquip || !shouldAutoEquip(playerWithItem, equipment)) {
    return {
      player: playerWithItem,
      action: autoEquip ? "kept" : undefined,
    };
  }

  const nextPlayer = {
    ...playerWithItem,
    equipment: {
      ...playerWithItem.equipment,
      [equipment.type]: equipment,
    },
  };
  const stats = getPlayerStats(nextPlayer);

  return {
    player: {
      ...nextPlayer,
      hp: Math.min(nextPlayer.hp, stats.maxHp),
    },
    action: "autoEquipped",
  };
}

function shouldAutoEquip(player: Player, equipment: Equipment) {
  const current = player.equipment[equipment.type];
  if (!current) {
    return true;
  }
  return getEquipmentScore(equipment) > getEquipmentScore(current);
}

function isInventoryFull(player: Player) {
  return player.inventory.length >= player.inventoryLimit;
}

function getHpRate(player: Player) {
  return player.hp / getPlayerStats(player).maxHp;
}

function normalizeAutoSettings(auto?: Partial<AutoSettings>, resetExplore = false): AutoSettings {
  return {
    ...initialAutoSettings,
    ...auto,
    explore: resetExplore ? false : (auto?.explore ?? initialAutoSettings.explore),
  };
}

function normalizeGameState(state: GameState): GameState {
  return {
    ...state,
    meta: {
      ...createGameStateMeta(),
      ...state.meta,
      version: state.meta?.version ?? GAME_STATE_VERSION,
      client: "browser-beta",
    },
    ui: {
      ...createUiState(),
      ...state.ui,
      toasts: state.ui?.toasts ?? [],
    },
    player: state.player ? normalizePlayer(state.player) : undefined,
    arena: normalizeArenaState(state.arena),
    auto: normalizeAutoSettings(state.auto),
  };
}

function addBattleResultToasts(state: GameState, result: BattleResult): GameState {
  let nextState = state;

  if (result.levelUp) {
    nextState = addToast(
      nextState,
      createToast(
        "success",
        `レベルアップ！ Lv.${result.levelUp.beforeLevel} → Lv.${result.levelUp.afterLevel}`,
        `HP+${result.levelUp.hpGain} 攻+${result.levelUp.attackGain} 守+${result.levelUp.defenseGain}`,
      ),
    );
  }

  if (result.droppedEquipment) {
    nextState = addEquipmentToast(nextState, result.droppedEquipment, result.equipmentAction, result.soldGold);
  }

  return nextState;
}

function addEquipmentToast(
  state: GameState,
  equipment: Equipment,
  action?: BattleResult["equipmentAction"],
  soldGold?: number,
): GameState {
  if (action === "bagFull") {
    return addToast(state, createToast("warning", "バッグがいっぱいです", "装備を持てませんでした。"));
  }

  if (action === "sold" || equipment.rarity === "common") {
    return state;
  }

  const toastType = equipment.rarity === "rare" ? "success" : "rare";
  const actionMessage =
    action === "autoEquipped"
      ? "現在装備より強いため、自動装備しました。"
      : `手に入れました。${soldGold ? ` +${soldGold}G` : ""}`;

  return addToast(
    state,
    createToast(
      toastType,
      "宝箱を見つけた！",
      `${getRarityLabel(equipment.rarity)} ${equipment.name} / ${actionMessage}`,
    ),
  );
}

function addToast(state: GameState, toast: Toast): GameState {
  return {
    ...state,
    ui: {
      ...state.ui,
      toasts: [...state.ui.toasts.filter((current) => current.id !== toast.id), toast].slice(-3),
    },
  };
}

function createToast(type: Toast["type"], title: string, message?: string): Toast {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    type,
    title,
    message,
    createdAt: Date.now(),
  };
}

function normalizeArenaState(arena?: Partial<ArenaState>): ArenaState {
  const defaults = createInitialArenaState();
  return {
    ...defaults,
    ...arena,
    tickets: {
      ...defaults.tickets,
      ...arena?.tickets,
    },
    selectedOpponentId: arena?.selectedOpponentId ?? defaults.selectedOpponentId,
  };
}

function normalizePlayer(player: Player): Player {
  return {
    ...player,
    stamina: player.stamina ?? {
      current: 30,
      max: 30,
      lastRecoveredAt: Date.now(),
    },
    inventoryLimit: player.inventoryLimit ?? 10,
    inventory: player.inventory ?? [],
    equipment: player.equipment ?? {},
  };
}

function recoverStamina(state: GameState): GameState {
  if (!state.player) {
    return state;
  }

  const stamina = state.player.stamina;
  if (stamina.current >= stamina.max) {
    return {
      ...state,
      player: {
        ...state.player,
        stamina: {
          ...stamina,
          current: stamina.max,
          lastRecoveredAt: Date.now(),
        },
      },
    };
  }

  const now = Date.now();
  const elapsed = now - stamina.lastRecoveredAt;
  const recoverCount = Math.floor(elapsed / RECOVERY_INTERVAL_MS);

  if (recoverCount <= 0) {
    return state;
  }

  const nextCurrent = Math.min(stamina.max, stamina.current + recoverCount);
  const nextLastRecoveredAt =
    nextCurrent >= stamina.max ? now : stamina.lastRecoveredAt + recoverCount * RECOVERY_INTERVAL_MS;

  return {
    ...state,
    player: {
      ...state.player,
      stamina: {
        ...stamina,
        current: nextCurrent,
        lastRecoveredAt: nextLastRecoveredAt,
      },
    },
  };
}

function recoverArenaTickets(state: GameState): GameState {
  const tickets = state.arena.tickets;
  if (tickets.current >= tickets.max) {
    return {
      ...state,
      arena: {
        ...state.arena,
        tickets: {
          ...tickets,
          current: tickets.max,
          lastRecoveredAt: Date.now(),
        },
      },
    };
  }

  const now = Date.now();
  const elapsed = now - tickets.lastRecoveredAt;
  const recoverCount = Math.floor(elapsed / ARENA_TICKET_RECOVERY_INTERVAL_MS);

  if (recoverCount <= 0) {
    return state;
  }

  const nextCurrent = Math.min(tickets.max, tickets.current + recoverCount);
  const nextLastRecoveredAt =
    nextCurrent >= tickets.max ? now : tickets.lastRecoveredAt + recoverCount * ARENA_TICKET_RECOVERY_INTERVAL_MS;

  return {
    ...state,
    arena: {
      ...state.arena,
      tickets: {
        ...tickets,
        current: nextCurrent,
        lastRecoveredAt: nextLastRecoveredAt,
      },
    },
  };
}

function getReturnScreen(previousScreen?: Screen): Screen {
  if (
    !previousScreen ||
    previousScreen === "equipment" ||
    previousScreen === "settings" ||
    previousScreen === "title" ||
    previousScreen === "inn"
  ) {
    return "town";
  }
  return previousScreen;
}

function withPlayer(state: GameState, reducer: (player: Player) => GameState) {
  if (!state.player) {
    return state;
  }
  return reducer(state.player);
}

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
