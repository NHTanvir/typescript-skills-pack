import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

export const REQUIRED_SECTIONS = ["When to use", "Read first", "Steps", "Gates", "Stop when"];
export const MAX_DESCRIPTION = 1024;
export const MAX_BODY_TOKENS = 1200;

export function normalize(text) {
  return text.replace(/\r\n/g, "\n");
}

export function parseFrontmatter(raw) {
  const text = normalize(raw);
  const match = /^---\n([\s\S]*?)\n---\n?/.exec(text);
  if (!match) return { data: null, body: text };
  const data = {};
  for (const line of match[1].split("\n")) {
    const kv = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (!kv) continue;
    let value = kv[2].trim();
    if (/^(["']).*\1$/.test(value)) value = value.slice(1, -1);
    data[kv[1]] = value;
  }
  return { data, body: text.slice(match[0].length) };
}

export function estimateTokens(text) {
  return Math.ceil(normalize(text).trim().length / 4);
}

export function listSkillDirs(skillsRoot) {
  return readdirSync(skillsRoot)
    .filter((name) => statSync(join(skillsRoot, name)).isDirectory())
    .sort();
}

export function readSkill(skillsRoot, name) {
  const raw = readFileSync(join(skillsRoot, name, "SKILL.md"), "utf8");
  return { name, ...parseFrontmatter(raw) };
}
