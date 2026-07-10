import { expeditionAreas } from "../data/expeditionAreas";
import type { Player } from "../game/types";

type Props = {
  player?: Player;
  selectedAreaId: string;
  onSelect: (areaId: string) => void;
};

export function ExpeditionSelectView({ onSelect, player, selectedAreaId }: Props) {
  return (
    <section className="expedition-list">
      {expeditionAreas.map((area) => {
        const locked = !player || player.level < area.minLevel;
        const notEnoughStamina = !player || player.stamina.current < area.staminaCost;
        const selected = selectedAreaId === area.id;

        return (
          <button
            className={`expedition-card${selected ? " is-selected" : ""}`}
            key={area.id}
            onClick={() => onSelect(area.id)}
            type="button"
          >
            <span className="expedition-card-head">
              <strong>{area.name}</strong>
              <small>{formatDuration(area.durationMs)}</small>
            </span>
            <span>{area.description}</span>
            <span className="expedition-tags">
              <small>ST {area.staminaCost}</small>
              <small>Lv.{area.minLevel}+</small>
              <small>{area.battleCountRange[0]}-{area.battleCountRange[1]}戦</small>
              <small>宝箱+{Math.round(area.treasureChance * 100)}%</small>
            </span>
            {locked && <span className="expedition-warning">レベルが足りません</span>}
            {!locked && notEnoughStamina && <span className="expedition-warning">スタミナ不足</span>}
          </button>
        );
      })}
    </section>
  );
}

function formatDuration(durationMs: number) {
  const minutes = Math.floor(durationMs / 60000);
  if (minutes <= 0) {
    return `${Math.ceil(durationMs / 1000)}秒`;
  }
  return `${minutes}分`;
}
