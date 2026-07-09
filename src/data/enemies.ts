import type { Enemy } from "../game/types";

export const enemies: Enemy[] = [
  {
    id: "slime",
    name: "ぷるぷるスライム",
    hp: 12,
    attack: 4,
    defense: 1,
    expReward: 4,
    goldReward: 3,
    treasureDropRate: 0.15,
  },
  {
    id: "forest_bat",
    name: "森こうもり",
    hp: 16,
    attack: 5,
    defense: 1,
    expReward: 6,
    goldReward: 5,
    treasureDropRate: 0.2,
  },
  {
    id: "mushroom",
    name: "いたずらキノコ",
    hp: 20,
    attack: 6,
    defense: 2,
    expReward: 8,
    goldReward: 7,
    treasureDropRate: 0.25,
  },
];
