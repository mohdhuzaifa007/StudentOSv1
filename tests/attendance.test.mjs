import { test } from "node:test";
import assert from "node:assert/strict";
import { attendanceSlots, attendanceKey, attendanceLabel, markKey } from "../src/utils/model.ts";
import { stats } from "../src/utils/semesters.ts";

const subject = { id: "s1", kind: "Subject", w: "main", yes: 3, total: 4 };
const date = "2026-12-26";
const quick = attendanceSlots(subject, [])[0];
const morning = { id: "c1", sub: "s1", kind: "Class" };
const afternoon = { id: "c2", sub: "s1", kind: "Class" };
const schedule = () => [morning, afternoon];

test("unscheduled marks are unique per date and subject and use the same workspace", () => {
  assert.equal(quick.w, subject.w);
  assert.equal(quick.sub, subject.id);
  const other = attendanceSlots({ ...subject, id: "s2" }, schedule())[0];
  const key = attendanceKey(quick, date, {}, schedule);
  assert.notEqual(key, attendanceKey(other, date, {}, schedule));
  assert.notEqual(key, attendanceKey(quick, "2026-12-25", {}, schedule));
  assert.equal(key, attendanceKey(attendanceSlots(subject, [])[0], date, {}, schedule));
});

test("a later timetable reuses a quick mark once and keeps both sessions distinct", () => {
  assert.deepEqual(attendanceSlots(subject, schedule()), schedule());
  const id = markKey(quick.id, date);
  const data = { [id]: { id, kind: "Mark", state: "Present" } };
  assert.equal(attendanceKey(morning, date, data, schedule), id);
  const second = markKey(afternoon.id, date);
  assert.equal(attendanceKey(afternoon, date, data, schedule), second);
  data[id].deleted = true;
  assert.equal(attendanceKey(morning, date, data, schedule), markKey("c1", date));
});

test("semester totals retain manual counts and exclude holidays", () => {
  for (const [state, label, yes, total] of [
    ["Present", "Attended", 4, 5],
    ["Absent", "Absent", 3, 5],
    ["Cancelled", "Holiday", 3, 4],
  ]) {
    const mark = { kind: "Mark", sub: quick.sub, state, date };
    const result = stats([subject, mark]).subjects[0];
    assert.equal(attendanceLabel(state), label);
    assert.deepEqual([result.yes, result.total], [yes, total]);
  }
});
