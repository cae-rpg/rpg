import type { ExpeditionArea } from "../game/types";

export const expeditionAreas: ExpeditionArea[] = [
  {
    id: "first_forest",
    name: "はじまりの森",
    description: "短時間で戻れる浅い森。β確認用に少し短めの遠征です。",
    durationMs: 60 * 1000,
    staminaCost: 3,
    minLevel: 1,
    enemyIds: ["slime", "forest_bat"],
    battleCountRange: [2, 4],
    goldMultiplier: 1,
    expMultiplier: 1,
    treasureChance: 0.05,
    rarityBonus: 0,
  },
  {
    id: "sunlit_forest",
    name: "こもれびの森",
    description: "敵の数が増える中距離探索。経験値と宝箱を少し狙いやすい場所です。",
    durationMs: 5 * 60 * 1000,
    staminaCost: 8,
    minLevel: 3,
    enemyIds: ["slime", "forest_bat", "mushroom"],
    battleCountRange: [4, 8],
    goldMultiplier: 1.15,
    expMultiplier: 1.15,
    treasureChance: 0.08,
    rarityBonus: 0.02,
  },
  {
    id: "old_cave",
    name: "古びた洞窟",
    description: "長めの遠征。消耗は大きいぶん、報酬と装備に期待できます。",
    durationMs: 15 * 60 * 1000,
    staminaCost: 15,
    minLevel: 7,
    enemyIds: ["forest_bat", "mushroom"],
    battleCountRange: [8, 14],
    goldMultiplier: 1.35,
    expMultiplier: 1.35,
    treasureChance: 0.12,
    rarityBonus: 0.04,
  },
];

export function getExpeditionArea(areaId: string) {
  return expeditionAreas.find((area) => area.id === areaId) ?? expeditionAreas[0];
}
