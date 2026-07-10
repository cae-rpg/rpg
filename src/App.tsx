import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { ActionFooter, type ActionChoice } from "./components/ActionFooter";
import { AutoControls } from "./components/AutoControls";
import { ArenaResultPanel } from "./components/ArenaResultPanel";
import { ArenaView } from "./components/ArenaView";
import { BattleResultPanel } from "./components/BattleResultPanel";
import { BattleView } from "./components/BattleView";
import { EquipmentList } from "./components/EquipmentList";
import { ExpeditionDetailView } from "./components/ExpeditionDetailView";
import { ExpeditionLogView } from "./components/ExpeditionLogView";
import { ExpeditionProgressView } from "./components/ExpeditionProgressView";
import { ExpeditionResultView } from "./components/ExpeditionResultView";
import { ExpeditionSelectView } from "./components/ExpeditionSelectView";
import { StatusPanel } from "./components/StatusPanel";
import { TextWindow } from "./components/TextWindow";
import { ToastContainer } from "./components/ToastContainer";
import { expeditionAreas } from "./data/expeditionAreas";
import { innCost, createInitialState, gameReducer } from "./game/reducer";
import { loadGame } from "./game/storage";
import type { Action, GameState } from "./game/types";

function App() {
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialState);
  const [name, setName] = useState("");
  const [selectedAreaId, setSelectedAreaId] = useState(expeditionAreas[0]?.id ?? "");
  const [now, setNow] = useState(Date.now());
  const autoBusyRef = useRef(false);
  const processingRef = useRef(false);
  const title = useMemo(() => getScreenTitle(state.screen), [state.screen]);

  useEffect(() => {
    if (!state.auto.explore || state.screen === "equipment" || state.screen === "settings") {
      return;
    }

    const intervalId = window.setInterval(() => {
      if (autoBusyRef.current || processingRef.current || state.ui.isProcessing) {
        return;
      }
      autoBusyRef.current = true;
      processingRef.current = true;
      debugAction("AUTO_TICK", state);
      dispatch({ type: "AUTO_STEP" });
      dispatch({ type: "SET_PROCESSING", isProcessing: true });
      window.setTimeout(() => {
        autoBusyRef.current = false;
        processingRef.current = false;
        dispatch({ type: "SET_PROCESSING", isProcessing: false });
      }, 80);
    }, state.auto.intervalMs);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [state]);

  useEffect(() => {
    if (state.screen !== "expeditionProgress") {
      return;
    }

    const intervalId = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [state.screen]);

  const runAction = (actionName: string, action: Action, options?: { processing?: boolean }) => {
    const shouldProcess = options?.processing ?? true;
    if (shouldProcess) {
      if (processingRef.current || state.ui.isProcessing) {
        return;
      }
      processingRef.current = true;
      dispatch({ type: "SET_PROCESSING", isProcessing: true });
    }

    debugAction(actionName, state);
    dispatch(action);

    if (shouldProcess) {
      window.setTimeout(() => {
        processingRef.current = false;
        dispatch({ type: "SET_PROCESSING", isProcessing: false });
      }, 380);
    }
  };

  const handlers: Handlers = {
    start: () => runAction("START_GAME", { type: "START_GAME", name }),
    load: () => {
      const loaded = loadGame();
      if (loaded) {
        runAction("LOAD_GAME", { type: "LOAD_GAME", state: loaded });
      }
    },
    town: () => runAction("GO_TOWN", { type: "GO_TOWN" }),
    forest: () => runAction("GO_FOREST", { type: "GO_FOREST" }),
    expeditionSelect: () => runAction("GO_EXPEDITION_SELECT", { type: "GO_EXPEDITION_SELECT" }),
    startExpedition: () => runAction("START_EXPEDITION", { type: "START_EXPEDITION", areaId: selectedAreaId }),
    claimExpedition: () => runAction("CLAIM_EXPEDITION_RESULT", { type: "CLAIM_EXPEDITION_RESULT" }),
    expeditionLog: () => runAction("GO_EXPEDITION_LOG", { type: "GO_EXPEDITION_LOG" }),
    expeditionResult: () => runAction("GO_EXPEDITION_RESULT", { type: "GO_EXPEDITION_RESULT" }),
    expeditionDetail: () => runAction("GO_EXPEDITION_DETAIL", { type: "GO_EXPEDITION_DETAIL" }),
    repeatExpedition: () => runAction("REPEAT_EXPEDITION", { type: "REPEAT_EXPEDITION" }),
    keepOverflow: (id) => runAction("KEEP_OVERFLOW_EQUIPMENT", { type: "KEEP_OVERFLOW_EQUIPMENT", id }),
    sellOverflow: (id) => runAction("SELL_OVERFLOW_EQUIPMENT", { type: "SELL_OVERFLOW_EQUIPMENT", id }),
    discardOverflow: (id) => runAction("DISCARD_OVERFLOW_EQUIPMENT", { type: "DISCARD_OVERFLOW_EQUIPMENT", id }),
    explore: () => runAction(state.screen === "battleResult" ? "CONTINUE_EXPLORE" : "EXPLORE", { type: "EXPLORE" }),
    fight: () => runAction("FIGHT", { type: "FIGHT_ENCOUNTER" }),
    run: () => runAction("RUN_ENCOUNTER", { type: "RUN_ENCOUNTER" }),
    inn: () => runAction("GO_INN", { type: "GO_INN" }),
    rest: () => runAction("REST_INN", { type: "REST_INN" }),
    equipment: () => runAction("OPEN_EQUIPMENT", { type: "OPEN_EQUIPMENT" }),
    closeEquipment: () => runAction("CLOSE_EQUIPMENT", { type: "CLOSE_EQUIPMENT" }),
    settings: () => runAction("OPEN_SETTINGS", { type: "OPEN_SETTINGS" }),
    closeSettings: () => runAction("CLOSE_SETTINGS", { type: "CLOSE_SETTINGS" }),
    arena: () => runAction("GO_ARENA", { type: "GO_ARENA" }),
    arenaFight: () => runAction("FIGHT_ARENA", { type: "FIGHT_ARENA" }),
    arenaNext: () => runAction("SELECT_NEXT_ARENA_OPPONENT", { type: "SELECT_NEXT_ARENA_OPPONENT" }),
    arenaRematch: () => runAction("ARENA_REMATCH", { type: "ARENA_REMATCH" }),
    save: () => runAction("SAVE_GAME", { type: "SAVE_GAME" }),
    reset: () => {
      if (window.confirm("セーブデータを削除します。よろしいですか？")) {
        runAction("RESET_GAME", { type: "RESET_GAME" });
      }
    },
  };
  const choices = buildChoices(state, handlers, now, selectedAreaId);

  return (
    <main className="app-shell">
      <StatusPanel arena={state.arena} player={state.player} />
      <TextWindow
        className={state.screen === "equipment" ? "equipment-window" : undefined}
        messages={state.messages}
        title={title}
      >
        {state.player &&
          state.screen !== "title" &&
          state.screen !== "equipment" &&
          state.screen !== "settings" &&
          state.screen !== "arena" &&
          state.screen !== "arenaResult" &&
          state.screen !== "town" &&
          !state.screen.startsWith("expedition") && (
            <AutoSummary auto={state.auto} onOpenSettings={() => dispatch({ type: "OPEN_SETTINGS" })} />
        )}

        {state.auto.stopReason && state.screen !== "title" && (
          <div className="auto-stop-notice">! {state.auto.stopReason}</div>
        )}

        {state.screen === "title" && (
          <label className="name-field">
            <span>勇者の名前</span>
            <input
              autoComplete="name"
              maxLength={12}
              onChange={(event) => setName(event.target.value)}
              placeholder="ぽちぽち勇者"
              type="text"
              value={name}
            />
          </label>
        )}

        {state.screen === "encounter" && state.encounter && <BattleView enemy={state.encounter} />}

        {state.screen === "battleResult" && state.battleResult && (
          <BattleResultPanel result={state.battleResult} />
        )}

        {state.screen === "arena" && <ArenaView arena={state.arena} />}

        {state.screen === "arenaResult" && state.arena.lastResult && (
          <ArenaResultPanel result={state.arena.lastResult} />
        )}

        {state.screen === "expeditionSelect" && (
          <ExpeditionSelectView
            onSelect={setSelectedAreaId}
            player={state.player}
            selectedAreaId={selectedAreaId}
          />
        )}

        {state.screen === "expeditionProgress" && state.expedition.active && (
          <ExpeditionProgressView active={state.expedition.active} now={now} />
        )}

        {state.screen === "expeditionLog" && state.expedition.active && (
          <ExpeditionLogView active={state.expedition.active} now={now} />
        )}

        {state.screen === "expeditionResult" && state.expedition.lastResult && (
          <ExpeditionResultView
            onDiscardOverflow={handlers.discardOverflow}
            onKeepOverflow={handlers.keepOverflow}
            onSellOverflow={handlers.sellOverflow}
            result={state.expedition.lastResult}
          />
        )}

        {state.screen === "expeditionDetail" && state.expedition.lastResult && (
          <ExpeditionDetailView result={state.expedition.lastResult} />
        )}

        {state.screen === "inn" && <p className="note">宿屋料金: {innCost}G</p>}

        {state.screen === "settings" && (
          <AutoControls
            auto={state.auto}
            onToggle={(key) => dispatch({ type: "TOGGLE_AUTO", key })}
          />
        )}

        {state.screen === "equipment" && state.player && (
          <EquipmentList
            onEquip={(id) => dispatch({ type: "EQUIP_ITEM", id })}
            onSell={(id) => dispatch({ type: "SELL_ITEM", id })}
            player={state.player}
          />
        )}
      </TextWindow>
      <ToastContainer onRemove={(id) => dispatch({ type: "REMOVE_TOAST", id })} toasts={state.ui.toasts} />
      <ActionFooter choices={choices} isProcessing={state.ui.isProcessing} />
    </main>
  );
}

type Handlers = {
  start: () => void;
  load: () => void;
  town: () => void;
  forest: () => void;
  expeditionSelect: () => void;
  startExpedition: () => void;
  claimExpedition: () => void;
  expeditionLog: () => void;
  expeditionResult: () => void;
  expeditionDetail: () => void;
  repeatExpedition: () => void;
  keepOverflow: (id: string) => void;
  sellOverflow: (id: string) => void;
  discardOverflow: (id: string) => void;
  explore: () => void;
  fight: () => void;
  run: () => void;
  inn: () => void;
  rest: () => void;
  equipment: () => void;
  closeEquipment: () => void;
  settings: () => void;
  closeSettings: () => void;
  arena: () => void;
  arenaFight: () => void;
  arenaNext: () => void;
  arenaRematch: () => void;
  save: () => void;
  reset: () => void;
};

function buildChoices(
  state: ReturnType<typeof createInitialState>,
  handlers: Handlers,
  now = Date.now(),
  selectedAreaId = expeditionAreas[0]?.id ?? "",
): ActionChoice[] {
  switch (state.screen) {
    case "title":
      return [
        { label: "はじめから", onClick: handlers.start, variant: "primary" as const },
        ...(state.hasSave ? [{ label: "続きから", onClick: handlers.load }] : []),
      ];
    case "town":
      return [
        { label: state.expedition.active ? "遠征状況" : "遠征する", onClick: handlers.expeditionSelect, variant: "primary" as const },
        { label: "宿屋で休む", onClick: handlers.inn },
        { label: "装備", onClick: handlers.equipment },
        { label: "闘技場", onClick: handlers.arena },
        { label: "設定", onClick: handlers.settings },
      ];
    case "expeditionSelect": {
      const selectedArea = expeditionAreas.find((item) => item.id === selectedAreaId) ?? expeditionAreas[0];
      const canStart =
        Boolean(state.player && selectedArea) &&
        !state.expedition.active &&
        state.player!.level >= selectedArea.minLevel &&
        state.player!.stamina.current >= selectedArea.staminaCost;
      return [
        { label: "探索開始", onClick: handlers.startExpedition, variant: "primary" as const, disabled: !canStart },
        { label: "街へ戻る", onClick: handlers.town },
        { label: "装備", onClick: handlers.equipment },
      ];
    }
    case "expeditionProgress": {
      const active = state.expedition.active;
      const ready = active ? now >= active.startedAt + active.durationMs : false;
      return [
        { label: ready ? "結果を確認" : "探索中", onClick: handlers.claimExpedition, variant: "primary" as const, disabled: !ready },
        { label: "詳細ログ", onClick: handlers.expeditionLog },
        { label: "街へ戻る", onClick: handlers.town },
      ];
    }
    case "expeditionLog": {
      const active = state.expedition.active;
      const ready = active ? now >= active.startedAt + active.durationMs : false;
      return [
        { label: ready ? "結果を確認" : "遠征へ戻る", onClick: ready ? handlers.claimExpedition : handlers.expeditionSelect, variant: "primary" as const },
        { label: "街へ戻る", onClick: handlers.town },
        { label: "装備", onClick: handlers.equipment },
      ];
    }
    case "expeditionResult":
      return [
        { label: "詳細を見る", onClick: handlers.expeditionDetail, variant: "primary" as const },
        { label: "もう一度探索", onClick: handlers.repeatExpedition },
        { label: "装備", onClick: handlers.equipment },
        { label: "街へ戻る", onClick: handlers.town },
      ];
    case "expeditionDetail":
      return [
        { label: "結果へ戻る", onClick: handlers.expeditionResult, variant: "primary" as const },
        { label: "街へ戻る", onClick: handlers.town },
        { label: "装備", onClick: handlers.equipment },
      ];
    case "forest":
      return [
        { label: "探索する", onClick: handlers.explore, variant: "primary" as const },
        { label: "街に戻る", onClick: handlers.town },
        { label: "装備", onClick: handlers.equipment },
        { label: "設定", onClick: handlers.settings },
      ];
    case "encounter":
      return [
        { label: "戦う", onClick: handlers.fight, variant: "primary" as const },
        { label: "逃げる", onClick: handlers.run },
        { label: "装備", onClick: handlers.equipment },
        { label: "設定", onClick: handlers.settings },
      ];
    case "battleResult":
      return [
        { label: "探索を続ける", onClick: handlers.explore, variant: "primary" as const },
        { label: "街へ戻る", onClick: handlers.town },
        { label: "装備", onClick: handlers.equipment },
        { label: "設定", onClick: handlers.settings },
      ];
    case "arena":
      return [
        {
          label: state.arena.tickets.current > 0 ? "戦う" : "チケットなし",
          onClick: handlers.arenaFight,
          variant: "primary" as const,
          disabled: state.arena.tickets.current <= 0,
        },
        { label: "相手を変える", onClick: handlers.arenaNext },
        { label: "街へ戻る", onClick: handlers.town },
        { label: "装備", onClick: handlers.equipment },
      ];
    case "arenaResult":
      return [
        {
          label: state.arena.tickets.current > 0 ? "もう一度戦う" : "チケットなし",
          onClick: handlers.arenaRematch,
          variant: "primary" as const,
          disabled: state.arena.tickets.current <= 0,
        },
        { label: "闘技場へ戻る", onClick: handlers.arena },
        { label: "街へ戻る", onClick: handlers.town },
        { label: "装備", onClick: handlers.equipment },
      ];
    case "inn":
      return [
        { label: "泊まる", onClick: handlers.rest, variant: "primary" as const },
        { label: "街に戻る", onClick: handlers.town },
      ];
    case "equipment":
      return [
        { label: getEquipmentReturnLabel(state.previousScreen), onClick: handlers.closeEquipment, variant: "primary" as const },
      ];
    case "settings":
      return [
        { label: getSettingsReturnLabel(state.previousScreen), onClick: handlers.closeSettings, variant: "primary" as const },
        { label: "セーブ", onClick: handlers.save },
        { label: "データリセット", onClick: handlers.reset, variant: "danger" as const },
      ];
    default:
      return [];
  }
}

function debugAction(actionName: string, state: GameState) {
  if (!import.meta.env.DEV) {
    return;
  }

  console.debug("[rpg-action]", {
    actionName,
    screen: state.screen,
    isProcessing: state.ui.isProcessing,
    hp: state.player?.hp,
    stamina: state.player?.stamina.current,
    hasEnemy: Boolean(state.encounter),
  });
}

type AutoSummaryProps = {
  auto: ReturnType<typeof createInitialState>["auto"];
  onOpenSettings: () => void;
};

function AutoSummary({ auto, onOpenSettings }: AutoSummaryProps) {
  return (
    <div className="auto-summary">
      <span>
        遠征設定：装備{auto.equip ? "ON" : "OFF"} / 売却{auto.sell ? "ON" : "OFF"}
      </span>
      <button onClick={onOpenSettings} type="button">
        設定
      </button>
    </div>
  );
}

function getEquipmentReturnLabel(previousScreen: string | undefined) {
  switch (previousScreen) {
    case "forest":
      return "森へ戻る";
    case "encounter":
      return "敵遭遇へ戻る";
    case "battleResult":
      return "戦闘結果へ戻る";
    case "arena":
      return "闘技場へ戻る";
    case "arenaResult":
      return "闘技場結果へ戻る";
    case "expeditionSelect":
      return "遠征選択へ戻る";
    case "expeditionProgress":
      return "遠征状況へ戻る";
    case "expeditionLog":
      return "遠征ログへ戻る";
    case "expeditionResult":
      return "遠征結果へ戻る";
    case "expeditionDetail":
      return "遠征詳細へ戻る";
    case "town":
    default:
      return "街へ戻る";
  }
}

function getSettingsReturnLabel(previousScreen: string | undefined) {
  switch (previousScreen) {
    case "forest":
      return "森へ戻る";
    case "encounter":
      return "敵遭遇へ戻る";
    case "battleResult":
      return "戦闘結果へ戻る";
    case "equipment":
      return "装備へ戻る";
    case "arena":
      return "闘技場へ戻る";
    case "arenaResult":
      return "闘技場結果へ戻る";
    case "expeditionSelect":
      return "遠征選択へ戻る";
    case "expeditionProgress":
      return "遠征状況へ戻る";
    case "expeditionLog":
      return "遠征ログへ戻る";
    case "expeditionResult":
      return "遠征結果へ戻る";
    case "expeditionDetail":
      return "遠征詳細へ戻る";
    case "town":
    default:
      return "街へ戻る";
  }
}

function getScreenTitle(screen: string) {
  switch (screen) {
    case "title":
      return "ぽちぽち勇者と宝箱の森";
    case "town":
      return "街";
    case "forest":
      return "森";
    case "encounter":
      return "敵遭遇";
    case "battleResult":
      return "戦闘結果";
    case "inn":
      return "宿屋";
    case "equipment":
      return "装備";
    case "settings":
      return "設定";
    case "arena":
      return "闘技場";
    case "arenaResult":
      return "闘技場結果";
    case "expeditionSelect":
      return "遠征先選択";
    case "expeditionProgress":
      return "遠征中";
    case "expeditionLog":
      return "探索ログ";
    case "expeditionResult":
      return "遠征結果";
    case "expeditionDetail":
      return "遠征詳細";
    default:
      return undefined;
  }
}

export default App;
