import type { ReactNode } from "react";

type Props = {
  messages: string[];
  title?: string;
  children?: ReactNode;
  className?: string;
};

export function TextWindow({ messages, title, children, className }: Props) {
  return (
    <section className={`text-window${className ? ` ${className}` : ""}`}>
      {title && (
        <header className="main-card-header">
          <span className="main-card-kicker">Now</span>
          <h1>{title}</h1>
        </header>
      )}
      <div className="message-list" aria-live="polite">
        {messages.map((message, index) => (
          <p key={`${message}-${index}`}>{message}</p>
        ))}
      </div>
      {children}
    </section>
  );
}
