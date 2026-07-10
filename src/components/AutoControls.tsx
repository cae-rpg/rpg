import type { AutoSettings, AutoToggleKey } from "../game/types";

type Props = {
  auto: AutoSettings;
  onToggle: (key: AutoToggleKey) => void;
};

const autoItems: { key: AutoToggleKey; label: string }[] = [
  { key: "heal", label: "出発前自動回復" },
  { key: "equip", label: "探索結果で自動装備" },
  { key: "sell", label: "探索結果で自動売却" },
];

export function AutoControls({ auto, onToggle }: Props) {
  return (
    <section className="auto-panel" aria-label="自動設定">
      <div className="auto-panel-title">Expedition Settings</div>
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
