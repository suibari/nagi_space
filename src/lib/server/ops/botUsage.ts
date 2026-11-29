import type { PostgrestRpc } from '../store/postgrest';

/** botたんの利用状況の1時間分の集計（OPS-03）。アカウントと Space を特定する値は持たない。 */
export type BotUsageHour = {
	/** UTC の時の始まり（ISO 8601） */
	hour: string;
	samples: number;
	usedSum: number;
	usedPeak: number;
	fullSamples: number;
	restingSamples: number;
	maxSessions: number;
	busyRejectionsBotSpace: number;
	busyRejectionsInvite: number;
};

/** 「いっぱい」で断った操作（design D4） */
export type BotRejection = 'bot_space' | 'invite';

export interface BotUsageStore {
	/** space-agent の通知1回分を、weight 回分として足す。上限0は convo に届かない状態として数える。 */
	sample(used: number, max: number, weight?: number): Promise<void>;
	reject(kind: BotRejection): Promise<void>;
	/** since 以降（90日より前は除く）の集計を時の昇順で返す。 */
	list(since: Date): Promise<BotUsageHour[]>;
}

type Row = {
	hour: string;
	samples: number;
	used_sum: number;
	used_peak: number;
	full_samples: number;
	resting_samples: number;
	max_sessions: number;
	busy_rejections_bot_space: number;
	busy_rejections_invite: number;
};

export class PostgrestBotUsageStore implements BotUsageStore {
	constructor(private readonly rpc: PostgrestRpc) {}

	async sample(used: number, max: number, weight = 1) {
		await this.rpc('bot_usage_sample', { p_used: used, p_max: max, p_weight: weight });
	}

	async reject(kind: BotRejection) {
		await this.rpc('bot_usage_reject', { p_kind: kind });
	}

	async list(since: Date) {
		const rows = await this.rpc<Row[]>('bot_usage_list', { p_since: since.toISOString() });
		return rows.map((row) => ({
			hour: new Date(row.hour).toISOString(),
			samples: row.samples,
			usedSum: row.used_sum,
			usedPeak: row.used_peak,
			fullSamples: row.full_samples,
			restingSamples: row.resting_samples,
			maxSessions: row.max_sessions,
			busyRejectionsBotSpace: row.busy_rejections_bot_space,
			busyRejectionsInvite: row.busy_rejections_invite
		}));
	}
}

/** 集計の失敗で同期・作成・招待を止めない（OPS-03）。 */
export async function recordUsage(label: string, write: () => Promise<void>): Promise<void> {
	try {
		await write();
	} catch (cause) {
		console.warn(`[ops] ${label} failed`, cause instanceof Error ? cause.message : cause);
	}
}
