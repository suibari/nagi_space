#!/usr/bin/env node
// 手元の控え（.env.production.local）から ~/.config/nagi-space/env を作る（ops/deploy/README.md）。
// 使い方: node env-from-backup.mjs <控え> <出力先>。秘密の値は表示しない。
import { createPrivateKey } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const [source, target] = process.argv.slice(2);
if (!source || !target) {
	console.error('使い方: node env-from-backup.mjs <控え> <出力先>');
	process.exit(1);
}

const unquote = (value) => value.trim().replace(/^(["'])(.*)\1$/, '$2');
const backup = new Map(
	readFileSync(source, 'utf8')
		.split('\n')
		.map((line) => /^([A-Z][A-Z0-9_]*)=(.*)$/.exec(line))
		.filter(Boolean)
		.map(([, key, value]) => [key, unquote(value)])
);

/** カンマが抜けた JWK でも項目ごとに拾って組み直し、鍵として読めることを確かめる。 */
function repairJwk(raw) {
	const text = raw.replaceAll('\\"', '"');
	const jwk = Object.fromEntries(
		['kty', 'crv', 'x', 'y', 'd'].map((name) => [
			name,
			new RegExp(`"${name}"\\s*:\\s*"([^"]*)"`).exec(text)?.[1]
		])
	);
	try {
		createPrivateKey({ key: jwk, format: 'jwk' });
	} catch {
		console.error('OAUTH_PRIVATE_KEY_JWK を鍵として読めない。再発行する');
		return '';
	}
	return JSON.stringify(jwk);
}

const empty = [];
const template = readFileSync(new URL('./env.example', import.meta.url), 'utf8');
const output = template.replace(/^([A-Z][A-Z0-9_]*)='(.*)'$/gm, (_, key, fallback) => {
	let value = backup.get(key) || fallback;
	if (key === 'OAUTH_PRIVATE_KEY_JWK' && value) value = repairJwk(value);
	if (value.includes("'")) throw new Error(`${key} に ' が入っているので手で書く`);
	if (!value) empty.push(key);
	return `${key}='${value}'`;
});

writeFileSync(target, output, { mode: 0o600, flag: 'wx' });
console.log(`書き出した: ${target}`);
if (empty.length) console.log(`まだ空: ${empty.join(', ')}`);
