import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export function checkBump({ changedFiles, baseVersion, headVersion }) {
  const skillChanges = changedFiles.filter((f) => f.replace(/\\/g, "/").startsWith("skills/"));
  if (skillChanges.length && baseVersion === headVersion) {
    return [`skills changed (${skillChanges.length} files) but .claude-plugin/plugin.json version is still ${headVersion}`];
  }
  return [];
}

export function checkMatch({ pluginVersion, packageVersion, marketplaceVersion, changelog }) {
  const errors = [];
  if (packageVersion !== pluginVersion) errors.push(`package.json version ${packageVersion} != plugin.json ${pluginVersion}`);
  if (marketplaceVersion !== undefined && marketplaceVersion !== pluginVersion) {
    errors.push(`marketplace.json version ${marketplaceVersion} != plugin.json ${pluginVersion}`);
  }
  const escaped = pluginVersion.replace(/\./g, "\\.");
  if (!new RegExp(`^## \\[?${escaped}\\]?`, "m").test(changelog ?? "")) {
    errors.push(`CHANGELOG.md has no "## ${pluginVersion}" heading`);
  }
  return errors;
}

function git(root, args) {
  return execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const read = (p) => JSON.parse(readFileSync(join(root, p), "utf8"));
  const plugin = read(".claude-plugin/plugin.json");
  const market = existsSync(join(root, ".claude-plugin/marketplace.json")) ? read(".claude-plugin/marketplace.json") : null;
  const changelogPath = join(root, "CHANGELOG.md");
  const errors = checkMatch({
    pluginVersion: plugin.version,
    packageVersion: read("package.json").version,
    marketplaceVersion: market?.plugins?.find((p) => p.name === plugin.name)?.version,
    changelog: existsSync(changelogPath) ? readFileSync(changelogPath, "utf8") : "",
  });
  const base = process.argv[2] ?? process.env.BASE_REF;
  if (base) {
    let baseVersion;
    try {
      baseVersion = JSON.parse(git(root, ["show", `${base}:.claude-plugin/plugin.json`])).version;
    } catch {
      baseVersion = null;
    }
    if (baseVersion) {
      const changedFiles = git(root, ["diff", "--name-only", `${base}...HEAD`]).split("\n").filter(Boolean);
      errors.push(...checkBump({ changedFiles, baseVersion, headVersion: plugin.version }));
    } else {
      console.log(`note: no plugin.json at ${base}; skipping bump check`);
    }
  } else {
    console.log("note: no base ref given; skipping bump check");
  }
  if (errors.length) {
    for (const e of errors) console.error(`error: ${e}`);
    process.exit(1);
  }
  console.log(`ok: version ${plugin.version} is consistent`);
}
