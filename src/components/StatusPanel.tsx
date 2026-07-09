import { getPlayerStats } from "../game/battle";
import type { ArenaState, Player } from "../game/types";

type Props = {
  arena?: ArenaState;
  player?: Player;
};

export function StatusPanel({ arena, player }: Props) {
  if (!player) {
    return (
      <section className="status-panel">
        <div className="brand">ぽちぽち勇者と宝箱の森</div>
      </section>
    );
  }

  const stats = getPlayerStats(player);

  return (
    <section className="status-panel" aria-label="プレイヤーステータス">
      <div className="status-header">
        <div>
          <div className="status-kicker">冒険者</div>
          <div className="status-name">{player.name}</div>
        </div>
        <div className="status-level">Lv.{player.level}</div>
      </div>
      <div className="status-grid">
        <StatPill label="攻撃" value={stats.attack} />
        <StatPill label="防御" value={stats.defense} />
        <StatPill label="G" value={player.gold} />
        <StatPill label="スタミナ" value={`${player.stamina.current}/${player.stamina.max}`} />
        {arena && <StatPill label="闘券" value={`${arena.tickets.current}/${arena.tickets.max}`} />}
        <StatPill label="バッグ" value={`${player.inventory.length}/${player.inventoryLimit}`} />
      </div>
      <div className="status-bars">
        <StatusBar
          className="hp-bar"
          label="HP"
          value={player.hp}
          max={stats.maxHp}
        />
        <StatusBar
          className="exp-bar"
          label="EXP"
          value={player.exp}
          max={player.nextExp}
        />
      </div>
    </section>
  );
}

type StatPillProps = {
  label: string;
  value: number | string;
};

function StatPill({ label, value }: StatPillProps) {
  return (
    <span className="stat-pill">
      <span>{label}</span>
      <strong>{value}</strong>
    </span>
  );
}

type StatusBarProps = {
  className: string;
  label: string;
  value: number;
  max: number;
};

function StatusBar({ className, label, value, max }: StatusBarProps) {
  const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;

  return (
    <div className="status-bar-row">
      <div className="bar-label">
        <strong>{label}</strong>
        <span>
          {value}/{max}
        </span>
      </div>
      <div className={`status-meter ${className}`} aria-hidden="true">
        <span style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
