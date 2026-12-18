import js from "@eslint/js";
import globals from "globals";
import tsPlugin from "@typescript-eslint/eslint-plugin";
import tsParser from "@typescript-eslint/parser";

// Typed rules reported as warnings (ported from LocoBasic); rules disabled below stay off
const typedLintWarnings = {
	"@typescript-eslint/no-confusing-void-expression": "warn",
	"@typescript-eslint/no-deprecated": "warn",
	"@typescript-eslint/no-floating-promises": "warn",
	"@typescript-eslint/no-implied-eval": "warn",
	"@typescript-eslint/no-misused-promises": "warn",
	"@typescript-eslint/no-unsafe-argument": "warn",
	"@typescript-eslint/no-unsafe-assignment": "warn",
	"@typescript-eslint/no-unsafe-call": "warn",
	"@typescript-eslint/no-unsafe-member-access": "warn",
	"@typescript-eslint/no-unsafe-return": "warn",
	"@typescript-eslint/no-unnecessary-boolean-literal-compare": "warn",
	"@typescript-eslint/no-unnecessary-template-expression": "warn",
	"@typescript-eslint/no-unnecessary-type-assertion": "warn",
	"@typescript-eslint/no-unnecessary-type-parameters": "warn",
	"@typescript-eslint/prefer-promise-reject-errors": "warn",
	"@typescript-eslint/require-await": "warn",
	"@typescript-eslint/restrict-template-expressions": "warn"
};

export default [
	{
		ignores: [
			"dist/**",
			"node_modules/**",
			"examples/test/testpage.dat.js",
			"package.json",
			"package-lock.json",
			"lint*.txt"
		]
	},
	{
		linterOptions: {
			reportUnusedDisableDirectives: "off"
		}
	},
	js.configs.recommended,
	...tsPlugin.configs["flat/recommended"],
	...tsPlugin.configs["flat/strict"],
	...tsPlugin.configs["flat/strict-type-checked"].map((config) => ({
		...config,
		files: ["src/**/*.ts"]
	})),
	...tsPlugin.configs["flat/stylistic"],
	{
		files: ["examples/**/*.js"],
		languageOptions: {
			globals: {
				...globals.browser,
				...globals.node,
				...globals.es2021
			}
		}
	},
	{
		files: ["src/**/*.ts"],
		languageOptions: {
			parser: tsParser,
			ecmaVersion: 2018,
			sourceType: "module",
			parserOptions: {
				projectService: true
			},
			globals: {
				...globals.browser,
				...globals.node,
				...globals.es2021
			}
		},
		rules: {
			"@typescript-eslint/unbound-method": "off",
			"@typescript-eslint/no-unnecessary-condition": "off",
			"@typescript-eslint/no-unnecessary-type-conversion": "off",
			"@typescript-eslint/restrict-plus-operands": "off",
			"@typescript-eslint/consistent-type-definitions": "off",
			"@typescript-eslint/consistent-indexed-object-style": "warn",
			"@typescript-eslint/no-dynamic-delete": "off",
			"@typescript-eslint/no-unused-vars": [
				"error",
				{
					argsIgnorePattern: "^_",
					varsIgnorePattern: "^_",
					caughtErrorsIgnorePattern: "^_"
				}
			],
			"@typescript-eslint/no-extraneous-class": "off",
			"@typescript-eslint/no-explicit-any": "warn",
			"@typescript-eslint/no-invalid-void-type": "off",
			"@typescript-eslint/no-non-null-assertion": "warn",
			"@typescript-eslint/no-this-alias": "warn",
			"@typescript-eslint/prefer-for-of": "off",
			"complexity": "warn",
			"eqeqeq": "error",
			"curly": "error",
			"no-prototype-builtins": "warn",
			"no-eval": "error",
			"no-implied-eval": "error",
			"no-process-env": "error",
			"no-process-exit": "error",
			"no-var": "warn",
			"no-useless-assignment": "warn",
			"no-warning-comments": "warn",
			"prefer-rest-params": "off",
			"prefer-spread": "off",
			"max-depth": "warn"
		}
	},
	{
		files: ["src/**/*.ts"],
		rules: typedLintWarnings
	}
];
