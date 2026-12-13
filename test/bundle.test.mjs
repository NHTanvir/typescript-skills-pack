import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { buildBundle } from "../scripts/bundle.mjs";
import { listSkillDirs } from "../scripts/lib.mjs";

const skillsRoot = fileURLToPath(new URL("../skills/", import.meta.url));

test("test_bundle_is_deterministic", () => {
  assert.equal(buildBundle(skillsRoot), buildBundle(skillsRoot));
});

test("bundle has one section per skill and no H1 per skill", () => {
  const out = buildBundle(skillsRoot);
  for (const name of listSkillDirs(skillsRoot)) assert.match(out, new RegExp(`^## ${name}$`, "m"));
  assert.equal(out.match(/^# /gm).length, 1);
  assert.match(out, /^### Gates$/m);
});
