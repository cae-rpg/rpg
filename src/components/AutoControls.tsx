import type { AutoSettings, AutoToggleKey } from "../game/types";

type Props = {
  auto: AutoSettings;
  onToggle: (key: AutoToggleKey) => void;
};

const autoItems: { key: AutoToggleKey; label: string }[] = [
  { key: "explore", label: "自動探索" },
  { key: "battle", label: "戦闘" },
  { key: "heal", label: "回復" },
  { key: "equip", label: "装備" },
  { key: "sell", label: "売却" },
];

export function AutoControls({ auto, onToggle }: Props) {
  return (
    <section className="auto-panel" aria-label="自動設定">
      <div className="auto-panel-title">Auto Settings</div>
      <div className="auto-buttons">
        {autoItems.map((item) => (
          <button
            className={auto[item.key] ? "auto-on" : undefined}
            key={item.key}
            onClick={() => onToggle(item.key)}
            type="button"
          >
            {item.label}：{auto[item.key] ? "ON" : "OFF"}
          </button>
        ))}
      </div>
    </section>
  );
}
