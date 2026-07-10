import type { ActiveExpedition } from "../game/types";

type Props = {
  active: ActiveExpedition;
  now: number;
};

export function ExpeditionLogView({ active, now }: Props) {
  const elapsedMs = Math.max(0, now - active.startedAt);
  const visibleLogs = active.plannedLogs.filter((log) => log.atMs <= elapsedMs);

  return (
    <section className="expedition-detail-list">
      {visibleLogs.map((log) => (
        <article className={`expedition-log-card event-${log.type}`} key={log.id}>
          <strong>{formatElapsed(log.atMs)} {log.title}</strong>
          {log.message && <span>{log.message}</span>}
          {log.details?.map((detail) => <span key={detail}>{detail}</span>)}
          {log.rewardPreview && (
            <span>
              {log.rewardPreview.exp ? `EXP+${log.rewardPreview.exp} ` : ""}
              {log.rewardPreview.gold ? `G+${log.rewardPreview.gold} ` : ""}
              {log.rewardPreview.equipmentName ? `装備: ${log.rewardPreview.equipmentName}` : ""}
            </span>
          )}
        </article>
      ))}
      {visibleLogs.length === 0 && (
        <article className="expedition-log-card event-move">
          <strong>00:00 探索準備中...</strong>
          <span>もう少しするとログが表示されます。</span>
        </article>
      )}
    </section>
  );
}

function formatElapsed(ms: number) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}
