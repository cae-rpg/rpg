import type { ExpeditionResult } from "../game/types";

type Props = {
  result: ExpeditionResult;
};

export function ExpeditionDetailView({ result }: Props) {
  return (
    <section className="expedition-detail-list">
      {result.battles.map((battle, index) => (
        <article className="expedition-log-card" key={`${battle.enemyName}-${index}`}>
          <strong>
            {index + 1}戦目：{battle.enemyName}に{battle.outcome === "victory" ? "勝利" : "敗北"}
          </strong>
          <span>
            与ダメ {battle.damageDealt} / 被ダメ {battle.damageTaken} / EXP+{battle.expGained} / G+
            {battle.goldGained}
          </span>
          {battle.droppedEquipment && <span>宝箱：{battle.droppedEquipment.name}</span>}
        </article>
      ))}
    </section>
  );
}
