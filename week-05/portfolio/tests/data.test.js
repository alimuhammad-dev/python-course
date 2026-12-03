import { test } from "node:test";
import assert from "node:assert/strict";
import { projects, skills, modules } from "../src/data.js";
test("projects have unique titles and valid categories", () => {
  assert.equal(new Set(projects.map((p) => p.title)).size, projects.length);
  for (const p of projects) {
    assert.ok(
      ["Frontend", "Backend", "Full-Stack", "AI & Automation"].includes(
        p.category,
      ),
    );
    assert.ok(p.features.length && p.stack.length && p.description);
  }
});
test("skills and modules have content", () => {
  assert.ok(skills.every((s) => s[2].length));
  assert.ok(modules.some((m) => m[2] === "In progress"));
});
