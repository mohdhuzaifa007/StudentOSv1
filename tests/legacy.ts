// Reproduce the original web release for migration and semester tests only.
import {
  base,
  colors,
  day,
  initial,
  type Item,
  type Data,
} from "../src/utils/model.ts";

export function demo(): Data {
  const now = new Date(),
    at = (n = 0) => day(now, n),
    w = "main";
  const rows: Item[] = [
    { ...initial, name: "Ari" },
    {
      ...base(w, "Liberal Arts", "Westbridge", "Semester VI"),
      points: 7.1,
      credits: 90,
      exampleGrades: true,
    },
  ];
  const subjects = [
    "Analytic Philosophy",
    "Positive Psychology",
    "Existentialism",
    "Social History",
  ];
  subjects.forEach((title, i) => {
    rows.push({
      id: "s" + i,
      kind: "Subject",
      w,
      title,
      color: colors[i],
      room: ["Room 204", "Psychology Lab", "Room 108", "Room 202"][i],
      credits: 4,
      yes: [34, 28, 18, 31][i],
      total: [40, 36, 25, 34][i],
      grade: [8, 7, 7, 9][i],
      term: "Semester VI",
    });
    if (i < 3)
      rows.push({
        id: "c" + i,
        kind: "Class",
        w,
        sub: "s" + i,
        date: at(),
        repeat: "Weekly",
        weekdays: [
          now.getDay(),
          (now.getDay() + 2) % 7,
          (now.getDay() + 5) % 7,
        ],
        time: ["08:55", "10:45", "14:00"][i],
        end: ["09:45", "11:35", "14:50"][i],
        until: at(75),
      });
  });
  [
    "Finish Wittgenstein assignment",
    "Revise PERMA model",
    "Read Sartre on freedom",
    "Submit seminar outline",
  ].forEach((title, i) =>
    rows.push({
      id: "t" + i,
      kind: "Task",
      w,
      sub: "s" + i,
      title,
      date: at(),
      priority: ["High", "Medium", "Low", "Medium"][i],
      time: ["17:00", "19:30", "21:00", "12:00"][i],
      done: i === 3,
      items: [],
      type: i === 0 ? "Assignment" : "Task",
    }),
  );
  ["Philosophy midterm", "Psychology practical", "History sessional"].forEach(
    (title, i) =>
      rows.push({
        id: "e" + i,
        kind: "Exam",
        w,
        sub: "s" + [0, 1, 3][i],
        title,
        date: at([4, 8, 12][i]),
        time: "09:30",
        end: "11:30",
        room: "Hall " + (i + 1),
      }),
  );
  rows.push(
    {
      id: "g1",
      kind: "Goal",
      w,
      title: "Finish the reading list",
      date: at(21),
      items: [
        { text: "Moore", done: true },
        { text: "Russell" },
        { text: "Wittgenstein" },
      ],
    },
    {
      id: "r1",
      kind: "Material",
      w,
      sub: "s0",
      title: "Picture theory",
      body: "A proposition pictures a possible state of affairs.",
      type: "Note",
      date: at(),
    },
  );
  return Object.fromEntries(
    rows.map((x, i) => [x.id, { ...x, sample: i > 1, stamp: i + 1 }]),
  );
}
