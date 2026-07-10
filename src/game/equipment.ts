import { armorNames, prefixes, weaponNames } from "../data/equipmentNames";
import type { Equipment, EquipmentType, Rarity } from "./types";

const rarityRates: Record<Rarity, number> = {
  common: 0.7,
  rare: 0.22,
  epic: 0.07,
  legendary: 0.01,
};

const statRanges: Record<Rarity, { attack: [number, number]; defense: [number, number]; hp: [number, number] }> = {
  common: { attack: [1, 3], defense: [0, 2], hp: [0, 5] },
  rare: { attack: [3, 6], defense: [1, 4], hp: [3, 10] },
  epic: { attack: [6, 10], defense: [3, 7], hp: [8, 18] },
  legendary: { attack: [10, 16], defense: [6, 12], hp: [15, 30] },
};

const rarityLabels: Record<Rarity, string> = {
  common: "ふつう",
  rare: "いい感じ",
  epic: "すごい",
  legendary: "伝説っぽい",
};

export function getRarityLabel(rarity: Rarity) {
  return rarityLabels[rarity];
}

export function getEquipmentScore(equipment: Equipment) {
  return equipment.attackBonus * 3 + equipment.defenseBonus * 3 + equipment.maxHpBonus;
}

export function getSellPrice(equipment: Equipment) {
  const rarityBonus: Record<Rarity, number> = {
    common: 1,
    rare: 5,
    epic: 20,
    legendary: 100,
  };

  return Math.max(1, Math.floor(getEquipmentScore(equipment) / 2) + rarityBonus[equipment.rarity]);
}

export function rollEquipment(rarityBonus = 0): Equipment {
  const rarity = rollRarity(rarityBonus);
  const type: EquipmentType = Math.random() < 0.5 ? "weapon" : "armor";
  const baseName = pick(type === "weapon" ? weaponNames : armorNames);
  const name = `${pick(prefixes)}${baseName}`;
  const range = statRanges[rarity];

  return {
    id: crypto.randomUUID(),
    name,
    type,
    rarity,
    attackBonus: type === "weapon" ? randomInt(range.attack[0], range.attack[1]) : randomInt(0, Math.max(1, range.attack[1] - 5)),
    defenseBonus: type === "armor" ? randomInt(range.defense[0], range.defense[1]) : randomInt(0, Math.max(1, range.defense[1] - 4)),
    maxHpBonus: randomInt(range.hp[0], range.hp[1]),
  };
}

function rollRarity(rarityBonus = 0): Rarity {
  const bonus = Math.max(0, Math.min(0.25, rarityBonus));
  const adjustedRates: Record<Rarity, number> = {
    common: Math.max(0.1, rarityRates.common - bonus),
    rare: rarityRates.rare + bonus * 0.55,
    epic: rarityRates.epic + bonus * 0.35,
    legendary: rarityRates.legendary + bonus * 0.1,
  };
  const roll = Math.random();
  let cursor = 0;

  for (const [rarity, rate] of Object.entries(adjustedRates) as [Rarity, number][]) {
    cursor += rate;
    if (roll <= cursor) {
      return rarity;
    }
  }

  return "common";
}

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
