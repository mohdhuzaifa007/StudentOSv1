import { test } from "node:test";
import assert from "node:assert/strict";
import { demo } from "../src/utils/model.ts";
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
