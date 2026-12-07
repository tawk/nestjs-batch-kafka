import js from '@eslint/js';
import eslintConfigPrettier from 'eslint-config-prettier/flat';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import { createNodeResolver, importX } from 'eslint-plugin-import-x';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import { configs as tseslintConfigs } from 'typescript-eslint';

// House baseline: @tawk.to/nx-generators eslint.config.mjs, without the Nx
// plugin (not an Nx repo) and with eslint-plugin-import-x for ESLint 10.
export default defineConfig([
	{
		ignores: ['**/dist', '**/node_modules', '**/tmp', '**/coverage']
	},
	js.configs.recommended,
	tseslintConfigs.recommended,
	importX.flatConfigs.recommended,
	importX.flatConfigs.typescript,
	{
		files: ['**/*.js', '**/*.cjs', '**/*.mjs'],
		languageOptions: {
			globals: {
				module: true,
				require: true,
				process: true,
				__dirname: true,
				__filename: true
			}
		}
	},
	{
		files: [
			'**/*.ts',
			'**/*.tsx',
			'**/*.cts',
			'**/*.mts',
			'**/*.js',
			'**/*.jsx',
			'**/*.cjs',
			'**/*.mjs'
		],
		settings: {
			'import-x/resolver-next': [
				createTypeScriptImportResolver({
					project: './tsconfig.json',
					alwaysTryTypes: true
				}),
				createNodeResolver()
			]
		},
		rules: {
			'no-console': 'error',
			'no-nested-ternary': 'error',
			'class-methods-use-this': 'warn',
			'eqeqeq': 'error',
			'import-x/newline-after-import': ['error', { count: 1 }],
			'import-x/order': 'error'
		}
	},
	{
		files: [
			'**/*.spec.ts',
			'**/*.spec.tsx',
			'**/*.spec.js',
			'**/*.spec.jsx'
		],
		languageOptions: {
			globals: globals.jest
		},
		rules: {
			'@typescript-eslint/ban-ts-comment': [
				'error',
				{
					'ts-expect-error': 'allow-with-description',
					'ts-ignore': true
				}
			]
		}
	},
	eslintConfigPrettier
]);
