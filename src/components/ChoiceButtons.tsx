import type { ReactNode } from "react";

type Choice = {
  label: ReactNode;
  onClick: () => void;
  variant?: "primary" | "danger" | "quiet";
  disabled?: boolean;
};

type Props = {
  choices: Choice[];
};

export function ChoiceButtons({ choices }: Props) {
  return (
    <nav className="choice-buttons" aria-label="行動">
      {choices.map((choice, index) => (
        <button
          className={`action-button ${choice.variant ? `button-${choice.variant}` : "button-secondary"}`}
          disabled={choice.disabled}
          key={index}
          onClick={choice.onClick}
          type="button"
        >
          {choice.label}
        </button>
      ))}
    </nav>
  );
}
