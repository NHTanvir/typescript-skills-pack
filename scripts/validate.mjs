import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  MAX_BODY_TOKENS,
  MAX_DESCRIPTION,
  REQUIRED_SECTIONS,
  estimateTokens,
  listSkillDirs,
  readSkill,
} from "./lib.mjs";

export function validateSkill(skillsRoot, folder) {
  const errors = [];
  const where = `skills/${folder}`;
  if (!existsSync(join(skillsRoot, folder, "SKILL.md"))) {
    return [`${where}: missing SKILL.md`];
  }
  const { data, body } = readSkill(skillsRoot, folder);
  if (!data) return [`${where}: missing YAML frontmatter`];
  if (data.name !== folder) errors.push(`${where}: name "${data.name ?? ""}" must equal folder name`);
  if (!folder.startsWith("ts-")) errors.push(`${where}: skill names must start with "ts-"`);
  if (!/^[a-z0-9-]+$/.test(folder)) errors.push(`${where}: use lowercase letters, digits and hyphens only`);
  if (!data.description) errors.push(`${where}: description is required`);
  else if (data.description.length > MAX_DESCRIPTION) {
    errors.push(`${where}: description is ${data.description.length} chars (max ${MAX_DESCRIPTION})`);
  }
  const tokens = estimateTokens(body);
  if (tokens > MAX_BODY_TOKENS) errors.push(`${where}: body is ~${tokens} tokens (max ${MAX_BODY_TOKENS})`);
  for (const section of REQUIRED_SECTIONS) {
    if (!new RegExp(`^## ${section}\\s*$`, "m").test(body)) errors.push(`${where}: missing "## ${section}" section`);
  }
  for (const [, target] of body.matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    const file = target.split("#")[0];
    if (!existsSync(resolve(skillsRoot, folder, file))) errors.push(`${where}: broken link "${target}"`);
  }
  return errors;
}

export function validatePack(skillsRoot) {
  const folders = listSkillDirs(skillsRoot);
  if (folders.length === 0) return ["no skills found"];
  return folders.flatMap((folder) => validateSkill(skillsRoot, folder));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), "..", "skills"));
  const errors = validatePack(root);
  if (errors.length) {
    for (const e of errors) console.error(`error: ${e}`);
    process.exit(1);
  }
  console.log(`ok: ${listSkillDirs(root).length} skills valid`);
}
