import { getEquipmentScore, getRarityLabel, getSellPrice } from "../game/equipment";
import type { Equipment, Player } from "../game/types";

type Props = {
  player: Player;
  onEquip: (id: string) => void;
  onSell: (id: string) => void;
};

export function EquipmentList({ player, onEquip, onSell }: Props) {
  const equippedWeapon = player.equipment.weapon;
  const equippedArmor = player.equipment.armor;
  const hasAnyEquipment = player.inventory.length > 0 || Boolean(equippedWeapon) || Boolean(equippedArmor);

  if (!hasAnyEquipment) {
    return <p className="empty-text">まだ装備を持っていません。森で宝箱を探しましょう。</p>;
  }

  const unequippedItems = player.inventory.filter(
    (equipment) => player.equipment[equipment.type]?.id !== equipment.id,
  );

  return (
    <div className="equipment-list">
      <section className="equipment-section" aria-label="装備中">
        <h2>装備中</h2>
        {equippedWeapon ? (
          <EquipmentItem equipment={equippedWeapon} isEquipped />
        ) : (
          <EmptySlot label="武器" />
        )}
        {equippedArmor ? (
          <EquipmentItem equipment={equippedArmor} isEquipped />
        ) : (
          <EmptySlot label="防具" />
        )}
      </section>

      <section className="equipment-section" aria-label="持ち物">
        <h2>持ち物</h2>
        {unequippedItems.length === 0 ? (
          <p className="empty-text">未装備のアイテムはありません。</p>
        ) : (
          unequippedItems.map((equipment) => (
            <EquipmentItem
              currentEquipment={player.equipment[equipment.type]}
              equipment={equipment}
              isEquipped={false}
              key={equipment.id}
              onEquip={onEquip}
              onSell={onSell}
            />
          ))
        )}
      </section>
    </div>
  );
}

type ItemProps = {
  equipment: Equipment;
  isEquipped: boolean;
  currentEquipment?: Equipment;
  onEquip?: (id: string) => void;
  onSell?: (id: string) => void;
};

function EquipmentItem({ equipment, isEquipped, currentEquipment, onEquip, onSell }: ItemProps) {
  const totalScore = getEquipmentScore(equipment);
  const sellPrice = getSellPrice(equipment);

  return (
    <article
      className={`equipment-item rarity-${equipment.rarity}${isEquipped ? " is-equipped" : " has-action"}`}
    >
      <div>
        <div className="equipment-name">
          {equipment.name}
          {isEquipped && <span className="equipped-badge">装備中</span>}
        </div>
        <div className="equipment-meta">
          {equipment.type === "weapon" ? "武器" : "防具"} / {getRarityLabel(equipment.rarity)}
        </div>
        <div className="equipment-stats">
          攻+{equipment.attackBonus} 守+{equipment.defenseBonus} HP+{equipment.maxHpBonus}
        </div>
        <div className="equipment-score">総合値 {totalScore}</div>
        {!isEquipped && <div className="equipment-sell-price">売却価格 {sellPrice}G</div>}
        {!isEquipped && <Comparison equipment={equipment} currentEquipment={currentEquipment} />}
      </div>
      {!isEquipped && (
        <div className="equipment-actions">
          {onEquip && (
            <button onClick={() => onEquip(equipment.id)} type="button">
              装備
            </button>
          )}
          {onSell && (
            <button className="button-sell" onClick={() => handleSell(equipment, sellPrice, onSell)} type="button">
              売却
            </button>
          )}
        </div>
      )}
    </article>
  );
}

function handleSell(equipment: Equipment, sellPrice: number, onSell: (id: string) => void) {
  if (equipment.rarity !== "common") {
    const confirmed = window.confirm(
      `「${getRarityLabel(equipment.rarity)} ${equipment.name}」を売却しますか？\n売却価格：${sellPrice}G`,
    );
    if (!confirmed) {
      return;
    }
  }

  onSell(equipment.id);
}

type EmptySlotProps = {
  label: string;
};

function EmptySlot({ label }: EmptySlotProps) {
  return <div className="equipment-empty-slot">{label}：未装備</div>;
}

type ComparisonProps = {
  equipment: Equipment;
  currentEquipment?: Equipment;
};

function Comparison({ equipment, currentEquipment }: ComparisonProps) {
  if (!currentEquipment) {
    return <div className="equipment-compare">現在装備なし</div>;
  }

  const diffs = [
    { label: "攻撃", value: equipment.attackBonus - currentEquipment.attackBonus },
    { label: "守備", value: equipment.defenseBonus - currentEquipment.defenseBonus },
    { label: "HP", value: equipment.maxHpBonus - currentEquipment.maxHpBonus },
  ];
  const visibleDiffs = diffs.filter((diff) => diff.value !== 0);
  const scoreDiff = getEquipmentScore(equipment) - getEquipmentScore(currentEquipment);

  return (
    <div className="equipment-compare">
      <div>現在装備より</div>
      <div className="diff-list">
        {(visibleDiffs.length > 0 ? visibleDiffs : diffs).map((diff) => (
          <span className={getDiffClass(diff.value)} key={diff.label}>
            {diff.label} {formatDiff(diff.value)}
          </span>
        ))}
      </div>
      <div className={getDiffClass(scoreDiff)}>総合差 {formatDiff(scoreDiff)}</div>
    </div>
  );
}

function formatDiff(value: number) {
  return value > 0 ? `+${value}` : `${value}`;
}

function getDiffClass(value: number) {
  if (value > 0) {
    return "diff-positive";
  }
  if (value < 0) {
    return "diff-negative";
  }
  return "diff-even";
}
