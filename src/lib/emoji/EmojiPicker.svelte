<script lang="ts">
	import { messages, type Locale } from '#lib/i18n/messages.ts';
	import EmojiButton from './EmojiButton.svelte';
	import { choiceKey, type CustomEmoji, type EmojiChoice } from './types.ts';
	import { loadUnicodeEmojiIndex, searchUnicodeEmojis } from './unicodeSearch.ts';

	let {
		locale,
		favorites,
		recent,
		onpick,
		pendingKey
	}: {
		locale: Locale;
		/** Nagi と同期しているお気に入り（REACT-02） */
		favorites: EmojiChoice[];
		recent: EmojiChoice[];
		onpick: (choice: EmojiChoice) => void;
		/** 送っている絵文字（スピナーを重ねる。LOOK-08） */
		pendingKey?: string;
	} = $props();
	const t = $derived(messages[locale].space.emoji);

	type UnicodeHit = { emoji: string; label: string };

	let query = $state('');
	let custom = $state<CustomEmoji[]>([]);
	let unicode = $state<UnicodeHit[]>([]);

	// 入力が止まってから、Nagi と同じ意味検索を AppView に頼む。カスタム絵文字を Unicode 絵文字より先に並べる（REACT-02）。
	// AppView が Unicode を返さなければ（届かないなど）、手元の名前一致で探す。
	$effect(() => {
		const q = query.trim();
		if (!q) {
			custom = [];
			unicode = [];
			return;
		}
		let stale = false;
		const timer = setTimeout(async () => {
			const response = await fetch(`/emoji/search?q=${encodeURIComponent(q)}`).catch(
				() => undefined
			);
			const body = response?.ok
				? ((await response.json()) as { custom: CustomEmoji[]; unicode?: UnicodeHit[] })
				: { custom: [] };
			const hits =
				body.unicode ??
				(await loadUnicodeEmojiIndex(locale)
					.then((index) => searchUnicodeEmojis(index, q, 40))
					.catch(() => []));
			if (stale) return;
			custom = body.custom;
			unicode = hits.map((hit) => ({ emoji: hit.emoji, label: hit.label }));
		}, 250);
		return () => {
			stale = true;
			clearTimeout(timer);
		};
	});
</script>

{#snippet group(title: string, choices: EmojiChoice[])}
	{#if choices.length}
		<h4 class="mt-3 mb-1 text-xs font-semibold text-muted">{title}</h4>
		<div class="flex flex-wrap">
			{#each choices as choice (choiceKey(choice))}
				<EmojiButton {choice} {pendingKey} onpick={() => onpick(choice)} />
			{/each}
		</div>
	{/if}
{/snippet}

<section class="w-full" data-testid="emoji-picker">
	<input
		type="search"
		bind:value={query}
		placeholder={t.search}
		aria-label={t.search}
		class="field"
	/>
	<div class="mt-2 max-h-[40dvh] overflow-y-auto">
		{#if query.trim()}
			{@render group(
				t.custom,
				custom.map((emoji) => ({ kind: 'custom', emoji }))
			)}
			{@render group(
				t.unicode,
				unicode.map((item) => ({ kind: 'unicode', emoji: item.emoji }))
			)}
			{#if !custom.length && !unicode.length}<p class="p-2 text-sm">{t.none}</p>{/if}
		{:else}
			{@render group(t.favorites, favorites)}
			{@render group(t.recent, recent)}
			{@render group(
				t.unicode,
				['👏', '😂', '🥰', '🎉', '🙌', '💯', '🔥', '👀'].map((emoji) => ({
					kind: 'unicode',
					emoji
				}))
			)}
		{/if}
	</div>
</section>
