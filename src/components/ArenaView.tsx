import { arenaOpponents } from "../data/arenaOpponents";
import { getArenaOpponent } from "../game/arena";
import type { ArenaState } from "../game/types";

type Props = {
  arena: ArenaState;
};

export function ArenaView({ arena }: Props) {
  const opponent = getArenaOpponent(arena.selectedOpponentId);

  return (
    <section className="arena-panel">
      <div className="arena-status-grid">
        <span><small>ランク</small>{arena.rank}</span>
        <span><small>闘技P</small>{arena.point}</span>
        <span><small>ランクP</small>{arena.rankPoint}</span>
        <span><small>チケット</small>{arena.tickets.current}/{arena.tickets.max}</span>
      </div>

      <article className="arena-opponent-card">
        <div className="arena-opponent-head">
          <div>
            <small>対戦相手</small>
            <strong>{opponent.name}</strong>
          </div>
          <span>Rank {opponent.rank}</span>
        </div>
        <div className="arena-opponent-stats">
          <span>Lv.{opponent.level}</span>
          <span>HP {opponent.hp}</span>
          <span>攻 {opponent.attack}</span>
          <span>守 {opponent.defense}</span>
        </div>
        <p>
          勝利報酬: {opponent.rewardGold}G / 闘技P+{opponent.rewardArenaPoint} / ランクP+
          {opponent.rewardRankPoint}
        </p>
      </article>

      <p className="result-note">
        CPU相手との模擬戦です。戦うとチケットを1消費します。
        {arenaOpponents.length > 1 ? " 相手変更で次の相手を選べます。" : ""}
      </p>
    </section>
  );
}
