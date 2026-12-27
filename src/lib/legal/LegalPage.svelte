<script lang="ts">
	/** 追加条項・追加プライバシーポリシーの本文を描く（LEGAL-01〜03）。ログインしていなくても開ける。 */
	import { messages, type Locale } from '#lib/i18n/messages.ts';
	import { formatLegalDate } from './meta.ts';
	import type { Inline, LegalDoc } from './types.ts';

	let { doc, locale }: { doc: LegalDoc; locale: Locale } = $props();
	const t = $derived(messages[locale].legal);
</script>

{#snippet inline(content: Inline[])}
	{#each content as part, i (i)}
		{#if typeof part === 'string'}{part}{:else}<a
				href={part.href}
				target={part.href.startsWith('mailto:') ? undefined : '_blank'}
				rel="noopener noreferrer"
			>
				{part.text}
			</a>{/if}
	{/each}
{/snippet}

<svelte:head>
	<title>{doc.title} | Nagi Space</title>
</svelte:head>

<main class="legal">
	<h1>{doc.title}</h1>
	<p class="updated" data-testid="legal-updated">
		{t.lastUpdated(formatLegalDate(doc.updated, locale))}
	</p>
	<p class="intro">{@render inline(doc.intro)}</p>

	<nav aria-label={t.contents}>
		<h2 class="toc-title">{t.contents}</h2>
		<ol>
			{#each doc.sections as section (section.id)}
				<li><a href="#{section.id}">{section.title}</a></li>
			{/each}
		</ol>
	</nav>

	{#each doc.sections as section (section.id)}
		<section>
			<h2 id={section.id}>{section.title}</h2>
			{#each section.blocks as block, i (i)}
				{#if block.kind === 'p'}
					<p>{@render inline(block.content)}</p>
				{:else if block.kind === 'ul'}
					<ul>
						{#each block.items as item, j (j)}
							<li>{@render inline(item)}</li>
						{/each}
					</ul>
				{:else}
					<div class="table-wrap">
						<table>
							<thead>
								<tr>
									{#each block.head as cell (cell)}<th scope="col">{cell}</th>{/each}
								</tr>
							</thead>
							<tbody>
								{#each block.rows as row, j (j)}
									<tr>
										{#each row as cell, k (k)}<td>{cell}</td>{/each}
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				{/if}
			{/each}
		</section>
	{/each}
</main>

<style>
	.legal {
		max-inline-size: 760px;
		margin-inline: auto;
		padding: 32px 16px 64px;
		color: var(--text);
		line-height: 1.8;
	}
	h1 {
		color: var(--text-strong);
		font-size: clamp(1.4rem, 4vw, 1.8rem);
		font-weight: 800;
		line-height: 1.4;
	}
	.updated {
		margin-block-start: 8px;
		color: var(--text-muted);
		font-size: 0.875rem;
	}
	.intro {
		margin-block-start: 20px;
		padding: 16px;
		border-radius: var(--radius-md);
		background: var(--surface-2);
	}
	nav {
		margin-block-start: 24px;
	}
	.toc-title {
		font-size: 1rem;
	}
	nav ol {
		margin-block-start: 8px;
		padding-inline-start: 0;
		list-style: none;
	}
	section {
		margin-block-start: 32px;
	}
	h2 {
		color: var(--text-strong);
		font-size: 1.15rem;
		font-weight: 800;
		scroll-margin-block-start: 72px;
	}
	section p,
	section ul,
	.table-wrap {
		margin-block-start: 12px;
	}
	section ul {
		padding-inline-start: 1.25em;
		list-style: disc;
	}
	section li + li {
		margin-block-start: 6px;
	}
	a {
		color: var(--accent-strong);
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 2px;
		overflow-wrap: anywhere;
	}
	.table-wrap {
		overflow-x: auto;
	}
	table {
		inline-size: 100%;
		border-collapse: collapse;
		font-size: 0.9rem;
	}
	th,
	td {
		padding: 8px 10px;
		border: 1px solid var(--line);
		text-align: start;
		vertical-align: top;
	}
	th {
		background: var(--surface-2);
		color: var(--text-strong);
		font-weight: 700;
		white-space: nowrap;
	}
</style>
