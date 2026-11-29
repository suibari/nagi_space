import { mkdtemp, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { MOTIONS_PER_CATEGORY, manifestFromDir, resolveInside } from './assets';

describe('manifestFromDir', () => {
	it('使うカテゴリの動きを、カテゴリごとに MOTIONS_PER_CATEGORY 本まで並べる', async () => {
		const dir = await mkdtemp(join(tmpdir(), 'bot-assets-'));
		for (const category of ['happy', 'idle', 'pat']) {
			await mkdir(join(dir, 'motions', category), { recursive: true });
			for (let i = 0; i < MOTIONS_PER_CATEGORY + 2; i++)
				await writeFile(join(dir, 'motions', category, `m${i}.vrma`), '');
		}
		const manifest = await manifestFromDir(dir);
		expect(manifest.model).toBe('bot-tan.vrm');
		expect(manifest.idle).toHaveLength(MOTIONS_PER_CATEGORY);
		expect(manifest.motions.happy).toHaveLength(MOTIONS_PER_CATEGORY);
		expect(manifest.motions.pat).toBeUndefined();
	});
});

describe('resolveInside', () => {
	it('フォルダの中の VRM・VRMA・JSON だけを返す', () => {
		expect(resolveInside('/assets', 'motions/happy/a.vrma')).toBe('/assets/motions/happy/a.vrma');
		expect(resolveInside('/assets', '../etc/passwd')).toBeUndefined();
		expect(resolveInside('/assets', 'motions/../../x.vrm')).toBeUndefined();
		expect(resolveInside('/assets', 'secret.txt')).toBeUndefined();
	});
});
