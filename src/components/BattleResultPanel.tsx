import type { BattleResult } from "../game/types";

type Props = {
  result: BattleResult;
};

export function BattleResultPanel({ result }: Props) {
  const isVictory = result.outcome === "victory";

  return (
    <section className={`result-panel ${isVictory ? "result-victory" : "result-defeat"}`}>
      <div className="result-heading">{isVictory ? "勝利" : "敗北"}</div>
      <div className="result-summary">
        <span><small>ターン</small>{result.turns}</span>
        <span><small>与ダメ</small>{result.totalDamageToEnemy}</span>
        <span><small>被ダメ</small>{result.totalDamageToPlayer}</span>
      </div>

      <div className="reward-box">
        <div><small>EXP</small>+{result.expGained}</div>
        <div><small>G</small>+{result.goldGained}</div>
        <div><small>宝箱</small>{result.droppedEquipment ? "あり" : "なし"}</div>
      </div>

      <p className="result-note">
        {isVictory
          ? result.droppedEquipment
            ? "宝箱の詳細は通知に表示されます。"
            : "宝箱は見つからなかった。"
          : `街に戻されました。HPは${result.remainingPlayerHp}まで回復しています。`}
      </p>
    </section>
  );
}
