# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.1.0] - Unreleased

### Added

- Ten TypeScript skills: `ts-recon`, `ts-spec`, `ts-strict-types`, `ts-tdd`, `ts-boundaries`, `ts-errors`, `ts-refactor`, `ts-debug`, `ts-review` and `ts-package`.
- `ts-recon/detect.mjs`: zero-dependency detector for package manager, test runner, linter, module system, schema library and strict flags. Writes `docs/agents/ts-project.md`.
- Spec and project-facts templates.
- Skill validator (name, description length, token budget, required sections, links, `ts-` prefix).
- Version check that fails when skills change without a plugin version bump, or when versions disagree.
- Bundler that builds `dist/AGENTS.md` for agents that read `AGENTS.md`.
- Fixture TypeScript projects compiled in CI; FAQ error messages are checked against real `tsc` output.
- Claude Code plugin and marketplace manifests.
