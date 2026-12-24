import type { Item } from "./model";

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
