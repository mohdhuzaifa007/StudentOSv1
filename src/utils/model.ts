export type Item = { id: string; kind: string; [key: string]: any };
export type Data = Record<string, Item>;
export const uid = () => crypto.randomUUID();
export function day(d = new Date(), offset = 0) {
  let t = new Date(d);
  t.setDate(t.getDate() + offset);
  return [
    t.getFullYear(),
    String(t.getMonth() + 1).padStart(2, "0"),
    String(t.getDate()).padStart(2, "0"),
  ].join("-");
}
export const dateOf = (s: string) => new Date(s + "T12:00:00");
export function nice(s: string, long = false) {
  return s
    ? dateOf(s).toLocaleDateString("en-US", {
        month: long ? "long" : "short",
        day: "numeric",
        ...(long ? { weekday: "long", year: "numeric" } : {}),
      })
    : "No date";
}
export function clock(s: string) {
  if (!s) return "";
  let [h, m] = s.split(":");
  return (+h % 12 || 12) + ":" + m + (+h < 12 ? " AM" : " PM");
}
export const days = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
export const colors = [
  "#7397ff",
  "#b298ff",
  "#47c7ae",
  "#f6ab69",
  "#ed83a8",
  "#62c8f4",
];
export const diff = (s: string, d: string) =>
  Math.round((+dateOf(s) - +dateOf(d)) / 86400000);
export function attendance(yes: number, total: number, target: number) {
  const pct = total ? (100 * yes) / total : 0;
  const need = Math.max(
    0,
    Math.ceil((target * total - 100 * yes) / (100 - target)),
  );
  const safe = Math.max(0, Math.floor((100 * yes) / target - total));
  return {
    pct,
    need,
    safe,
    advice: !total
      ? "No classes yet"
      : need
        ? "Attend next " + need
        : safe
          ? "Can miss " + safe
          : "At the limit",
  };
}
export function forecast(
  points: number,
  credits: number,
  terms: Item[],
  target: number,
) {
  let add = 0,
    load = 0,
    removed = 0,
    old = 0;
  for (const x of terms) {
    const n = +x.credits;
    add += n * +x.grade;
    load += n;
    if (x.replace) {
      removed += n;
      old += n * +x.old;
    }
  }
  return {
    sgpa: load ? add / load : 0,
    cgpa: (points - old + add) / (credits - removed + load || 1),
    required: load
      ? (target * (credits - removed + load) - points + old) / load
      : 0,
    removed,
  };
}
export function occurs(c: Item, d: string) {
  return c.repeat === "Weekly"
    ? (!c.date || d >= c.date) &&
        (!c.until || d <= c.until) &&
        c.weekdays.includes(dateOf(d).getDay())
    : c.date === d;
}
export function conflicts(a: Item, b: Item) {
  if (
    !a.time ||
    !b.time ||
    a.time >= (b.end || b.time + "!") ||
    b.time >= (a.end || a.time + "!")
  )
    return false;
  if (a.repeat !== "Weekly") return occurs(b, a.date);
  if (b.repeat !== "Weekly") return occurs(a, b.date);
  const start = dateOf(a.date > b.date ? a.date : b.date);
  return days.some(
    (_, i) => occurs(a, day(start, i)) && occurs(b, day(start, i)),
  );
}
export const widgets = [
  "Schedule",
  "Tasks",
  "Attendance",
  "Upcoming exams",
  "Goals",
  "Calendar",
  "Recent materials",
  "Quick actions",
  "Upcoming classes",
  "Performance",
  "Quick notes",
  "Focus",
];
export const defaultLayout = () =>
  widgets.map((name, i) => ({
    name,
    size: [7, 5, 7, 5, 7, 5][i] || 6,
    show: i < 4,
    count: 5,
  }));
export const features = [
  "Subjects",
  "Timetable",
  "Attendance",
  "Library",
  "Exams",
  "Simulator",
  "Brain Dump",
  "Focus",
];
export const initial = {
  id: "preferences",
  kind: "config",
  name: "",
  multiple: false,
  combined: false,
  accent: "#547bfa",
  theme: "Dark",
  lead: 15,
  taskLead: 30,
  examLead: 1440,
  goalLead: 1440,
  quietFrom: "23:00",
  quietTo: "07:00",
  quiet: false,
};
export const base = (id: string, title: string, org = "", term = ""): Item => ({
  id,
  kind: "Workspace",
  title,
  org,
  term,
  disabled: ["Brain Dump", "Focus"],
  color: colors[0],
  target: 75,
  scale: 10,
  points: 0,
  credits: 0,
});
// Keep a shell in memory so the first action can be anything, including a task.
// Persist it only when the visitor saves something.
export function emptyWorkspace(): Data {
  return {
    preferences: { ...initial, stamp: 1 },
    main: { ...base("main", "My workspace"), stamp: 2 },
  };
}

export function merge(local: Data, remote: Item[]) {
  const next = { ...local };
  for (const r of remote)
    if (!next[r.id] || next[r.id].stamp < r.stamp) next[r.id] = r;
  return next;
}

export const attendanceLabel = (state: string) =>
  state === "Present" ? "Attended" : state === "Cancelled" ? "Holiday" : state;

export function attendanceSlots(subject: Item, scheduled: Item[]): Item[] {
  const sessions = scheduled.filter((c) => c.sub === subject.id);
  if (sessions.length) return sessions;
  return [{
    id: "quick_" + subject.id,
    kind: "Quick",
    sub: subject.id,
    w: subject.w,
    sample: subject.sample,
  }];
}

export const markKey = (id: string, date: string) => "log_" + id + "_" + date;

export function attendanceKey(
  row: Item,
  date: string,
  data: Data,
  schedule: (date: string) => Item[],
) {
  const key = markKey(row.id, date);
  if (row.kind !== "Class" || (data[key] && !data[key].deleted)) return key;
  // A mark entered before the timetable was set up belongs to its first session.
  const quick = markKey("quick_" + row.sub, date);
  if (
    data[quick] && !data[quick].deleted &&
    schedule(date).find((c) => c.sub === row.sub)?.id === row.id
  ) return quick;
  return key;
}
