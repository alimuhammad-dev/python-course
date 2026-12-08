import { test } from "node:test";
import assert from "node:assert/strict";
import { profile, projects, projectCategories, skills, modules } from "../src/data.js";
test("projects have unique titles and valid categories", () => {
  assert.equal(new Set(projects.map((p) => p.title)).size, projects.length);
  for (const p of projects) {
    assert.ok(projectCategories.includes(p.category), p.title);
    assert.ok(p.features.length && p.stack.length && p.description);
  }
});
test("skills and modules have content", () => {
  assert.ok(skills.every((skill) => skill.items.length));
  assert.ok(modules.some((module) => module.status === "In progress"));
});

test("project and profile links use HTTPS without embedded credentials", () => {
  const urls = [
    profile.github,
    profile.linkedin,
    ...projects.flatMap(project => project.url ? [project.url] : []),
  ];
  for (const value of urls) {
    const url = new URL(value);
    assert.equal(url.protocol, "https:", value);
    assert.equal(url.username, "");
    assert.equal(url.password, "");
  }
});
