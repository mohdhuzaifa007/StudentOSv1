import { test } from "node:test";
import assert from "node:assert/strict";
import { demo } from "./legacy.ts";
import { retireExamples } from "../src/utils/examples.ts";

test("starting fresh removes only fictional rows", () => {
  const data = Object.values(demo());
  const changes = retireExamples(data);
  assert.equal(changes.length, data.length - 2);
  assert.ok(changes.every((row) => row.deleted));
  assert.ok(!changes.some((row) => ["preferences", "main"].includes(row.id)));
});

test("clearing examples keeps subjects and classes referenced by personal records", () => {
  const data = demo();
  const own = { id: "mine", kind: "Mark", classId: "c0" };
  const changes = retireExamples([...Object.values(data), own]);
  assert.deepEqual(
    changes
      .filter((row) => !row.deleted)
      .map((row) => row.id)
      .sort(),
    ["c0", "s0"],
  );
  assert.equal(data.s0.sample, true);
  assert.ok(!changes.find((row) => row.id === own.id));
});

import { emptyWorkspace } from "../src/utils/model.ts";
import { withoutLegacyExamples } from "../src/utils/examples.ts";

test("new browsers have no seeded academic records or identity", () => {
  const fresh = emptyWorkspace();
  assert.deepEqual(Object.keys(fresh).sort(), ["main", "preferences"]);
  assert.equal(fresh.preferences.name, "");
  assert.equal(fresh.main.org, "");
  assert.equal(fresh.main.term, "");
  assert.equal(fresh.main.credits, 0);
  assert.equal(fresh.main.points, 0);
  assert.equal(withoutLegacyExamples(fresh), fresh);
});

test("an untouched old installation opens blank without altering its stored copy", () => {
  const old = demo();
  const original = structuredClone(old);
  const clean = withoutLegacyExamples(old);
  assert.deepEqual(Object.keys(clean).sort(), ["main", "preferences"]);
  assert.equal(clean.main.title, "My workspace");
  assert.equal(clean.main.credits, 0);
  assert.equal(clean.preferences.name, "");
  assert.deepEqual(old, original);
  assert.equal(withoutLegacyExamples(clean), clean);
});

test("legacy profiles, edits, linked notes, attendance and archives survive cleanup", () => {
  const old = demo();
  old.preferences = { ...old.preferences, name: "Sam", stamp: 73 };
  old.main = {
    ...old.main,
    title: "Custom degree",
    credits: 32,
    points: 8,
    stamp: 99,
    exampleGrades: false,
  };
  old.t1 = { ...old.t1, done: true, stamp: 100 };
  old.own = { kind: "Material", id: "own", fileId: "real-file", sub: "s0" };
  old.mark = {
    kind: "Mark",
    id: "mark",
    sub: "s2",
    classId: "c2",
    sample: true,
    stamp: 111,
    state: "Present",
  };
  old.e1.archive = "past";
  const clean = withoutLegacyExamples(old);
  assert.equal(clean.preferences.name, "Sam");
  assert.equal(clean.main.credits, 32);
  assert.equal(clean.t1.done, true);
  assert.equal(clean.t1.sample, false);
  assert.equal(clean.mark.state, "Present");
  assert.equal(clean.c2.sub, "s2");
  assert.equal(clean.s0.yes, 0);
  assert.equal(clean.s0.grade, "");
  assert.equal(clean.own.fileId, "real-file");
  assert.equal(clean.e1.archive, "past");
  assert.equal(clean.e2, undefined);
  assert.deepEqual(withoutLegacyExamples(clean), clean);
});
