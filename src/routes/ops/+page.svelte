<script lang="ts">
	import { invalidate } from '$app/navigation';
	import { page } from '$app/state';
	import { messages } from '#lib/i18n/messages.ts';
	import { OPS_DEPENDENCY } from '#lib/ops/constants.ts';
	import HourlyChart, { type ChartPoint } from '#lib/ops/HourlyChart.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const t = $derived(messages[data.locale].ops);
	const RANGES = ['24h', '7d', '30d', '90d'] as const;

	const intlLocale = $derived(data.locale === 'ja' ? 'ja-JP' : 'en-US');
	const tz = 'Asia/Tokyo';
	const fmtHour = $derived(
		new Intl.DateTimeFormat(intlLocale, {
			timeZone: tz,
			month: 'numeric',
			day: 'numeric',
			hour: 'numeric'
		})
	);
	const fmtDay = $derived(
		new Intl.DateTimeFormat(intlLocale, { timeZone: tz, month: 'numeric', day: 'numeric' })
	);
	const fmtNow = $derived(
		new Intl.DateTimeFormat(intlLocale, { timeZone: tz, dateStyle: 'medium', timeStyle: 'short' })
	);
	const jstHour = (iso: string) => (new Date(iso).getUTCHours() + 9) % 24;

	/** 日本時間の0時に日付の目盛りを置く。期間が長いときは間引く */
	function dayTicks(hours: Array<{ hour: string }>, everyDays: number) {
		const ticks: Array<{ index: number; label: string }> = [];
		let day = 0;
		hours.forEach((point, index) => {
			if (jstHour(point.hour) !== 0) return;
			if (day++ % everyDays === 0)
				ticks.push({ index, label: fmtDay.format(new Date(point.hour)) });
		});
		return ticks;
	}

	// 開いている間は30秒ごとに読み直す（OPS-02）
	$effect(() => {
		const timer = setInterval(() => {
			if (document.visibilityState === 'visible') invalidate(OPS_DEPENDENCY);
		}, 30_000);
		return () => clearInterval(timer);
	});

	const usage = $derived(data.botUsage);
	const maxSessions = $derived(
		Math.max(1, data.current.max ?? 0, ...usage.hours.map((h) => h.usage?.maxSessions ?? 0))
	);
	const usageTicks = $derived(
		usage.range === '24h'
			? usage.hours.flatMap((h, index) =>
					jstHour(h.hour) % 6 === 0 ? [{ index, label: t.hourLabel(jstHour(h.hour)) }] : []
				)
			: dayTicks(usage.hours, { '24h': 1, '7d': 1, '30d': 7, '90d': 14 }[usage.range])
	);
	const usagePoints = $derived<ChartPoint[]>(
		usage.hours.map((h) => {
			const time = fmtHour.format(new Date(h.hour));
			return h.usage
				? {
						stacks: [h.usage.peak],
						line: h.usage.average,
						ceiling: h.usage.maxSessions,
						tip: t.usageTip(time, h.usage.peak, h.usage.average.toFixed(1), h.usage.maxSessions)
					}
				: { stacks: [null], tip: `${time} ${t.noRecord}` };
		})
	);
	const fullPoints = $derived<ChartPoint[]>(
		usage.hours.map((h) => {
			const time = fmtHour.format(new Date(h.hour));
			return h.usage
				? {
						stacks: [h.usage.fullMinutes, h.usage.restingMinutes],
						tip: t.fullTip(time, t.minutes(h.usage.fullMinutes), t.minutes(h.usage.restingMinutes))
					}
				: { stacks: [null], tip: `${time} ${t.noRecord}` };
		})
	);
	const hourOfDayPoints = $derived<ChartPoint[]>(
		usage.byHourOfDay.map((b) => ({
			stacks: [b.average],
			tip:
				b.average === null
					? `${t.hourLabel(b.hourOfDay)} ${t.noRecord}`
					: t.hourOfDayTip(t.hourLabel(b.hourOfDay), b.average.toFixed(2), t.minutes(b.fullMinutes))
		}))
	);
	const hourTicks = $derived([0, 6, 12, 18].map((h) => ({ index: h, label: t.hourLabel(h) })));

	const spaceHours = $derived(data.spaces.hours);
	const spaceTotals = $derived(
		spaceHours.reduce(
			(acc, h) => ({
				publicOpened: acc.publicOpened + h.public.opened,
				botOpened: acc.botOpened + h.bot.opened,
				publicPeak: Math.max(acc.publicPeak, h.public.concurrent),
				botPeak: Math.max(acc.botPeak, h.bot.concurrent)
			}),
			{ publicOpened: 0, botOpened: 0, publicPeak: 0, botPeak: 0 }
		)
	);
	const spaceMax = $derived(
		Math.max(1, ...spaceHours.map((h) => h.public.concurrent + h.bot.concurrent))
	);
	const spacePoints = $derived<ChartPoint[]>(
		spaceHours.map((h) => ({
			stacks: [h.public.concurrent, h.bot.concurrent],
			tip: t.spaceTip(fmtHour.format(new Date(h.hour)), h.public.concurrent, h.bot.concurrent)
		}))
	);
	const openedByHour = $derived(
		Array.from({ length: 24 }, (_, hourOfDay) =>
			spaceHours
				.filter((h) => jstHour(h.hour) === hourOfDay)
				.reduce((acc, h) => [acc[0] + h.public.opened, acc[1] + h.bot.opened], [0, 0])
		)
	);
	const openedMax = $derived(Math.max(1, ...openedByHour.map(([a, b]) => a + b)));
	const openedPoints = $derived<ChartPoint[]>(
		openedByHour.map(([pub, bot], hourOfDay) => ({
			stacks: [pub, bot],
			tip: t.spaceTip(t.hourLabel(hourOfDay), pub, bot)
		}))
	);

	const intTicks = (max: number) => {
		const stepSize = Math.max(1, Math.ceil(max / 4));
		return Array.from({ length: Math.floor(max / stepSize) + 1 }, (_, i) => i * stepSize);
	};
	const rangeHref = (range: string) => {
		const params = new URLSearchParams(page.url.search);
		params.set('range', range);
		return `${page.url.pathname}?${params}`;
	};
