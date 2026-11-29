import { describe, expect, it } from 'vitest';
import type { BotUsageHour } from './botUsage';
import { parseBotUsageRange, summarizeBotUsage } from './botUsageSummary';

const row = (hour: string, values: Partial<BotUsageHour>): BotUsageHour => ({
	hour: new Date(hour).toISOString(),
	samples: 0,
	usedSum: 0,
	usedPeak: 0,
	fullSamples: 0,
	restingSamples: 0,
	maxSessions: 3,
	busyRejectionsBotSpace: 0,
	busyRejectionsInvite: 0,
	...values
});

const now = new Date('2026-11-29T12:30:00Z');

describe('summarizeBotUsage（OPS-04）', () => {
	it('前半は使用数1、後半は3だった時は、最大3・平均2・満員30分', () => {
		// 3秒ごとの通知が600回ずつ
		const summary = summarizeBotUsage(
			[
				row('2026-11-29T12:00:00Z', {
					samples: 1200,
					usedSum: 600 + 1800,
					usedPeak: 3,
					fullSamples: 600
				})
			],
			'24h',
			now
		);
		expect(summary.hours).toHaveLength(24);
		expect(summary.hours.at(-1)).toMatchObject({
			hour: '2026-11-29T12:00:00.000Z',
			usage: { peak: 3, average: 2, fullMinutes: 30, restingMinutes: 0, maxSessions: 3 }
		});
	});

	it('通知が無かった時は使用数0ではなく「記録なし」', () => {
		const summary = summarizeBotUsage([], '24h', now);
		expect(summary.hours.every((point) => point.usage === null)).toBe(true);
		expect(summary.totals.recordedHours).toBe(0);
		expect(summary.byHourOfDay.every((bucket) => bucket.average === null)).toBe(true);
	});

	it('convo に届かなかった時間はお休み中の分に出る', () => {
		const summary = summarizeBotUsage(
			[row('2026-11-29T12:00:00Z', { samples: 300, restingSamples: 900 })],
			'24h',
			now
		);
		expect(summary.hours.at(-1)?.usage).toMatchObject({ average: 0, restingMinutes: 45 });
	});

	it('時間帯ごとのまとめは日本時間で、断った回数も時間帯に入る', () => {
		const summary = summarizeBotUsage(
			[
				// 日本時間 22時台が2日分
				row('2026-11-27T13:00:00Z', {
					samples: 100,
					usedSum: 300,
					usedPeak: 3,
					fullSamples: 100,
					busyRejectionsBotSpace: 2
				}),
				row('2026-11-28T13:00:00Z', { samples: 100, usedSum: 100, usedPeak: 1 }),
				// 日本時間 9時台
				row('2026-11-29T00:00:00Z', { samples: 100, usedSum: 0, busyRejectionsInvite: 1 })
			],
			'7d',
			now
		);
		const late = summary.byHourOfDay[22];
		expect(late).toMatchObject({ average: 2, fullMinutes: 60, rejectedBotSpace: 2 });
		expect(summary.byHourOfDay[9]).toMatchObject({ average: 0, rejectedInvite: 1 });
		expect(summary.totals).toMatchObject({
			peak: 3,
			fullMinutes: 60,
			rejectedBotSpace: 2,
			rejectedInvite: 1,
			recordedHours: 3
		});
	});

	it('期間の外の行は数えない', () => {
		const summary = summarizeBotUsage(
			[row('2026-11-20T12:00:00Z', { samples: 10, usedSum: 30, usedPeak: 3 })],
			'24h',
			now
		);
		expect(summary.totals.recordedHours).toBe(0);
	});
});

describe('parseBotUsageRange', () => {
	it('知らない値は7日にする', () => {
		expect(parseBotUsageRange('90d')).toBe('90d');
		expect(parseBotUsageRange('1y')).toBe('7d');
		expect(parseBotUsageRange(null)).toBe('7d');
		expect(parseBotUsageRange('toString')).toBe('7d');
	});
});
