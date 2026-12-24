import { day, occurs, type Item } from "../utils/model";
import { saveFile } from "./store";
export function exportCalendar(
  all: Item[],
  now: Date,
  prefs: Item,
  logState: (r: Item, d: string) => string,
  title: (r: Item) => string,
  tell: (s: string) => void,
) {
  const line = (s: string) =>
    s.replace(/[\\,;]/g, (a) => "\\" + a).replace(/\r?\n/g, "\\n");
  const utc = (n: number) =>
    new Date(n).toISOString().replace(/[-:]|\.\d+/g, "");
  const events: string[] = [];
  for (const r of all.filter(
    (x) =>
      ["Task", "Class", "Exam", "Goal"].includes(x.kind) &&
      x.date &&
      !x.done &&
      !x.sample,
  )) {
    const dates =
      r.repeat === "Weekly" && r.kind === "Class"
        ? Array.from({ length: 180 }, (_, i) => day(now, i)).filter((d) =>
            occurs(r, d),
          )
        : [r.date];
    for (const d of dates) {
      const start = +new Date(d + "T" + (r.time || "18:00")),
        lead = +(
          r.lead ||
          (r.kind === "Class"
            ? prefs.lead
            : prefs[r.kind.toLowerCase() + "Lead"])
        );
      if (start < +now || logState(r, d) === "Cancelled") continue;
      events.push(
        "BEGIN:VEVENT",
        "UID:" + r.id + d + "@studentos",
        "DTSTAMP:" + utc(+now),
        "DTSTART:" + utc(start),
        "DTEND:" + utc(r.end ? +new Date(d + "T" + r.end) : start + 1800000),
        "SUMMARY:" + line(title(r)),
      );
      if (lead >= 0)
        events.push(
          "BEGIN:VALARM",
          "ACTION:DISPLAY",
          "DESCRIPTION:" + line(title(r)),
          "TRIGGER:-PT" + lead + "M",
          "END:VALARM",
        );
      events.push("END:VEVENT");
    }
  }
  if (!events.length) return tell("Add an upcoming event first");
  saveFile(
    new Blob(
      [
        [
          "BEGIN:VCALENDAR",
          "VERSION:2.0",
          "PRODID:-//StudentOS//EN",
          ...events,
          "END:VCALENDAR",
          "",
        ].join("\r\n"),
      ],
      { type: "text/calendar" },
    ),
    "StudentOS.ics",
  );
}
