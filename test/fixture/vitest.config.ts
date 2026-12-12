import devConfig from '@ismailnakkar/dev-config/vitest';
import {defineConfig, mergeConfig} from 'vitest/config';

export default mergeConfig(devConfig, defineConfig({
    test: {
        include: ['src/**/*.test.ts'],
    },
}));
