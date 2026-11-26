# Vendored anti-slop Oxlint plugin

Source: [dmmulroy/anti-slop](https://github.com/dmmulroy/anti-slop), copied from the locally installed `install-anti-slop` skill bundle (`~/.claude/skills/install-anti-slop/assets/anti-slop`) on 2026-11-26.

Upstream commit: **unknown**. The skill bundle is not a Git checkout and carries no revision identifier, so the exact upstream commit for these files cannot be established. A future update has no recoverable base and must use the no-base (two-way) comparison.

## Installed paths

- `tools/oxlint/anti-slop/index.ts`: generic plugin, registered in `oxlint.config.mts` as `anti-slop`.
- `tools/oxlint/anti-slop/effect/index.ts`: opt-in Effect plugin. It was copied with the bundle but is **not registered**, because the project has no direct `effect` dependency.
- `tools/oxlint/anti-slop/vendor/eslint-stylistic/`: vendored Stylistic padding rule, with its own `LICENSE` and `UPSTREAM.md`.

## Dependencies

- `@oxlint/plugins` `1.92.0` (dev, exact), matching `oxlint` `1.92.0`.

## Configuration

- All generic `anti-slop/*` rules and `oxc/no-accumulating-spread` are set to `error`.
- `tools/oxlint/anti-slop/**` and the agent tooling directories are excluded in `oxlint.config.mts`. The formatter (`oxfmt.config.mts`) excludes the plugin and `.claude/**` / `.agents/**`.

## Local deviations

None. The files are unmodified from the bundle.
