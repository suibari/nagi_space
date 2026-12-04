<script lang="ts">
	/** 絵文字1つのボタン。横長のカスタム絵文字は高さを揃えて幅を伸ばす（REACT-01）。 */
	import Spinner from '#lib/ui/Spinner.svelte';
	import { choiceKey, type EmojiChoice } from './types.ts';

	let {
		choice,
		pendingKey,
		onpick
	}: {
		choice: EmojiChoice;
		/** 送っている絵文字（スピナーを重ねる。LOOK-08） */
		pendingKey?: string;
		onpick: () => void;
	} = $props();
	const label = $derived(
		choice.kind === 'unicode' ? choice.emoji : (choice.emoji.alt ?? choice.emoji.name)
	);
</script>

<button
	type="button"
	class="emoji-button relative flex h-11 min-w-11 shrink-0 items-center justify-center rounded-md px-1 text-2xl hover:bg-surface-2 disabled:cursor-progress"
	title={label}
	aria-label={label}
	aria-busy={pendingKey === choiceKey(choice) ? 'true' : undefined}
	disabled={pendingKey !== undefined}
	data-emoji={choiceKey(choice)}
	onclick={onpick}
>
	{#if pendingKey === choiceKey(choice)}
		<span
			class="absolute inset-0 flex items-center justify-center rounded-md bg-overlay text-accent-strong"
		>
			<Spinner size="sm" decorative />
		</span>
	{/if}
	{#if choice.kind === 'unicode'}
		{choice.emoji}
	{:else}
		<img src={choice.emoji.url} alt="" class="custom" loading="lazy" />
	{/if}
</button>

<style>
	.custom {
		block-size: 28px;
		inline-size: auto;
		max-inline-size: 88px;
		object-fit: contain;
	}
</style>
