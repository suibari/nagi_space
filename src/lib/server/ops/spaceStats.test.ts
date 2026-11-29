import { describe, expect, it } from 'vitest';
import type { Space } from '../spaces/model';
import { spaceHourlyStats } from './spaceStats';

const space = (kind: Space['kind'], startedAt: string, endedAt?: string): Space => ({
	id: 'abcdefghijkm',
	kind,
	hostDid: 'did:plc:host',
	host: { did: 'did:plc:host', handle: 'host' },
	title: 't',
	startedAt,
	endedAt
});

const at = (stats: ReturnType<typeof spaceHourlyStats>, iso: string) =>
	stats.find((row) => row.hour === new Date(iso).toISOString());

describe('spaceHourlyStats（OPS-05）', () => {
	const fourHours = 4 * 3600;

	it('1時間に2つの Space が重なる', () => {
		// 日本時間 20:10〜21:30 のパブリックSpace と 20:40〜20:50 の botたんSpace
		const stats = spaceHourlyStats(
			[
				space('public', '2026-11-28T11:10:00Z', '2026-11-28T12:30:00Z'),
				space('bot', '2026-11-28T11:40:00Z', '2026-11-28T11:50:00Z')
			],
			new Date('2026-11-29T00:00:00Z'),
			fourHours
		);
		expect(at(stats, '2026-11-28T11:00:00Z')).toMatchObject({
			public: { opened: 1, concurrent: 1 },
			bot: { opened: 1, concurrent: 1 }
		});
		expect(at(stats, '2026-11-28T12:00:00Z')).toMatchObject({
			public: { opened: 0, concurrent: 1 },
			bot: { opened: 0, concurrent: 0 }
		});
		expect(at(stats, '2026-11-28T13:00:00Z')?.public.concurrent).toBe(0);
	});

	it('開催中の Space は、いまも開いているものとして数える', () => {
		const stats = spaceHourlyStats(
			[space('public', '2026-11-29T10:00:00Z')],
			new Date('2026-11-29T12:15:00Z'),
			fourHours
		);
		expect(stats.at(-1)?.hour).toBe('2026-11-29T12:00:00.000Z');
		for (const hour of ['10', '11', '12']) {
			expect(at(stats, `2026-11-29T${hour}:00:00Z`)?.public.concurrent).toBe(1);
		}
	});

	it('開催時間の上限を過ぎた分は数えない', () => {
		const stats = spaceHourlyStats(
			[space('public', '2026-11-29T00:00:00Z')],
			new Date('2026-11-29T12:00:00Z'),
			fourHours
		);
		expect(at(stats, '2026-11-29T03:00:00Z')?.public.concurrent).toBe(1);
		expect(at(stats, '2026-11-29T04:00:00Z')?.public.concurrent).toBe(0);
	});

	it('同じ時に順に開いた Space は、同時開催数を重ねない', () => {
		const stats = spaceHourlyStats(
			[
				space('public', '2026-11-29T10:00:00Z', '2026-11-29T10:20:00Z'),
				space('public', '2026-11-29T10:20:00Z', '2026-11-29T10:40:00Z'),
				space('public', '2026-11-29T10:30:00Z', '2026-11-29T10:50:00Z')
			],
			new Date('2026-11-29T12:00:00Z'),
			fourHours
		);
		expect(at(stats, '2026-11-29T10:00:00Z')?.public).toEqual({ opened: 3, concurrent: 2 });
	});

	it('過去30日の720時間を返し、それより前に始まった開催は開催数に数えない', () => {
		const stats = spaceHourlyStats(
			[space('bot', '2026-10-01T00:00:00Z', '2026-10-01T01:00:00Z')],
			new Date('2026-11-29T12:00:00Z'),
			fourHours
		);
		expect(stats).toHaveLength(720);
		expect(stats.every((row) => row.bot.opened === 0 && row.bot.concurrent === 0)).toBe(true);
	});
});
