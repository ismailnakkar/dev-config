import type {OxlintConfig} from 'oxlint';

// A plain object, so loading it needs no oxlint at runtime: an app's oxlint.config.ts passes it to `extends`. No
// ignorePatterns: oxlint reads those from the app's own config only.
const config: OxlintConfig = {
    categories: {correctness: 'error', suspicious: 'error'},
    env: {browser: true, es2024: true},
    rules: {
        eqeqeq: 'error',
        'no-unused-vars': 'error',
        'no-underscore-dangle': 'error',
        // Not style. A console call left in an obfuscated bundle hands an attacker a labelled trace through the code the
        // obfuscation hides; a page reports a failure to its visitor, or to the server.
        'no-console': 'error',
    },
};

export default config;
