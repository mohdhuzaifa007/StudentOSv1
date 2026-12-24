import { test } from "node:test";
import assert from "node:assert/strict";
import {
  attendance,
  forecast,
  conflicts,
  occurs,
  merge,
  day,
  dateOf,
  diff,
} from "../src/utils/model.ts";
test("attendance min/max", () => {
  assert.equal(attendance(30, 40, 75).safe, 0);
  assert.equal(attendance(34, 40, 75).safe, 5);
  assert.equal(attendance(28, 40, 75).need, 8);
  for (let n = 1; n <= 200; n++)
    for (let yes = 0; yes <= n; yes++)
      for (let target of [50, 65, 75, 80, 90, 99]) {
        const { need, safe } = attendance(yes, n, target);
        if (need) {
          assert((yes + need) * 100 >= (n + need) * target);
          assert((yes + need - 1) * 100 < (n + need - 1) * target);
        } else {
          assert(yes * 100 >= (n + safe) * target);
          assert(yes * 100 < (n + safe + 1) * target);
        }
      }
});
test("credit weighting, replacement attempts and target projection", () => {
  const courses = [
    { credits: 4, grade: 8, replace: true, old: 2 },
    { credits: 2, grade: 9 },
  ];
  const f = forecast(60, 10, courses, 8);
  assert.equal(f.sgpa, 50 / 6);
  assert.equal(f.cgpa, 102 / 12);
  assert.equal(f.required, 44 / 6);
  assert.deepEqual(courses[0], { credits: 4, grade: 8, replace: true, old: 2 });
});
test("weekly timetable boundaries and exam overlap", () => {
  const c = {
    date: "2026-12-23",
    repeat: "Weekly",
    until: "2027-02-01",
    weekdays: [3],
    time: "09:00",
    end: "10:00",
  };
  assert(occurs(c, "2026-12-30"));
  assert(!occurs(c, "2026-12-16"));
  assert(!occurs(c, "2027-03-03"));
  assert(conflicts(c, { date: "2026-12-30", time: "08:30", end: "09:01" }));
  assert(!conflicts(c, { date: "2026-12-30", time: "08:30", end: "09:00" }));
  assert.equal(day(dateOf("2026-12-31"), 1), "2027-01-01");
  assert.equal(diff("2027-01-01", "2026-12-31"), 1);
});
test("offline reconciliation preserves unrelated edits and tombstones", () => {
  const a = { id: "a", stamp: 5 },
    b = { id: "b", stamp: 6 },
    c = { id: "c", stamp: 3, deleted: true };
  assert.deepEqual(
    merge({ a, c }, [{ id: "a", stamp: 4 }, b, { id: "c", stamp: 1 }]),
    { a, b, c },
  );
});
