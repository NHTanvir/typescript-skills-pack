import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { validatePack } from "../scripts/validate.mjs";
import { parseFrontmatter, estimateTokens } from "../scripts/lib.mjs";

const skillsRoot = fileURLToPath(new URL("../skills/", import.meta.url));
const sections = "## When to use\n\nx\n\n## Read first\n\nx\n\n## Steps\n\nx\n\n## Gates\n\nx\n\n## Stop when\n\nx\n";

function pack(skills) {
  const root = mkdtempSync(join(tmpdir(), "tsp-"));
  for (const [folder, content] of Object.entries(skills)) {
    mkdirSync(join(root, folder));
    writeFileSync(join(root, folder, "SKILL.md"), content);
  }
  return root;
}

const skill = (name, body = sections, description = "Does one thing.") =>
  `---\nname: ${name}\ndescription: ${description}\n---\n\n# ${name}\n\n${body}`;

test("test_real_pack_passes", () => {
  assert.deepEqual(validatePack(skillsRoot), []);
});

test("test_missing_ts_prefix_fails", () => {
  const root = pack({ recon: skill("recon") });
  try {
    assert.ok(validatePack(root).some((e) => e.includes('start with "ts-"')));
  } finally {
    rmSync(root, { recursive: true });
  }
});

test("test_token_budget_exceeded_fails", () => {
  const root = pack({ "ts-big": skill("ts-big", sections + "word ".repeat(1200)) });
  try {
    assert.ok(validatePack(root).some((e) => e.includes("tokens (max 1200)")));
  } finally {
    rmSync(root, { recursive: true });
  }
});

test("name must match folder, description length and sections are enforced", () => {
  const root = pack({
    "ts-a": skill("ts-b"),
    "ts-c": skill("ts-c", "## Steps\n\nx\n"),
    "ts-d": skill("ts-d", sections, "x".repeat(1025)),
  });
  try {
    const errors = validatePack(root).join("\n");
    assert.match(errors, /ts-a: name "ts-b" must equal folder name/);
    assert.match(errors, /ts-c: missing "## Gates" section/);
    assert.match(errors, /ts-d: description is 1025 chars/);
  } finally {
    rmSync(root, { recursive: true });
  }
});

test("broken relative links fail", () => {
  const root = pack({ "ts-l": skill("ts-l", `${sections}\nSee [x](missing.md) and [y](https://example.com).\n`) });
  try {
    const errors = validatePack(root);
    assert.equal(errors.length, 1);
    assert.match(errors[0], /broken link "missing\.md"/);
  } finally {
    rmSync(root, { recursive: true });
  }
});

test("frontmatter parser handles CRLF and quotes", () => {
  const { data, body } = parseFrontmatter('---\r\nname: "ts-x"\r\ndescription: hi\r\n---\r\nbody');
  assert.deepEqual(data, { name: "ts-x", description: "hi" });
  assert.equal(body, "body");
  assert.equal(estimateTokens("abcdefgh"), 2);
});
