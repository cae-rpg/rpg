import type { ExpeditionResult } from "../game/types";

type Props = {
  onDiscardOverflow: (id: string) => void;
  onKeepOverflow: (id: string) => void;
  onSellOverflow: (id: string) => void;
  result: ExpeditionResult;
};

export function ExpeditionResultView({ onDiscardOverflow, onKeepOverflow, onSellOverflow, result }: Props) {
  const victories = result.battles.filter((battle) => battle.outcome === "victory").length;
  const defeats = result.battles.length - victories;
  const treasureCount = result.battles.filter((battle) => battle.droppedEquipment).length;

  return (
    <section className="result-panel">
      <div className="result-heading">探索完了</div>
      <p className="arena-result-opponent">{result.areaName} / {getOutcomeLabel(result.outcome)}</p>
      <div className="result-summary">
        <span><small>戦闘</small>{result.battles.length}</span>
        <span><small>勝利</small>{victories}</span>
        <span><small>敗北</small>{defeats}</span>
      </div>
      <div className="reward-box">
        <div><small>EXP</small>+{result.totalExp}</div>
        <div><small>G</small>+{result.totalGold}</div>
        <div><small>宝箱</small>{treasureCount}</div>
      </div>
      <div className="reward-box">
        <div><small>装備</small>{result.equipments.length}</div>
        <div><small>自動売却</small>+{result.autoSoldGold}G</div>
        <div><small>持帰不可</small>{result.overflowEquipments.length}</div>
      </div>
      {result.levelUps.length > 0 && (
        <p className="result-note">
          レベルアップ {result.levelUps.length}回 / HP {result.playerHpAfter}
        </p>
      )}
      {result.overflowEquipments.length > 0 && (
        <div className="overflow-box">
          <strong>バッグに入りきらない装備</strong>
          {result.overflowEquipments.map((equipment) => (
            <div className="overflow-item" key={equipment.id}>
              <span>{equipment.name}</span>
              <div>
                <button onClick={() => onKeepOverflow(equipment.id)} type="button">持ち帰る</button>
                <button onClick={() => onSellOverflow(equipment.id)} type="button">売却</button>
                <button className="button-sell" onClick={() => onDiscardOverflow(equipment.id)} type="button">破棄</button>
              </div>
            </div>
          ))}
        </div>
      )}
      <p className="result-note">詳細ログで各戦闘の内容を確認できます。</p>
    </section>
  );
}

function getOutcomeLabel(outcome: ExpeditionResult["outcome"]) {
  if (outcome === "success") {
    return "成功";
  }
  if (outcome === "partial") {
    return "途中帰還";
  }
  return "失敗";
}
