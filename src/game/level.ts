import type { Player } from "./types";

export function addRewardsAndLevelUp(player: Player, expReward: number, goldReward: number) {
  let leveledUp = false;
  let nextPlayer: Player = {
    ...player,
    exp: player.exp + expReward,
    gold: player.gold + goldReward,
  };

  while (nextPlayer.exp >= nextPlayer.nextExp) {
    nextPlayer = {
      ...nextPlayer,
      level: nextPlayer.level + 1,
      exp: nextPlayer.exp - nextPlayer.nextExp,
      nextExp: Math.floor(nextPlayer.nextExp * 1.5),
      maxHp: nextPlayer.maxHp + randomInt(5, 8),
      attack: nextPlayer.attack + randomInt(1, 3),
      defense: nextPlayer.defense + randomInt(1, 2),
    };
    nextPlayer.hp = nextPlayer.maxHp;
    leveledUp = true;
  }

  return { player: nextPlayer, leveledUp };
}

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
