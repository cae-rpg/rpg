import type { ArenaOpponent } from "../game/types";

export const arenaOpponents: ArenaOpponent[] = [
  {
    id: "rookie",
    name: "見習い冒険者",
    rank: "E",
    level: 2,
    hp: 45,
    attack: 8,
    defense: 5,
    rewardGold: 10,
    rewardArenaPoint: 5,
    rewardRankPoint: 8,
    source: "cpu",
  },
  {
    id: "forest_swordsman",
    name: "森の剣士",
    rank: "E",
    level: 4,
    hp: 70,
    attack: 13,
    defense: 9,
    rewardGold: 18,
    rewardArenaPoint: 8,
    rewardRankPoint: 12,
    source: "cpu",
  },
];
