import type { ArenaResult } from "../game/types";

type Props = {
  result: ArenaResult;
};

export function ArenaResultPanel({ result }: Props) {
  const isVictory = result.outcome === "victory";

  return (
    <section className={`result-panel ${isVictory ? "result-victory" : "result-defeat"}`}>
      <div className="result-heading">{isVictory ? "勝利" : "敗北"}</div>
      <p className="arena-result-opponent">対戦相手：{result.opponentName}</p>

      <div className="result-summary">
        <span><small>ターン</small>{result.turns}</span>
        <span><small>与ダメ</small>{result.totalDamageToOpponent}</span>
        <span><small>被ダメ</small>{result.totalDamageToPlayer}</span>
      </div>

      <div className="reward-box">
        <div><small>G</small>+{result.goldGained}</div>
        <div><small>闘技P</small>+{result.arenaPointGained}</div>
        <div><small>ランクP</small>+{result.rankPointGained}</div>
      </div>

      <p className="result-note">
        {result.rankUp
          ? "ランクアップの詳細は通知に表示されます。"
          : isVictory
            ? "闘技場報酬を受け取りました。"
            : "敗北しても装備やGは失いません。HPは1で復帰します。"}
      </p>
    </section>
  );
}
