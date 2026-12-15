import type {ViteUserConfig} from 'vitest/config';

// A plain object, so loading it needs no vitest at runtime: an app merges its own over it with mergeConfig().
//
// No fakeTimers: Vitest's default fakes every timer API but nextTick and queueMicrotask, Date and performance included,
// which a deadline (Date.now()) and ui-behaviours' press grace (performance.now()) need. No server.deps.inline: running
// the shared packages through Vite changes which copy of a module a test gets after vi.resetModules(), so an app whose
// tests are written for that inlines them itself.
const config: ViteUserConfig = {
    test: {
        environment: 'happy-dom',
        restoreMocks: true,
        unstubGlobals: true,
    },
};

export default config;
