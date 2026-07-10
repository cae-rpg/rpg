export type EquipmentType = "weapon" | "armor";
export type Rarity = "common" | "rare" | "epic" | "legendary";
export type Screen =
  | "title"
  | "town"
  | "forest"
  | "encounter"
  | "battleResult"
  | "inn"
  | "equipment"
  | "settings"
  | "arena"
  | "arenaResult"
  | "expeditionSelect"
  | "expeditionProgress"
  | "expeditionLog"
  | "expeditionResult"
  | "expeditionDetail";

export type ArenaRank = "E" | "D" | "C" | "B" | "A" | "S";

export type Equipment = {
  id: string;
  name: string;
  type: EquipmentType;
  rarity: Rarity;
  attackBonus: number;
  defenseBonus: number;
  maxHpBonus: number;
  locked?: boolean;
};

export type Player = {
  name: string;
  level: number;
  exp: number;
  nextExp: number;
  hp: number;
  maxHp: number;
  attack: number;
  defense: number;
  gold: number;
  stamina: {
    current: number;
    max: number;
    lastRecoveredAt: number;
  };
  inventoryLimit: number;
  equipment: {
    weapon?: Equipment;
    armor?: Equipment;
  };
  inventory: Equipment[];
};

export type Enemy = {
  id: string;
  name: string;
  hp: number;
  attack: number;
  defense: number;
  expReward: number;
  goldReward: number;
  treasureDropRate: number;
};

export type BattleResult = {
  outcome: "victory" | "defeat";
  turns: number;
  totalDamageToEnemy: number;
  totalDamageToPlayer: number;
  remainingPlayerHp: number;
  expGained: number;
  goldGained: number;
  droppedEquipment?: Equipment;
  equipmentAction?: "autoEquipped" | "kept" | "sold" | "bagFull";
  soldGold?: number;
  levelUp?: {
    beforeLevel: number;
    afterLevel: number;
    hpGain: number;
    attackGain: number;
    defenseGain: number;
  };
};

export type ArenaFighter = {
  id: string;
  name: string;
  level: number;
  hp: number;
  attack: number;
  defense: number;
  rank?: ArenaRank;
  source: "cpu" | "player";
};

export type ArenaOpponent = ArenaFighter & {
  rank: ArenaRank;
  rewardGold: number;
  rewardArenaPoint: number;
  rewardRankPoint: number;
};

export type ArenaResult = {
  outcome: "victory" | "defeat";
  opponentName: string;
  turns: number;
  totalDamageToOpponent: number;
  totalDamageToPlayer: number;
  remainingPlayerHp: number;
  goldGained: number;
  arenaPointGained: number;
  rankPointGained: number;
  rankUp?: {
    beforeRank: ArenaRank;
    afterRank: ArenaRank;
  };
};

export type ArenaState = {
  tickets: {
    current: number;
    max: number;
    lastRecoveredAt: number;
  };
  rank: ArenaRank;
  rankPoint: number;
  point: number;
  selectedOpponentId: string;
  lastResult?: ArenaResult;
};

export type ExpeditionArea = {
  id: string;
  name: string;
  description: string;
  durationMs: number;
  staminaCost: number;
  minLevel: number;
  enemyIds: string[];
  battleCountRange: [number, number];
  goldMultiplier: number;
  expMultiplier: number;
  treasureChance: number;
  rarityBonus: number;
};

export type ActiveExpedition = {
  id: string;
  areaId: string;
  startedAt: number;
  durationMs: number;
  plannedLogs: ExpeditionEventLog[];
};

export type LevelUpResult = NonNullable<BattleResult["levelUp"]>;

export type ExpeditionEventLog = {
  id: string;
  atMs: number;
  type:
    | "start"
    | "move"
    | "floor"
    | "battle"
    | "battleResult"
    | "treasure"
    | "equipment"
    | "levelUp"
    | "complete";
  title: string;
  message?: string;
  details?: string[];
  rewardPreview?: {
    exp?: number;
    gold?: number;
    equipmentName?: string;
    rarity?: string;
  };
};

