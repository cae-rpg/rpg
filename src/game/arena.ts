import { arenaOpponents } from "../data/arenaOpponents";
import { calculateDamage, getPlayerStats } from "./battle";
import type { ArenaOpponent, ArenaRank, ArenaResult, Player } from "./types";

export const ARENA_TICKET_RECOVERY_INTERVAL_MS = 60 * 60 * 1000;

const rankOrder: ArenaRank[] = ["E", "D", "C", "B", "A", "S"];
const rankThresholds: Partial<Record<ArenaRank, number>> = {
  E: 100,
  D: 250,
  C: 500,
  B: 900,
  A: 1500,
};

export function resolveArenaBattle(player: Player, opponent: ArenaOpponent): ArenaResult {
  const playerStats = getPlayerStats(player);
  let playerHp = player.hp;
  let opponentHp = opponent.hp;
  let turns = 0;
  let totalDamageToOpponent = 0;
  let totalDamageToPlayer = 0;

  while (playerHp > 0 && opponentHp > 0) {
    turns += 1;

    const playerDamage = calculateDamage(playerStats.attack, opponent.defense);
    opponentHp -= playerDamage;
    totalDamageToOpponent += playerDamage;

    if (opponentHp <= 0) {
      break;
    }

    const opponentDamage = calculateDamage(opponent.attack, playerStats.defense);
    playerHp -= opponentDamage;
    totalDamageToPlayer += opponentDamage;
  }

  if (playerHp <= 0) {
    return {
      outcome: "defeat",
      opponentName: opponent.name,
      turns,
      totalDamageToOpponent,
      totalDamageToPlayer,
      remainingPlayerHp: 1,
      goldGained: 2,
      arenaPointGained: 1,
      rankPointGained: 0,
    };
  }

  return {
    outcome: "victory",
    opponentName: opponent.name,
    turns,
    totalDamageToOpponent,
    totalDamageToPlayer,
    remainingPlayerHp: Math.max(1, playerHp),
    goldGained: opponent.rewardGold,
    arenaPointGained: opponent.rewardArenaPoint,
    rankPointGained: opponent.rewardRankPoint,
  };
}

export function applyArenaRank(rank: ArenaRank, rankPoint: number) {
  let nextRank = rank;

  while (nextRank !== "S") {
    const threshold = rankThresholds[nextRank];
    const nextRankIndex = rankOrder.indexOf(nextRank) + 1;
    if (!threshold || rankPoint < threshold || nextRankIndex >= rankOrder.length) {
      break;
    }
    nextRank = rankOrder[nextRankIndex];
  }

  return nextRank;
}

export function getArenaOpponent(id: string) {
  return arenaOpponents.find((opponent) => opponent.id === id) ?? arenaOpponents[0];
}

export function getNextArenaOpponentId(currentId: string) {
  const currentIndex = arenaOpponents.findIndex((opponent) => opponent.id === currentId);
  const nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % arenaOpponents.length;
  return arenaOpponents[nextIndex].id;
}
