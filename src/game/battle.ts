import { rollEquipment } from "./equipment";
import type { BattleResult, Enemy, Player, PlayerStats } from "./types";

export function calculateDamage(attackerAttack: number, defenderDefense: number) {
  const variance = randomInt(-2, 2);
  return Math.max(1, attackerAttack - defenderDefense + variance);
}

export function playerAttackEnemy(playerStats: PlayerStats, enemy: Enemy) {
  return calculateDamage(playerStats.attack, enemy.defense);
}

export function enemyAttackPlayer(enemy: Enemy, playerStats: PlayerStats, guarding: boolean) {
  const damage = calculateDamage(enemy.attack, playerStats.defense);
  return guarding ? Math.ceil(damage / 2) : damage;
}

export function canRunAway() {
  return Math.random() < 0.7;
}

export function getPlayerStats(player: Player): PlayerStats {
  const weapon = player.equipment.weapon;
  const armor = player.equipment.armor;

  return {
    maxHp: player.maxHp + (weapon?.maxHpBonus ?? 0) + (armor?.maxHpBonus ?? 0),
    attack: player.attack + (weapon?.attackBonus ?? 0) + (armor?.attackBonus ?? 0),
    defense: player.defense + (weapon?.defenseBonus ?? 0) + (armor?.defenseBonus ?? 0),
  };
}

export function resolveBattle(player: Player, enemy: Enemy): BattleResult {
  const playerStats = getPlayerStats(player);
  let playerHp = player.hp;
  let enemyHp = enemy.hp;
  let turns = 0;
  let totalDamageToEnemy = 0;
  let totalDamageToPlayer = 0;

  while (playerHp > 0 && enemyHp > 0) {
    turns += 1;

    const playerDamage = playerAttackEnemy(playerStats, enemy);
    enemyHp -= playerDamage;
    totalDamageToEnemy += playerDamage;

    if (enemyHp <= 0) {
      break;
    }

    const enemyDamage = enemyAttackPlayer(enemy, playerStats, false);
    playerHp -= enemyDamage;
    totalDamageToPlayer += enemyDamage;
  }

  if (playerHp <= 0) {
    return {
      outcome: "defeat",
      turns,
      totalDamageToEnemy,
      totalDamageToPlayer,
      remainingPlayerHp: Math.max(1, Math.floor(playerStats.maxHp / 2)),
      expGained: 0,
      goldGained: 0,
    };
  }

  const levelUp = previewLevelUp(player, enemy.expReward);
  const droppedEquipment = Math.random() < enemy.treasureDropRate ? rollEquipment() : undefined;
  const remainingPlayerHp = levelUp ? playerStats.maxHp + levelUp.hpGain : Math.max(1, playerHp);

  return {
    outcome: "victory",
    turns,
    totalDamageToEnemy,
    totalDamageToPlayer,
    remainingPlayerHp,
    expGained: enemy.expReward,
    goldGained: enemy.goldReward,
    droppedEquipment,
    levelUp,
  };
}

function previewLevelUp(player: Player, expGained: number): BattleResult["levelUp"] {
  let exp = player.exp + expGained;
  let nextExp = player.nextExp;
  let afterLevel = player.level;
  let hpGain = 0;
  let attackGain = 0;
  let defenseGain = 0;

  while (exp >= nextExp) {
    exp -= nextExp;
    nextExp = Math.floor(nextExp * 1.5);
    afterLevel += 1;
    hpGain += randomInt(5, 8);
    attackGain += randomInt(1, 3);
    defenseGain += randomInt(1, 2);
  }

  if (afterLevel === player.level) {
    return undefined;
  }

  return {
    beforeLevel: player.level,
    afterLevel,
    hpGain,
    attackGain,
    defenseGain,
  };
}

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