export type ExpeditionBattleLog = {
  enemyName: string;
  outcome: "victory" | "defeat";
  turns: number;
  damageDealt: number;
  damageTaken: number;
  expGained: number;
  goldGained: number;
  droppedEquipment?: Equipment;
};

export type ExpeditionResult = {
  areaId: string;
  areaName: string;
  startedAt: number;
  completedAt: number;
  outcome: "success" | "failed" | "partial";
  battles: ExpeditionBattleLog[];
  totalExp: number;
  totalGold: number;
  autoSoldGold: number;
  equipments: Equipment[];
  overflowEquipments: Equipment[];
  levelUps: LevelUpResult[];
  playerHpAfter: number;
};

export type ExpeditionState = {
  active?: ActiveExpedition;
  lastResult?: ExpeditionResult;
};

export type GameStateMeta = {
  version: number;
  client: "browser-beta";
  savedAt?: number;
};

export type UiState = {
  isProcessing: boolean;
  toasts: Toast[];
};

export type Toast = {
  id: string;
  type: "info" | "success" | "warning" | "rare";
  title: string;
  message?: string;
  createdAt: number;
};

export type AutoSettings = {
  explore: boolean;
  battle: boolean;
  heal: boolean;
  equip: boolean;
  sell: boolean;
  intervalMs: number;
  stopReason?: string;
};

export type AutoToggleKey = "explore" | "battle" | "heal" | "equip" | "sell";

export type GameState = {
  meta: GameStateMeta;
  ui: UiState;
  screen: Screen;
  previousScreen?: Screen;
  player?: Player;
  encounter?: Enemy;
  battleResult?: BattleResult;
  arena: ArenaState;
  expedition: ExpeditionState;
  messages: string[];
  hasSave: boolean;
  auto: AutoSettings;
};

export type PlayerStats = {
  maxHp: number;
  attack: number;
  defense: number;
};

export type Action =
  | { type: "SET_PROCESSING"; isProcessing: boolean }
  | { type: "ADD_TOAST"; toast: Toast }
  | { type: "REMOVE_TOAST"; id: string }
  | { type: "CLEAR_TOASTS" }
  | { type: "START_GAME"; name: string }
  | { type: "LOAD_GAME"; state: GameState }
  | { type: "GO_TOWN" }
  | { type: "GO_FOREST" }
  | { type: "EXPLORE" }
  | { type: "FIGHT_ENCOUNTER" }
  | { type: "RUN_ENCOUNTER" }
  | { type: "AUTO_STEP" }
  | { type: "TOGGLE_AUTO"; key: AutoToggleKey }
  | { type: "GO_INN" }
  | { type: "REST_INN" }
  | { type: "OPEN_EQUIPMENT" }
  | { type: "CLOSE_EQUIPMENT" }
  | { type: "OPEN_SETTINGS" }
  | { type: "CLOSE_SETTINGS" }
  | { type: "GO_ARENA" }
  | { type: "SELECT_NEXT_ARENA_OPPONENT" }
  | { type: "FIGHT_ARENA" }
  | { type: "ARENA_REMATCH" }
  | { type: "GO_EXPEDITION_SELECT" }
  | { type: "GO_EXPEDITION_PROGRESS" }
  | { type: "START_EXPEDITION"; areaId: string }
  | { type: "CLAIM_EXPEDITION_RESULT" }
  | { type: "GO_EXPEDITION_LOG" }
  | { type: "GO_EXPEDITION_RESULT" }
  | { type: "GO_EXPEDITION_DETAIL" }
  | { type: "REPEAT_EXPEDITION" }
  | { type: "KEEP_OVERFLOW_EQUIPMENT"; id: string }
  | { type: "SELL_OVERFLOW_EQUIPMENT"; id: string }
  | { type: "DISCARD_OVERFLOW_EQUIPMENT"; id: string }
  | { type: "EQUIP_ITEM"; id: string }
  | { type: "SELL_ITEM"; id: string }
  | { type: "SAVE_GAME" }
  | { type: "RESET_GAME" };
