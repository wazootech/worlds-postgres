# AI agent coding guidelines

- This repo is the standalone `@wazootech/worlds-postgres` package. Keep imports local to
  this repo and use `@/postgres/...` for in-repo absolute imports.
- Public exports live in `exports` in `package.json`, with a matching `entry` in
  `tsdown.config.ts`; keep `src/mod.ts` as the root barrel.
  `scripts/package-exports.json` lists every exported name: update it when you add
  or remove one on purpose.
- The published package is `dist/`, which `bun run build` makes. Nothing is
  bundled into it: `deps` in `tsdown.config.ts` fails the build if that changes.
  `dependencies` holds only what the built files import. Only the main export may
  load PGlite, so an app that uses `./sdk` with a server doesn't load it.
- After a change to exports, dependencies or the build, run
  `bun run build && bun run check:package`. Merging a new `version` to `main`
  publishes it to npm (see [Releases](README.md#releases)). Never run
  `npm publish` by hand.
- Follow the existing JSDoc and naming style in the source files.
- Tooling is Bun: `bun install`, then `bun run ci` (format, lint, type check,
  tests). Format with `bun fmt --no-script`.
- `bun run mutation` finds gaps in the tests: Stryker changes the code in small ways
  and lists every change that no test notices. It runs each week
  ([`mutation.yml`](.github/workflows/mutation.yml)) and only reports. Locally, run
  one file, with its area from `stryker.config.mjs`:
  `MUTATION_AREA=commit bun run mutation --mutate src/postgres/sql/pglite-adapter.ts`.
  Some survivors behave the same as the original, so don't write a test just to raise
  the score.
- Tests use `node:test` and `node:assert/strict` (plus the helpers in
  `src/postgres/testing/assertions.ts`), so keep tests and source free of
  `Deno.*` APIs and `@std/*` imports; the package still serves Deno consumers.
