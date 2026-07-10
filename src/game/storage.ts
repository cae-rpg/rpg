import type { AutoSettings, GameState } from "./types";

export const SAVE_KEY = "pochipochi-rpg-save";
const AUTO_SETTINGS_KEY = "pochipochi-rpg-auto-settings";

export function loadGame(): GameState | undefined {
  const raw = localStorage.getItem(SAVE_KEY);
  if (!raw) {
    return undefined;
  }

  try {
    const state = JSON.parse(raw) as GameState;
    return {
      ...state,
      screen: "town",
      previousScreen: undefined,
      encounter: undefined,
      battleResult: undefined,
      ui: {
        isProcessing: false,
        toasts: [],
      },
      auto: {
        explore: false,
        battle: state.auto?.battle ?? true,
        heal: state.auto?.heal ?? true,
        equip: state.auto?.equip ?? true,
        sell: state.auto?.sell ?? false,
        intervalMs: state.auto?.intervalMs ?? 1200,
      },
      hasSave: true,
      messages: ["セーブデータを読み込みました。街から冒険を再開します。"],
    };
  } catch {
    return undefined;
  }
}

export function hasSavedGame() {
  return localStorage.getItem(SAVE_KEY) !== null;
}

export function loadAutoSettings(defaults: AutoSettings): AutoSettings {
  const raw = localStorage.getItem(AUTO_SETTINGS_KEY);
  if (!raw) {
    return defaults;
  }

  try {
    const auto = JSON.parse(raw) as Partial<AutoSettings>;
    return {
      ...defaults,
      ...auto,
      explore: false,
    };
  } catch {
    return defaults;
  }
}

export function saveAutoSettings(auto: AutoSettings) {
  const { battle, heal, equip, sell, intervalMs } = auto;
  localStorage.setItem(
    AUTO_SETTINGS_KEY,
    JSON.stringify({
      battle,
      heal,
      equip,
      sell,
      intervalMs,
      explore: false,
    }),
  );
}

export function saveGame(state: GameState) {
  const safeState: GameState = {
    ...state,
    meta: {
      ...state.meta,
      savedAt: Date.now(),
    },
    ui: {
      isProcessing: false,
      toasts: [],
    },
    screen: state.expedition.active ? "expeditionProgress" : "town",
    previousScreen: undefined,
    encounter: undefined,
    battleResult: undefined,
    auto: {
      ...state.auto,
      explore: false,
    },
    hasSave: true,
    messages: ["自動保存しました。"],
  };
  localStorage.setItem(SAVE_KEY, JSON.stringify(safeState));
  saveAutoSettings(safeState.auto);
}

export function clearSave() {
  localStorage.removeItem(SAVE_KEY);
  localStorage.removeItem(AUTO_SETTINGS_KEY);
}
