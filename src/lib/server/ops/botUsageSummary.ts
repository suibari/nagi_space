import type { BotUsageHour } from './botUsage';
import { HOUR_MS, floorHour } from './spaceStats';

export const BOT_USAGE_RANGES = {
	'24h': 24,
	'7d': 24 * 7,
	'30d': 24 * 30,
	'90d': 24 * 90
} as const;
export type BotUsageRange = keyof typeof BOT_USAGE_RANGES;
export const DEFAULT_BOT_USAGE_RANGE: BotUsageRange = '7d';

export function parseBotUsageRange(value: string | null): BotUsageRange {
	return value && Object.hasOwn(BOT_USAGE_RANGES, value)
		? (value as BotUsageRange)
		: DEFAULT_BOT_USAGE_RANGE;
}

/** 1時間分の表示用の値。通知が1度も無かった時は usage が null（「記録なし」。OPS-04） */
export type BotUsagePoint = {
	hour: string;
	usage: {
		peak: number;
		average: number;
		fullMinutes: number;
		restingMinutes: number;
		maxSessions: number;
	} | null;
	rejectedBotSpace: number;
	rejectedInvite: number;
};

/** 日本時間の時間帯（0〜23時）ごとのまとめ */
export type BotUsageByHourOfDay = {
	hourOfDay: number;
	/** 記録のある時の平均の使用数。記録が無ければ null */
	average: number | null;
	fullMinutes: number;
	rejectedBotSpace: number;
	rejectedInvite: number;
};

export type BotUsageSummary = {
	range: BotUsageRange;
	hours: BotUsagePoint[];
	byHourOfDay: BotUsageByHourOfDay[];
	totals: {
		peak: number;
		fullMinutes: number;
		rejectedBotSpace: number;
		rejectedInvite: number;
		recordedHours: number;
	};
};

const JST_OFFSET_HOURS = 9;

export function botUsageSince(range: BotUsageRange, now: Date): Date {
	return new Date(floorHour(now.getTime()) - (BOT_USAGE_RANGES[range] - 1) * HOUR_MS);
}

export function summarizeBotUsage(
	rows: BotUsageHour[],
	range: BotUsageRange,
	now: Date
): BotUsageSummary {
	const count = BOT_USAGE_RANGES[range];
	const from = botUsageSince(range, now).getTime();
	const byHour = new Map(rows.map((row) => [Date.parse(row.hour), row]));
	const hours: BotUsagePoint[] = [];
	const buckets = Array.from({ length: 24 }, () => ({
		samples: 0,
		usedSum: 0,
		fullMinutes: 0,
		rejectedBotSpace: 0,
		rejectedInvite: 0
	}));
	const totals = {
		peak: 0,
		fullMinutes: 0,
		rejectedBotSpace: 0,
		rejectedInvite: 0,
		recordedHours: 0
	};

	for (let i = 0; i < count; i++) {
		const time = from + i * HOUR_MS;
		const row = byHour.get(time);
		const observed = row ? row.samples + row.restingSamples : 0;
		const usage =
			row && observed > 0
				? {
						peak: row.usedPeak,
						average: row.samples > 0 ? row.usedSum / row.samples : 0,
						fullMinutes: (row.fullSamples / observed) * 60,
						restingMinutes: (row.restingSamples / observed) * 60,
						maxSessions: row.maxSessions
					}
				: null;
		const point: BotUsagePoint = {
			hour: new Date(time).toISOString(),
			usage,
			rejectedBotSpace: row?.busyRejectionsBotSpace ?? 0,
			rejectedInvite: row?.busyRejectionsInvite ?? 0
		};
		hours.push(point);

		const bucket = buckets[(new Date(time).getUTCHours() + JST_OFFSET_HOURS) % 24];
		bucket.rejectedBotSpace += point.rejectedBotSpace;
		bucket.rejectedInvite += point.rejectedInvite;
		totals.rejectedBotSpace += point.rejectedBotSpace;
		totals.rejectedInvite += point.rejectedInvite;
		if (row && usage) {
			bucket.samples += row.samples;
			bucket.usedSum += row.usedSum;
			bucket.fullMinutes += usage.fullMinutes;
			totals.peak = Math.max(totals.peak, usage.peak);
			totals.fullMinutes += usage.fullMinutes;
			totals.recordedHours++;
		}
	}

	return {
		range,
		hours,
		byHourOfDay: buckets.map((bucket, hourOfDay) => ({
			hourOfDay,
			average: bucket.samples > 0 ? bucket.usedSum / bucket.samples : null,
			fullMinutes: bucket.fullMinutes,
			rejectedBotSpace: bucket.rejectedBotSpace,
			rejectedInvite: bucket.rejectedInvite
		})),
		totals
	};
}
