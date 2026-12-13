import { test } from "node:test";
import assert from "node:assert/strict";
import { checkBump, checkMatch } from "../scripts/check-version.mjs";

test("test_version_not_bumped_fails", () => {
  const errors = checkBump({ changedFiles: ["skills/ts-tdd/SKILL.md", "README.md"], baseVersion: "0.1.0", headVersion: "0.1.0" });
  assert.equal(errors.length, 1);
  assert.match(errors[0], /version is still 0\.1\.0/);
});

test("bumped version passes", () => {
  assert.deepEqual(checkBump({ changedFiles: ["skills/ts-tdd/SKILL.md"], baseVersion: "0.1.0", headVersion: "0.1.1" }), []);
});

test("non-skill changes need no bump", () => {
  assert.deepEqual(checkBump({ changedFiles: ["README.md", "scripts/lib.mjs"], baseVersion: "0.1.0", headVersion: "0.1.0" }), []);
});

test("windows paths are recognised", () => {
  assert.equal(checkBump({ changedFiles: ["skills\\ts-x\\SKILL.md"], baseVersion: "1.0.0", headVersion: "1.0.0" }).length, 1);
});

test("versions must match across plugin, package, marketplace and changelog", () => {
  const ok = { pluginVersion: "0.2.0", packageVersion: "0.2.0", marketplaceVersion: "0.2.0", changelog: "# Changelog\n\n## [0.2.0] - Unreleased\n" };
  assert.deepEqual(checkMatch(ok), []);
  const errors = checkMatch({ ...ok, packageVersion: "0.1.0", marketplaceVersion: "0.1.9", changelog: "## 0.1.0\n" });
  assert.equal(errors.length, 3);
});
