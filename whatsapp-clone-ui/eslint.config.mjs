import globals from "globals";
import pluginJs from "@eslint/js";
import tseslint from "typescript-eslint";


/** @type {import('eslint').Linter.Config[]} */
export default [
    { files: ["**/*.{js,mjs,cjs,ts}"] },
    { languageOptions: { globals: globals.browser } },
    pluginJs.configs.recommended,
    ...tseslint.configs.recommended,
    {
        rules: {
            "@typescript-eslint/no-explicit-any": "off",
            "object-curly-spacing": [
                "error",
                "always"
            ],
            "array-bracket-spacing": [
                "error",
                "never"
            ],
            "indent": ["error", 4],
            "no-mixed-spaces-and-tabs": "error"
        }
    }
];
