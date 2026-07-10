import { getExpeditionArea } from "../data/expeditionAreas";
import type { ActiveExpedition } from "../game/types";

type Props = {
  active: ActiveExpedition;
  now: number;
};

export function ExpeditionProgressView({ active, now }: Props) {
  const area = getExpeditionArea(active.areaId);
  const completedAt = active.startedAt + active.durationMs;
  const elapsedMs = Math.max(0, now - active.startedAt);
  const remainingMs = Math.max(0, completedAt - now);
  const progress = Math.min(100, Math.max(0, (elapsedMs / active.durationMs) * 100));
  const visibleLogs = active.plannedLogs.filter((log) => log.atMs <= elapsedMs).slice(-5);

  return (
    <section className="expedition-panel">
      <div className="result-heading">探索中</div>
      <div className="expedition-progress-main">
        <strong>{area.name}</strong>
        <span>{remainingMs <= 0 ? "完了しました" : `残り ${formatRemaining(remainingMs)}`}</span>
      </div>
      <div className="expedition-progress-bar" aria-hidden="true">
        <span style={{ width: `${progress}%` }} />
      </div>
      <div className="expedition-info-grid">
        <span><small>開始</small>{formatTime(active.startedAt)}</span>
        <span><small>完了予定</small>{formatTime(completedAt)}</span>
        <span><small>消費ST</small>{area.staminaCost}</span>
      </div>
      <div className="expedition-latest-log">
        <strong>最新ログ</strong>
        {visibleLogs.length > 0 ? (
          visibleLogs.map((log) => (
            <div className={`expedition-event event-${log.type}`} key={log.id}>
              <small>{formatElapsed(log.atMs)}</small>
              <span>{log.title}</span>
            </div>
          ))
        ) : (
          <div className="expedition-event event-move">
            <small>--:--</small>
            <span>探索中...</span>
          </div>
        )}
      </div>
    </section>
  );
}

function formatRemaining(ms: number) {
  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return minutes > 0 ? `${minutes}分${seconds}秒` : `${seconds}秒`;
}

function formatTime(time: number) {
  return new Date(time).toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" });
}

function formatElapsed(ms: number) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}
