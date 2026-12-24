import React from "react";
import { Plus } from "lucide-react";
export const cls = (a: string, b: boolean) => (b ? a : "");
function IconBtn({
  label,
  click,
  children,
}: {
  label: string;
  click: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={click}
      className="ico"
    >
      {children}
    </button>
  );
}
const btn = (
  text: string,
  fn: () => void,
  icon?: React.ReactNode,
  style = "btn",
) => (
  <button type="button" className={style} onClick={fn}>
    {icon}
    {text}
  </button>
);
function bar(v: number, color = "var(--accent)") {
  return (
    <div className="track">
      <i
        style={{
          width: Math.min(100, Math.max(0, v)) + "%",
          background: color,
        }}
      />
    </div>
  );
}
function Switch({
  value,
  onClick,
  title,
}: {
  value: boolean;
  onClick: () => void;
  title: string;
}) {
  return (
    <button
      className={"switch " + cls("on", value)}
      type="button"
      role="switch"
      aria-checked={value}
      aria-label={title}
      onClick={onClick}
    >
      <i />
    </button>
  );
}

function empty(text: string, action?: () => void, label = "Add") {
  return (
    <div className="empty">
      {text}
      {action && btn(label, action, <Plus size={16} />, "link")}
    </div>
  );
}

function tabs(names: string[], active: string, select: (v: string) => void) {
  return (
    <div className="tabs">
      {names.map((t) => (
        <button
          key={t}
          className={cls("active", active === t)}
          onClick={() => select(t)}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

function section(
  name: string,
  body: React.ReactNode,
  action?: React.ReactNode,
) {
  return (
    <section className="card block">
      <div className="cardhead">
        <h3 className="grow">{name}</h3>
        {action}
      </div>
      {body}
    </section>
  );
}

export { IconBtn, Switch, bar, btn, empty, tabs, section };
