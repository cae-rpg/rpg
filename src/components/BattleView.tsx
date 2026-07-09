import type { Enemy } from "../game/types";

type Props = {
  enemy: Enemy;
};

export function BattleView({ enemy }: Props) {
  return (
    <div className="battle-box">
      <div className="enemy-row">
        <strong>{enemy.name}</strong>
        <span>HP {enemy.hp}</span>
      </div>
      <div className="enemy-stats">
        <span><small>攻撃</small>{enemy.attack}</span>
        <span><small>防御</small>{enemy.defense}</span>
        <span><small>宝箱</small>{Math.round(enemy.treasureDropRate * 100)}%</span>
      </div>
    </div>
  );
}
