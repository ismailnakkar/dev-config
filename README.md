# @ismailnakkar/dev-config

Shared dev configs for a Laravel app's front end, written in TypeScript and tested with Vitest:

- `tsconfig.json`: a strict TypeScript base for Vite page modules, which type-check only (`noEmit`).
- `tsconfig.library.json`: the same base for a published package, which `tsc` builds into `dist/` with its declarations.
- `oxlint`: oxlint's correctness and suspicious categories as errors, strict equality, no unused variables, no
  dangling underscores and no console calls.
- `vitest`: a Vitest preset on happy-dom that restores mocks and unstubs globals after every test.

## Install

```bash
npm i -D @ismailnakkar/dev-config
```

Each config's tool is an optional peer that the app installs, and npm checks its range: TypeScript, oxlint, and Vitest
with happy-dom. An `oxlint.config.ts` needs Node 22.18+ (24 recommended), which runs TypeScript itself.

## TypeScript

```json
{
    "extends": "@ismailnakkar/dev-config/tsconfig.json",
    "include": ["resources/js/**/*.ts", "tests/js/**/*.ts", "vitest.config.ts", "oxlint.config.ts"]
}
```

TypeScript resolves `include` against the file that sets it, so the app keeps its own. The base turns on `strict`,
`noUncheckedIndexedAccess`, `noImplicitReturns`, `noFallthroughCasesInSwitch` and `noImplicitOverride`, and keeps every
import as written (`verbatimModuleSyntax`, `isolatedModules`, `erasableSyntaxOnly`): an import TypeScript may elide
changes the module graph, which decides chunk splitting and obfuscation reachability. It targets ES2022 with the DOM,
for Vite (`moduleResolution: bundler`).

## TypeScript packages

```json
{
    "extends": "@ismailnakkar/dev-config/tsconfig.library.json"
}
```

`tsc` builds the package's `src/` into its `dist/`, JS and `.d.ts` (`${configDir}` resolves both beside the package's
own `tsconfig.json`). A package publishes `dist/` only: Node strips no types inside `node_modules`. The base adds to the
strict one:

- `module: nodenext`: the JS runs wherever its importer does, so a relative import names its file (`./hold.js`).
- `declaration` and `isolatedDeclarations`: every export spells its own type, and the declarations are generated, never
  written by hand.
- No source or declaration maps: they lead only to sources a package does not ship.

Its tests type-check against the strict base, in a `tsconfig.json` of their own.

## oxlint

oxlint reads a shared package's config only from a TypeScript config, `oxlint.config.ts` (`.oxlintrc.json` takes file
paths only):

```ts
import devConfig from '@ismailnakkar/dev-config/oxlint';
import {defineConfig} from 'oxlint';

export default defineConfig({
    extends: [devConfig],
    // The app's own: oxlint reads ignorePatterns from the config it loads, never from one it extends.
    ignorePatterns: ['public/**', 'vendor/**', 'storage/**', 'node_modules/**'],
});
```

`no-console` refuses every console call, `warn` and `error` included: a console call left in an obfuscated bundle hands
an attacker a labelled trace through the code the obfuscation hides. A page reports a failure to its visitor, or to the
server. A rule the app sets after `extends` replaces the shared one.

## Vitest

```ts
import devConfig from '@ismailnakkar/dev-config/vitest';
import {defineConfig, mergeConfig} from 'vitest/config';

export default mergeConfig(devConfig, defineConfig({
    test: {
        include: ['tests/js/**/*.test.ts'],
    },
}));
```

The preset sets `environment: 'happy-dom'`, `restoreMocks` and `unstubGlobals`, and leaves the rest to Vitest:

- No `fakeTimers`: Vitest's default fakes every timer API but `nextTick` and `queueMicrotask`, `Date` and `performance`
  included, which a deadline (`Date.now()`) and ui-behaviours' press grace (`performance.now()`) need.
- No `server.deps.inline`: running the shared packages through Vite changes which copy of a module a test gets after
  `vi.resetModules()`, so a suite written for that inlines them in its own config.
- No `include`: `mergeConfig()` joins arrays, so an `include` here would add to the app's rather than give way.

## Publishing

`.github/workflows/npm-publish.yml` publishes a package when its version tag is pushed, by npm trusted publishing (no
npm token anywhere). It checks that the tag is the package's version, runs `npm ci` and `npm test`, then `npm publish`,
whose `prepack` builds `dist/`. A package calls it from its own `.github/workflows/publish.yml`:

```yaml
name: publish

on:
  push:
    tags: ['v*']

permissions: {}

jobs:
  publish:
    permissions:
      contents: read
      id-token: write
    uses: ismailnakkar/dev-config/.github/workflows/npm-publish.yml@v0.3.0
```

On npmjs.com, the package's trusted publisher names its repository and `publish.yml`: npm checks the calling workflow.
Provenance is attached for a public package in a public repository.

## Development

`npm test` builds the package and runs a fixture app with each config: `tsc --showConfig` and a type check (one that
passes, one that `noUncheckedIndexedAccess` refuses), a library build (one that passes, one that `nodenext` and
`isolatedDeclarations` refuse), oxlint over a clean and a dirty file and an ignored built one, and Vitest over the
preset's promises. The fixture reaches the package by its name, through a `node_modules` link the test makes.

## Upgrading

### From 0.2

Nothing to change. To publish from CI, add the workflow under Publishing.

### From 0.1

Nothing to change.

## Licence

MIT.
