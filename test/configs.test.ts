import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, rmSync, symlinkSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {before, test} from 'node:test';
import {fileURLToPath} from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const fixture = join(root, 'test', 'fixture');

interface Run {
    status: number | null;
    output: string;
}

/** Runs one of this package's own tools from the fixture, as an app runs it from its root. */
function run(tool: string, ...args: string[]): Run {
    const result = spawnSync(join(root, 'node_modules', '.bin', tool), args, {cwd: fixture, encoding: 'utf8'});

    return {status: result.status, output: `${result.stdout}${result.stderr}`};
}

// The fixture reaches the package by its name, through node_modules, as an installed app does.
before(() => {
    const scope = join(fixture, 'node_modules', '@ismailnakkar');
    rmSync(join(fixture, 'node_modules'), {recursive: true, force: true});
    mkdirSync(scope, {recursive: true});
    symlinkSync(root, join(scope, 'dev-config'), 'dir');
});

test('the tsconfig base reaches an app through extends', () => {
    const shown = JSON.parse(run('tsc', '--showConfig').output);

    assert.equal(shown.compilerOptions.strict, true);
    assert.equal(shown.compilerOptions.noUncheckedIndexedAccess, true);
    assert.equal(shown.compilerOptions.verbatimModuleSyntax, true);
    assert.equal(shown.compilerOptions.noEmit, true);
});

test('an app that follows it type-checks, its configs included', () => {
    const {status, output} = run('tsc');

    assert.equal(status, 0, output);
});

test('its strictness holds', () => {
    const {status, output} = run('tsc', '-p', 'typecheck-fails');

    assert.notEqual(status, 0);
    assert.match(output, /unchecked-index\.ts.*TS2322/);
});

test('the library base builds a package into dist, its declarations included', () => {
    const library = join(fixture, 'library');
    rmSync(join(library, 'dist'), {recursive: true, force: true});

    const {status, output} = run('tsc', '-p', 'library');

    assert.equal(status, 0, output);
    assert.ok(existsSync(join(library, 'dist', 'index.js')));
    assert.ok(existsSync(join(library, 'dist', 'index.d.ts')));
});

test('the library base refuses an extensionless relative import and an export without its type', () => {
    const {status, output} = run('tsc', '-p', 'library-fails', '--noEmit');

    assert.notEqual(status, 0);
    assert.match(output, /index\.ts.*TS2835/);
    assert.match(output, /index\.ts.*--isolatedDeclarations/);
});

test('the oxlint config refuses console calls, loose equality and suspicious code, and skips built files', () => {
    const {status, output} = run('oxlint', '--format', 'unix', '.');

    assert.notEqual(status, 0);
    assert.match(output, /lint\/dirty\.ts:2:\d+: .*no-console/);
    assert.match(output, /lint\/dirty\.ts:4:\d+: .*eqeqeq/);
    // Off by default: only the extended config's categories turn the suspicious ones on, as errors.
    assert.match(output, /lint\/dirty\.ts:8:\d+: .*Error.*no-new/);
    assert.doesNotMatch(output, /clean\.ts|public\/built\.js|src\//);
});

test('the vitest preset runs an app\'s tests on happy-dom, restores mocks and unstubs globals, Date and performance faked with the timers', () => {
    const {status, output} = run('vitest', 'run');

    assert.equal(status, 0, output);
    assert.match(output, /6 passed/);
});
