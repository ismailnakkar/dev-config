import devConfig from '@ismailnakkar/dev-config/oxlint';
import {defineConfig} from 'oxlint';

export default defineConfig({
    extends: [devConfig],
    // The app's own: oxlint reads ignorePatterns from the config it loads, not from one it extends.
    ignorePatterns: ['public/**'],
});
