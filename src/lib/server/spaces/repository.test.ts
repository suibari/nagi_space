import { describe, expect, it } from 'vitest';
import type { KeyValueStore } from '../store/types';
import { SpaceRepository } from './repository';

describe('SpaceRepository.listRecorded', () => {
	it('開催情報だけを返し、索引や他のキーは含めない', async () => {
		const record = { id: 'abcdefghijkm', kind: 'public', startedAt: '2026-11-29T00:00:00Z' };
		const store = {
			list: async (prefix: string) => {
				expect(prefix).toBe('space:');
				return [
					{ key: 'space:abcdefghijkm', value: JSON.stringify(record) },
					{ key: 'space:open:abcdefghijkm', value: '1' },
					{ key: 'space:live:abcdefghijkm', value: '1' },
					{ key: 'space:host:did:plc:host', value: 'abcdefghijkm' },
					{ key: 'space:bot:abcdefghijkm', value: '1' }
				];
			}
		} as unknown as KeyValueStore;
		expect(await new SpaceRepository(store).listRecorded()).toEqual([record]);
	});
});
