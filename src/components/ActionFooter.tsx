import type { ReactNode } from "react";

export type ActionChoice = {
  label: ReactNode;
  onClick: () => void;
  variant?: "primary" | "danger" | "quiet";
  disabled?: boolean;
};

type Props = {
  choices: ActionChoice[];
  isProcessing: boolean;
};

export function ActionFooter({ choices, isProcessing }: Props) {
  const primary = choices.find((choice) => choice.variant === "primary") ?? choices[0];
  const secondary = choices.filter((choice) => choice !== primary);

  return (
    <nav className="action-footer" aria-label="行動">
      {primary && (
        <button
          className={`action-button button-primary action-main`}
          disabled={isProcessing || primary.disabled}
          onClick={primary.onClick}
          type="button"
        >
          {primary.label}
        </button>
      )}
      {secondary.length > 0 && (
        <div className="action-subgrid">
          {secondary.map((choice, index) => (
            <button
              className={`action-button ${choice.variant ? `button-${choice.variant}` : "button-secondary"}`}
              disabled={isProcessing || choice.disabled}
              key={index}
              onClick={choice.onClick}
              type="button"
            >
              {choice.label}
            </button>
          ))}
        </div>
      )}
    </nav>
  );
}

