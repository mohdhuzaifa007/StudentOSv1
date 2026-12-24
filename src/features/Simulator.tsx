import React, { useState } from "react";
import { RotateCcw } from "lucide-react";
import { attendance, forecast, type Data, type Item } from "../utils/model";
import { btn, empty, section, tabs } from "../components/Controls";

type SimulatorProps = {
  combined: boolean;
  data: Data;
  w: Item;
  work: Item[];
  subjects: Item[];
  actual: (
    subject: Item,
  ) => ReturnType<typeof attendance> & {
    yes: number;
    total: number;
    target: number;
  };
  onAddSubject: () => void;
};

// Keep projections isolated from the records used by the other screens.
export default function Simulator({
  combined,
  data,
  w,
  work,
  subjects,
  actual,
  onAddSubject,
}: SimulatorProps) {
  const [scenario, setScenario] = useState<Record<string, any>>({});
  const [view, setView] = useState("Grades");
  const spaceObj = combined ? data[scenario.space] || w : w;
  const scoped = subjects.filter((s) => s.w === spaceObj.id);
  const tab = view === "All" ? "Grades" : view;
  const p = (patch: any) => setScenario({ ...scenario, ...patch });
  function num(
    label: string,
    key: string,
    value: number,
    max = 10000,
    step = 1,
    onChange?: (v: number) => void,
  ) {
    return (
      <label>
        {label}
        <input
          type="number"
          min={0}
          max={max}
          step={step}
          value={value}
          onChange={(e) => {
            const v = Math.min(max, Math.max(0, +e.target.value));
            onChange ? onChange(v) : p({ [key]: v });
          }}
        />
      </label>
    );
  }
  const credits = scenario.credits ?? +spaceObj.credits,
    cg = scenario.points ?? +spaceObj.points,
    scale = +spaceObj.scale;
  const terms = scoped.map((s) => ({
    ...s,
    grade: s.grade === "" ? 0 : +s.grade,
    ...scenario[s.id],
  }));
  const target = scenario.target ?? scale * 0.75;
  const calc = forecast(credits * cg, credits, terms, target);
  const stat = (k: string, v: string) => (
    <div className="stat">
      <small>{k}</small>
      <strong>{v}</strong>
    </div>
  );
  return (
    <>
      {combined && (
        <select
          value={spaceObj.id}
          onChange={(e) => setScenario({ space: e.target.value })}
        >
          {work.map((o) => (
            <option key={o.id} value={o.id}>
              {o.title}
            </option>
          ))}
        </select>
      )}
      {tabs(["Grades", "Target", "Attendance"], tab, setView)}
      <p>Try different outcomes here. Your saved records stay unchanged.</p>
      {tab === "Attendance" ? (
        scoped.map((s) => {
          const a = actual(s),
            att = scenario[s.id]?.att || 0,
            miss = scenario[s.id]?.miss || 0,
            proj = attendance(a.yes + att, a.total + att + miss, a.target);
          return (
            <React.Fragment key={s.id}>
              {section(
                s.title,
                <div className="pad">
                  <div className="fields">
                    {num("Classes to attend", "att", att, 500, 1, (v) =>
                      p({ [s.id]: { ...scenario[s.id], att: v } }),
                    )}
                    {num("Classes to miss", "miss", miss, 500, 1, (v) =>
                      p({ [s.id]: { ...scenario[s.id], miss: v } }),
                    )}
                  </div>
                  <div className="stats">
                    {stat("Current", a.pct.toFixed(1) + "%")}
                    {stat("Projected", proj.pct.toFixed(1) + "%")}
                    {stat("Target " + a.target + "%", proj.advice)}
                  </div>
                </div>,
              )}
            </React.Fragment>
          );
        })
      ) : (
        <>
          {section(
            "Academic record",
            <div className="pad">
              <div className="fields">
                {num("Prior credits", "credits", credits)}
                {num("Prior CGPA", "points", cg, scale, 0.01)}
                {tab === "Target" &&
                  num("Target CGPA", "target", target, scale, 0.01)}
              </div>
              <div className="stats">
                {stat("Projected SGPA", calc.sgpa.toFixed(2))}
                {stat(
                  "Projected CGPA",
                  calc.removed > credits || calc.cgpa < 0 || calc.cgpa > scale
                    ? "Invalid inputs"
                    : calc.cgpa.toFixed(2),
                )}
                {tab === "Target" &&
                  stat(
                    "Required SGPA",
                    !terms.length
                      ? "Add subjects"
                      : calc.removed > credits
                        ? "Check credits"
                        : calc.required > scale + 1e-9
                          ? "Out of reach"
                          : Math.max(
                              0,
                              Math.ceil(calc.required * 100 - 1e-8) / 100,
                            ).toFixed(2),
                  )}
              </div>
            </div>,
            btn("Reset", () => setScenario({}), <RotateCcw />, "link"),
          )}
          {terms.map((s) => {
            const set = (patch: any) =>
              p({ [s.id]: { ...scenario[s.id], ...patch } });
            return (
              <React.Fragment key={s.id}>
                {section(
                  s.title,
                  <div className="pad fields">
                    {num("Credits", "credits", s.credits, 100, 1, (v) =>
                      set({ credits: v }),
                    )}
                    {num(
                      "Grade points / " + scale,
                      "grade",
                      s.grade,
                      scale,
                      0.1,
                      (v) => set({ grade: v }),
                    )}
                    <label className="inline">
                      <input
                        type="checkbox"
                        checked={!!s.replace}
                        onChange={() => set({ replace: !s.replace, old: 0 })}
                      />
                      Replace prior attempt
                    </label>
                    {s.replace &&
                      num("Previous points", "old", s.old, scale, 0.1, (v) =>
                        set({ old: v }),
                      )}
                  </div>,
                )}
              </React.Fragment>
            );
          })}
          <p>
            Assumes credit-weighted grades. Blank grades count as zero. Select
            replacement only for credits already in your previous CGPA. Results
            are estimates.
          </p>
        </>
      )}
      {!scoped.length &&
        empty(
          "Add a subject to simulate its results.",
          onAddSubject,
          "Add subject",
        )}
    </>
  );
}
