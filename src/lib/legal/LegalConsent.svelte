<script lang="ts">
	/** ログインの操作の近くに置く同意の一文（LEGAL-04）。リンクは新しいタブで開き、元の画面を残す。 */
	import { messages, type Locale } from '#lib/i18n/messages.ts';

	let { locale }: { locale: Locale } = $props();
	const t = $derived(messages[locale].legal);
</script>

<p class="consent" data-testid="legal-consent">
	{t.consent.before}<a href="/terms" target="_blank" rel="noopener">{t.terms}</a>{t.consent
		.between}<a href="/privacy" target="_blank" rel="noopener">{t.privacy}</a>{t.consent.after}
</p>

<style>
	.consent {
		color: var(--text-muted);
		font-size: 0.8rem;
		line-height: 1.7;
	}
	a {
		color: var(--accent-strong);
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 2px;
	}
</style>
