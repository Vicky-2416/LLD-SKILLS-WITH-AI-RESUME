import React from "react";

type Status = "not-started" | "in-progress" | "shipped";

const STATUS_LABEL: Record<Status, string> = {
  "not-started": "Not Started",
  "in-progress": "In Progress",
  shipped: "Shipped",
};

type TopBarProps = {
  projectName?: string;
  centerText?: string;
  status: Status;
};

export const TopBar: React.FC<TopBarProps> = ({
  projectName = "AI Resume Builder",
  centerText,
  status,
}) => {
  return (
    <header className="kn-topbar">
      <div className="kn-topbar__project">{projectName}</div>
      <div className="kn-topbar__progress">{centerText}</div>
      <div className={`kn-badge kn-badge--${status}`}>{STATUS_LABEL[status]}</div>
    </header>
  );
};

type ContextHeaderProps = {
  title: string;
  subtitle: string;
};

export const ContextHeader: React.FC<ContextHeaderProps> = ({
  title,
  subtitle,
}) => {
  return (
    <section className="kn-context-header">
      <h1 className="kn-context-header__title">{title}</h1>
      <p className="kn-context-header__subtitle">{subtitle}</p>
    </section>
  );
};

type PageShellProps = {
  primary: React.ReactNode;
  secondary: React.ReactNode;
};

export const PageShell: React.FC<PageShellProps> = ({ primary, secondary }) => {
  return (
    <main className="kn-main-layout">
      <section className="kn-main-layout__primary">{primary}</section>
      <aside className="kn-main-layout__secondary">{secondary}</aside>
    </main>
  );
};

type CardProps = React.PropsWithChildren<{
  className?: string;
}>;

export const Card: React.FC<CardProps> = ({ children, className = "" }) => {
  const classes = ["kn-card", className].filter(Boolean).join(" ");
  return <section className={classes}>{children}</section>;
};

type ButtonVariant = "primary" | "secondary" | "ghost";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
};

export const Button: React.FC<ButtonProps> = ({
  variant = "primary",
  className = "",
  ...props
}) => {
  const classes = ["kn-button", `kn-button--${variant}`, className]
    .filter(Boolean)
    .join(" ");

  return <button className={classes} {...props} />;
};

type TextAreaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export const TextArea: React.FC<TextAreaProps> = ({ className = "", ...rest }) => {
  const classes = ["kn-input", "kn-input--multiline", className]
    .filter(Boolean)
    .join(" ");
  return <textarea className={classes} {...rest} />;
};

type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input: React.FC<InputProps> = ({ className = "", ...rest }) => {
  const classes = ["kn-input", className].filter(Boolean).join(" ");
  return <input className={classes} {...rest} />;
};

type ProofItemKey = "ui" | "logic" | "test" | "deploy";

const PROOF_LABEL: Record<ProofItemKey, string> = {
  ui: "UI Built",
  logic: "Logic Working",
  test: "Test Passed",
  deploy: "Deployed",
};

export type ProofState = Record<ProofItemKey, { checked: boolean; note: string }>;

type ProofFooterProps = {
  proof: ProofState;
  onChange: (next: ProofState) => void;
};

export const ProofFooter: React.FC<ProofFooterProps> = ({ proof, onChange }) => {
  const toggle = (key: ProofItemKey) => {
    const next: ProofState = {
      ...proof,
      [key]: { ...proof[key], checked: !proof[key].checked },
    };
    onChange(next);
  };

  const updateNote = (key: ProofItemKey, note: string) => {
    const next: ProofState = {
      ...proof,
      [key]: { ...proof[key], note },
    };
    onChange(next);
  };

  return (
    <footer className="kn-proof-footer">
      <div className="kn-proof-footer__inner">
        {(Object.keys(PROOF_LABEL) as ProofItemKey[]).map((key) => (
          <div key={key} className="kn-proof-footer__item">
            <label className="kn-proof-footer__label">
              <input
                type="checkbox"
                className="kn-proof-footer__checkbox"
                checked={proof[key].checked}
                onChange={() => toggle(key)}
              />
              <span>{PROOF_LABEL[key]}</span>
            </label>
            <input
              className="kn-input kn-proof-footer__note"
              placeholder="Add brief proof note"
              value={proof[key].note}
              onChange={(e) => updateNote(key, e.target.value)}
            />
          </div>
        ))}
      </div>
    </footer>
  );
};
