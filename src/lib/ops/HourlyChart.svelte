<script lang="ts">
	/**
	 * 利用状況のページの棒グラフ（design D6）。積み上げの棒・平均などの線・上限の破線を1本の軸で描く。
	 * 最初の系列が null の位置は「記録なし」として網掛けにし、0 と区別する（OPS-04）。
	 */
	export type ChartPoint = {
		stacks: Array<number | null>;
		line?: number | null;
		ceiling?: number | null;
		/** 棒に重ねたときに出す説明 */
		tip: string;
	};

	type Props = {
		points: ChartPoint[];
		/** 系列ごとの色（CSS の値） */
		colors: string[];
		lineColor?: string;
		yMax: number;
		yTicks: number[];
		yFormat?: (value: number) => string;
		xTicks: Array<{ index: number; label: string }>;
		label: string;
		height?: number;
	};

	let {
		points,
		colors,
		lineColor = 'var(--text-strong)',
		yMax,
		yTicks,
		yFormat = String,
		xTicks,
		label,
		height = 160
	}: Props = $props();

	let width = $state(640);
	let hover = $state<number | undefined>();
	const pad = { top: 8, right: 8, bottom: 22, left: 36 };
	const plotW = $derived(Math.max(1, width - pad.left - pad.right));
	const plotH = $derived(height - pad.top - pad.bottom);
	const step = $derived(plotW / Math.max(1, points.length));
	const gap = $derived(step >= 6 ? 2 : 0);
	const y = (value: number) => pad.top + plotH - (Math.min(value, yMax) / yMax) * plotH;
	const x = (index: number) => pad.left + index * step;
	const patternId = `nodata-${Math.random().toString(36).slice(2)}`;

	function path(values: Array<number | null | undefined>, stepped: boolean): string {
		let d = '';
		let open = false;
		values.forEach((value, i) => {
			if (value == null) {
				open = false;
				return;
			}
			const left = x(i);
			const right = x(i + 1);
			const yy = y(value);
			if (stepped) {
				d += `${open ? 'L' : 'M'}${left},${yy}L${right},${yy}`;
			} else {
				d += `${open ? 'L' : 'M'}${left + step / 2},${yy}`;
			}
			open = true;
		});
		return d;
	}

	const linePath = $derived(
		path(
			points.map((p) => p.line),
			false
		)
	);
	const ceilingPath = $derived(
		path(
			points.map((p) => p.ceiling),
			true
		)
	);
</script>

<div class="relative" bind:clientWidth={width}>
	<svg {width} {height} role="img" aria-label={label} class="block overflow-visible">
		<defs>
			<pattern
				id={patternId}
				width="6"
				height="6"
				patternUnits="userSpaceOnUse"
				patternTransform="rotate(45)"
			>
				<line x1="0" y1="0" x2="0" y2="6" stroke="var(--line-strong)" stroke-width="2" />
			</pattern>
		</defs>
		{#each yTicks as tick (tick)}
			<line
				x1={pad.left}
				x2={pad.left + plotW}
				y1={y(tick)}
				y2={y(tick)}
				stroke="var(--line)"
				stroke-width="1"
			/>
			<text
				x={pad.left - 6}
				y={y(tick)}
				dy="0.32em"
				text-anchor="end"
				class="fill-[var(--text-muted)] text-[11px]"
			>
				{yFormat(tick)}
			</text>
		{/each}
		{#each points as point, i (i)}
			{#if point.stacks[0] === null}
				<rect
					x={x(i)}
					y={pad.top}
					width={step}
					height={plotH}
					fill="url(#{patternId})"
					opacity="0.5"
				/>
			{:else}
				{@const tops = point.stacks.reduce<number[]>(
					(acc, value) => [...acc, (acc.at(-1) ?? 0) + (value ?? 0)],
					[]
				)}
				{#each point.stacks as value, s (s)}
					{#if value}
						{@const top = y(tops[s])}
						{@const bottom = y(tops[s] - value)}
						<rect
							x={x(i) + gap / 2}
							y={top}
							width={Math.max(0.5, step - gap)}
							height={Math.max(0, bottom - top - (s > 0 && gap ? 1 : 0))}
							rx={step >= 8 ? 2 : 0}
							fill={colors[s]}
							opacity={hover === undefined || hover === i ? 1 : 0.55}
						/>
					{/if}
				{/each}
			{/if}
		{/each}
		{#if ceilingPath}
			<path
				d={ceilingPath}
				fill="none"
				stroke="var(--text-muted)"
				stroke-width="1.5"
				stroke-dasharray="4 3"
			/>
		{/if}
		{#if linePath}
			<path d={linePath} fill="none" stroke={lineColor} stroke-width="2" stroke-linejoin="round" />
		{/if}
		<line
			x1={pad.left}
			x2={pad.left + plotW}
			y1={pad.top + plotH}
			y2={pad.top + plotH}
			stroke="var(--line-strong)"
		/>
		{#each xTicks as tick (tick.index)}
			<text
				x={x(tick.index)}
				y={height - 6}
				text-anchor="start"
				class="fill-[var(--text-muted)] text-[11px]"
			>
				{tick.label}
			</text>
		{/each}
		{#each points as point, i (i)}
			<rect
				x={x(i)}
				y={pad.top}
				width={step}
				height={plotH}
				fill="transparent"
				role="presentation"
				onpointerenter={() => (hover = i)}
				onpointerleave={() => (hover = undefined)}
			>
				<title>{point.tip}</title>
			</rect>
		{/each}
	</svg>
	{#if hover !== undefined && points[hover]}
		<div
			class="pointer-events-none absolute top-0 rounded-md border border-[var(--line)] bg-[var(--surface-1)] px-2 py-1 text-xs whitespace-nowrap text-strong shadow-sm"
			style:left="{Math.min(Math.max(x(hover) + step / 2, 80), width - 80)}px"
			style:transform="translate(-50%, -110%)"
		>
			{points[hover].tip}
		</div>
	{/if}
</div>