</script>

<svelte:head>
	<title>{t.title} | Nagi Space</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<main class="mx-auto flex max-w-4xl flex-col gap-8 px-4 py-8">
	<header class="flex flex-wrap items-baseline justify-between gap-2">
		<h1 class="text-xl font-bold text-strong">{t.title}</h1>
		<p class="text-sm text-muted">{t.updated(fmtNow.format(new Date(data.now)))}</p>
	</header>

	<section class="card flex flex-col gap-2 p-5" data-testid="ops-bot-now">
		<h2 class="text-sm font-semibold text-muted">{t.botNow}</h2>
		<div class="flex flex-wrap items-baseline gap-3">
			{#if data.current.status !== 'resting' && data.current.max !== undefined}
				<span class="text-4xl font-bold text-strong tabular-nums">
					{t.usedOf(data.current.used ?? 0, data.current.max)}
				</span>
			{/if}
			<span class="status" data-status={data.current.status}>{t.status[data.current.status]}</span>
		</div>
		{#if data.current.status === 'resting'}
			<p class="text-sm text-muted">{t.restingNote}</p>
		{/if}
	</section>

	<section class="flex flex-col gap-4" data-testid="ops-bot-history">
		<div class="flex flex-wrap items-center justify-between gap-3">
			<h2 class="text-lg font-bold text-strong">{t.botHistory}</h2>
			<nav aria-label={t.rangeLabel} class="flex gap-1">
				{#each RANGES as range (range)}
					<a
						href={rangeHref(range)}
						class="range"
						aria-current={usage.range === range ? 'page' : undefined}
						data-sveltekit-noscroll
					>
						{t.ranges[range]}
					</a>
				{/each}
			</nav>
		</div>

		<dl class="grid grid-cols-2 gap-3 sm:grid-cols-4">
			<div class="card tile">
				<dt>{t.peak}</dt>
				<dd>{usage.totals.peak}</dd>
			</div>
			<div class="card tile">
				<dt>{t.fullTime}</dt>
				<dd>{t.minutes(usage.totals.fullMinutes)}</dd>
			</div>
			<div class="card tile">
				<dt>{t.rejectedBotSpace}</dt>
				<dd>{t.count(usage.totals.rejectedBotSpace)}</dd>
			</div>
			<div class="card tile">
				<dt>{t.rejectedInvite}<span aria-hidden="true">*</span></dt>
				<dd>{t.count(usage.totals.rejectedInvite)}</dd>
			</div>
		</dl>
		<p class="text-xs text-muted">
			* {t.inviteNote}
			{t.recordedHours(usage.totals.recordedHours, usage.hours.length)}
		</p>

		<div class="card flex flex-col gap-2 p-4">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<h3 class="text-sm font-semibold text-strong">{t.usageChart}</h3>
				<ul class="legend">
					<li><span class="swatch" style:background="var(--series-1)"></span>{t.legendPeak}</li>
					<li><span class="swatch line"></span>{t.legendAverage}</li>
					<li><span class="swatch dashed"></span>{t.legendMax}</li>
					<li><span class="swatch hatch"></span>{t.legendNoRecord}</li>
				</ul>
			</div>
			<HourlyChart
				points={usagePoints}
				colors={['var(--series-1)']}
				yMax={maxSessions}
				yTicks={intTicks(maxSessions)}
				xTicks={usageTicks}
				label={t.usageChart}
			/>
		</div>

		<div class="card flex flex-col gap-2 p-4">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<h3 class="text-sm font-semibold text-strong">{t.fullChart}</h3>
				<ul class="legend">
					<li><span class="swatch" style:background="var(--series-1)"></span>{t.legendFull}</li>
					<li>
						<span class="swatch" style:background="var(--series-2)"></span>{t.legendResting}
					</li>
					<li><span class="swatch hatch"></span>{t.legendNoRecord}</li>
				</ul>
			</div>
			<HourlyChart
				points={fullPoints}
				colors={['var(--series-1)', 'var(--series-2)']}
				yMax={60}
				yTicks={[0, 30, 60]}
				yFormat={t.minuteTick}
				xTicks={usageTicks}
				label={t.fullChart}
				height={120}
			/>
		</div>

		<div class="card flex flex-col gap-2 p-4">
			<h3 class="text-sm font-semibold text-strong">{t.byHourAverage}</h3>
			<HourlyChart
				points={hourOfDayPoints}
				colors={['var(--series-1)']}
				yMax={maxSessions}
				yTicks={intTicks(maxSessions)}
				xTicks={hourTicks}
				label={t.byHourAverage}
				height={140}
			/>
			<details class="text-sm">
				<summary class="cursor-pointer text-muted">{t.showTable}</summary>
				<div class="mt-2 overflow-x-auto">
					<table class="w-full tabular-nums">
						<thead>
							<tr>
								<th>{t.hourOfDay}</th>
								<th>{t.average}</th>
								<th>{t.fullTotal}</th>
								<th>{t.rejected}</th>
							</tr>
						</thead>
						<tbody>
							{#each usage.byHourOfDay as b (b.hourOfDay)}
								<tr>
									<td>{t.hourLabel(b.hourOfDay)}</td>
									<td>{b.average === null ? t.noRecord : b.average.toFixed(2)}</td>
									<td>{t.minutes(b.fullMinutes)}</td>
									<td>{b.rejectedBotSpace} / {b.rejectedInvite}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			</details>
		</div>
	</section>

	<section class="flex flex-col gap-4" data-testid="ops-spaces">
		<h2 class="text-lg font-bold text-strong">{t.spacesTitle(data.spaces.days)}</h2>
		<dl class="grid grid-cols-2 gap-3 sm:grid-cols-4">
			<div class="card tile">
				<dt>{t.pair(t.kindPublic, t.opened)}</dt>
				<dd>{spaceTotals.publicOpened}</dd>
			</div>
			<div class="card tile">
				<dt>{t.pair(t.kindPublic, t.concurrentPeak)}</dt>
				<dd>{spaceTotals.publicPeak}</dd>
			</div>
			<div class="card tile">
				<dt>{t.pair(t.kindBot, t.opened)}</dt>
				<dd>{spaceTotals.botOpened}</dd>
			</div>
			<div class="card tile">
				<dt>{t.pair(t.kindBot, t.concurrentPeak)}</dt>
				<dd>{spaceTotals.botPeak}</dd>
			</div>
		</dl>

		<div class="card flex flex-col gap-2 p-4">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<h3 class="text-sm font-semibold text-strong">{t.concurrentChart}</h3>
				<ul class="legend">
					<li><span class="swatch" style:background="var(--series-1)"></span>{t.kindPublic}</li>
					<li><span class="swatch" style:background="var(--series-2)"></span>{t.kindBot}</li>
				</ul>
			</div>
			<HourlyChart
				points={spacePoints}
				colors={['var(--series-1)', 'var(--series-2)']}
				yMax={spaceMax}
				yTicks={intTicks(spaceMax)}
				xTicks={dayTicks(spaceHours, 7)}
				label={t.concurrentChart}
			/>
		</div>

		<div class="card flex flex-col gap-2 p-4">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<h3 class="text-sm font-semibold text-strong">{t.openedByHour}</h3>
				<ul class="legend">
					<li><span class="swatch" style:background="var(--series-1)"></span>{t.kindPublic}</li>
					<li><span class="swatch" style:background="var(--series-2)"></span>{t.kindBot}</li>
				</ul>
			</div>
			<HourlyChart
				points={openedPoints}
				colors={['var(--series-1)', 'var(--series-2)']}
				yMax={openedMax}
				yTicks={intTicks(openedMax)}
				xTicks={hourTicks}
				label={t.openedByHour}
				height={140}
			/>
		</div>
	</section>
</main>

<style>
	.tile {
		padding: 0.75rem 1rem;
	}
	.tile dt {
		font-size: 0.75rem;
		color: var(--text-muted);
	}
	.tile dd {
		margin-top: 0.25rem;
		font-size: 1.5rem;
		font-weight: 700;
		color: var(--text-strong);
		font-variant-numeric: tabular-nums;
	}
	.status {
		border-radius: 999px;
		padding: 0.125rem 0.625rem;
		font-size: 0.875rem;
		font-weight: 600;
		background: var(--surface-2);
		color: var(--text-strong);
	}
	.status[data-status='available'] {
		background: var(--accent-soft);
	}
	.status[data-status='busy'] {
		background: var(--danger-soft);
	}
	.range {
		border: 1px solid var(--line);
		border-radius: 999px;
		padding: 0.25rem 0.75rem;
		font-size: 0.875rem;
		color: var(--text);
	}
	.range[aria-current='page'] {
		border-color: var(--accent-strong);
		background: var(--accent-soft);
		color: var(--text-strong);
		font-weight: 600;
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
		font-size: 0.75rem;
		color: var(--text-muted);
	}
	.legend li {
		display: flex;
		align-items: center;
		gap: 0.375rem;
	}
	.swatch {
		display: inline-block;
		width: 0.75rem;
		height: 0.75rem;
		border-radius: 2px;
	}
	.swatch.line {
		height: 2px;
		background: var(--text-strong);
	}
	.swatch.dashed {
		height: 0;
		border-top: 2px dashed var(--text-muted);
	}
	.swatch.hatch {
		background: repeating-linear-gradient(45deg, var(--line-strong) 0 2px, transparent 2px 5px);
	}
	table th,
	table td {
		padding: 0.25rem 0.5rem;
		text-align: right;
		border-bottom: 1px solid var(--line);
	}
	table th:first-child,
	table td:first-child {
		text-align: left;
	}
	table th {
		font-weight: 600;
		color: var(--text-muted);
	}
</style>
