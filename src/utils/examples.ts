import type { Data, Item } from "./model";

// Keep the chain of subjects and classes referenced by a student's own work.
export function retireExamples(rows: Item[]) {
  const byId = new Map(rows.map((row) => [row.id, row]));
  const kept = new Set<string>();
  const queue = rows.filter((row) => !row.sample);
  while (queue.length) {
    const current = queue.pop()!;
    for (const key of [current.sub, current.classId]) {
      const linked = byId.get(key);
      if (linked?.sample && !kept.has(key)) {
        kept.add(key);
        queue.push(linked);
      }
    }
  }
  return rows
    .filter((row) => row.sample)
    .map((row) =>
      kept.has(row.id)
        ? { ...row, sample: false }
        : { id: row.id, kind: row.kind, deleted: true },
    );
}

// Version 1.2 seeded these IDs with sequential stamps. User edits have newer
// stamps, even when an older action left the sample flag on a completed task.
const seedOrder = [
  "preferences",
  "main",
  "s0",
  "c0",
  "s1",
  "c1",
  "s2",
  "c2",
  "s3",
  "t0",
  "t1",
  "t2",
  "t3",
  "e0",
  "e1",
  "e2",
  "g1",
  "r1",
];
const seedStamps = new Map(seedOrder.map((id, index) => [id, index + 1]));

export function withoutLegacyExamples(data: Data): Data {
  const active = Object.values(data).filter(
    (row) => !row.deleted && !row.archive,
  );
  if (
    !data.main?.exampleGrades &&
    !active.some((row) => row.sample && seedStamps.has(row.id))
  )
    return data;

  // Work on a copy. Browsing alone must never overwrite or delete stored data.
  const next = { ...data };
  const rows = active.map((row) => {
    if (
      !row.sample ||
      (row.stamp === seedStamps.get(row.id) && row.w === "main" && !row.fileId)
    )
      return row;
    return (next[row.id] = { ...row, sample: false });
  });
  for (const row of retireExamples(rows)) {
    if (row.deleted) delete next[row.id];
    else if (row.kind === "Subject") {
      // A real note may reference a sample subject. Keep its identity but
      // don't include the original invented grade or attendance in totals.
      next[row.id] = {
        ...row,
        yes: 0,
        total: 0,
        grade: "",
        term: "",
        room: "",
      };
    } else next[row.id] = row;
  }
  const main = { ...data.main };
  if (main.exampleGrades) {
    if (main.credits === 90 && main.points === 7.1) {
      main.credits = 0;
      main.points = 0;
    }
    delete main.exampleGrades;
  }
  if (
    main.title === "Liberal Arts" &&
    main.org === "Westbridge" &&
    main.term === "Semester VI" &&
    main.stamp === 2
  ) {
    main.title = "My workspace";
    main.org = "";
    main.term = "";
  }
  next.main = main;
  if (data.preferences?.name === "Ari" && data.preferences.stamp === 1) {
    next.preferences = { ...data.preferences, name: "" };
  }
  return next;
}
