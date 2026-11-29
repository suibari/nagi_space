import { error } from '@sveltejs/kit';
import { botStatus, readBotCapacity } from '#lib/server/bot/capacity.ts';
import {
	botUsageSince,
	parseBotUsageRange,
	summarizeBotUsage
} from '#lib/server/ops/botUsageSummary.ts';
import { isOperator } from '#lib/server/ops/operators.ts';
import { SPACE_STATS_DAYS, spaceHourlyStats } from '#lib/server/ops/spaceStats.ts';
import { getRuntime } from '#lib/server/runtime.ts';
import { OPS_DEPENDENCY } from '#lib/ops/constants.ts';
import type { PageServerLoad } from './$types';

/** 運営者だけが見る利用状況（OPS-01〜OPS-05）。それ以外の人にはページが無いのと同じ 404 を返す。 */
export const load: PageServerLoad = async ({ locals, url, setHeaders, depends }) => {
	const { operators, store, botUsage, spaces, limits } = await getRuntime();
	if (!isOperator(operators, locals.did)) error(404, 'Not Found');
	setHeaders({ 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow' });
	depends(OPS_DEPENDENCY);

	const now = new Date();
	const range = parseBotUsageRange(url.searchParams.get('range'));
	const [capacity, status, rows, recorded] = await Promise.all([
		readBotCapacity(store),
		botStatus(store),
		botUsage.list(botUsageSince(range, now)),
		spaces.listRecorded()
	]);
	return {
		now: now.toISOString(),
		current: {
			status,
			// お休み中は使用数を出さない（OPS-02）
			used:
				status !== 'resting' && capacity
					? Math.max(0, (capacity.maxSessions ?? 0) - capacity.freeSessions)
					: undefined,
			max: status !== 'resting' ? capacity?.maxSessions : undefined
		},
		botUsage: summarizeBotUsage(rows, range, now),
		spaces: {
			days: SPACE_STATS_DAYS,
			hours: spaceHourlyStats(recorded, now, limits.maxDurationSeconds)
		}
	};
};
