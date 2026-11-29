import type { Space, SpaceKind } from '../spaces/model';

export const HOUR_MS = 60 * 60 * 1000;
export const SPACE_STATS_DAYS = 30;

export type SpaceHour = {
	/** UTC の時の始まり（ISO 8601）。日本時間とは時の区切りが一致する */
	hour: string;
	public: { opened: number; concurrent: number };
	bot: { opened: number; concurrent: number };
};

export function floorHour(time: number): number {
	return Math.floor(time / HOUR_MS) * HOUR_MS;
}

/**
 * 過去30日の1時間ごとの開催数と同時開催数（OPS-05）。開催中の Space はいまも開いているものとして
 * 数えるが、開催時間の上限（LIFE-09）を過ぎた分は数えない（まだ誰も触れておらず終わっていないだけ）。
 */
export function spaceHourlyStats(
	spaces: Space[],
	now: Date,
	maxDurationSeconds: number,
	days = SPACE_STATS_DAYS
): SpaceHour[] {
	const last = floorHour(now.getTime());
	const hours = days * 24;
	const from = last - (hours - 1) * HOUR_MS;
	const byKind = (kind: SpaceKind) => {
		const intervals = spaces
			.filter((space) => space.kind === kind)
			.map((space): [number, number] => {
				const start = Date.parse(space.startedAt);
				const end = space.endedAt
					? Date.parse(space.endedAt)
					: Math.min(now.getTime(), start + maxDurationSeconds * 1000);
				return [start, Math.max(end, start)];
			});
		const opened = new Array<number>(hours).fill(0);
		for (const [start] of intervals) {
			const index = Math.floor((start - from) / HOUR_MS);
			if (index >= 0 && index < hours && start <= now.getTime()) opened[index]++;
		}
		return { opened, concurrent: hourlyPeaks(intervals, from, hours) };
	};
	const pub = byKind('public');
	const bot = byKind('bot');
	return Array.from({ length: hours }, (_, i) => ({
		hour: new Date(from + i * HOUR_MS).toISOString(),
		public: { opened: pub.opened[i], concurrent: pub.concurrent[i] },
		bot: { opened: bot.opened[i], concurrent: bot.concurrent[i] }
	}));
}

/** 各時に同時に開いていた数の最大。同じ時刻の終了と開始は重ならないものとして数える。 */
function hourlyPeaks(intervals: Array<[number, number]>, from: number, hours: number): number[] {
	const events = intervals
		.filter(([start, end]) => end > start)
		.flatMap(([start, end]): Array<[number, number]> => [
			[start, 1],
			[end, -1]
		])
		.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
	const peaks = new Array<number>(hours).fill(0);
	let current = 0;
	let i = 0;
	for (let h = 0; h < hours; h++) {
		const start = from + h * HOUR_MS;
		while (i < events.length && events[i][0] <= start) current += events[i++][1];
		let peak = current;
		while (i < events.length && events[i][0] < start + HOUR_MS) {
			current += events[i++][1];
			peak = Math.max(peak, current);
		}
		peaks[h] = peak;
	}
	return peaks;
}
