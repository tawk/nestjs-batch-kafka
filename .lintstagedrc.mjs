// .lintstagedrc.mjs — .mjs forces ESM parsing without "type": "module"
export default {
	'*.{ts,js}': ['eslint --fix', 'prettier --write'],
	'*.json': ['prettier --write']
};
