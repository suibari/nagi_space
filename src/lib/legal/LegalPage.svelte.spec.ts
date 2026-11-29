import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import LegalPage from './LegalPage.svelte';
import LegalConsent from './LegalConsent.svelte';
import { NAGI_PRIVACY_URL, NAGI_TERMS_URL } from './meta.ts';
import { privacy } from './privacy.ts';
import { terms } from './terms.ts';

describe('LegalPage', () => {
	it('追加条項に Nagi の規約へのリンクと最終更新日を出す（LEGAL-01・LEGAL-03）', async () => {
		render(LegalPage, { doc: terms.ja, locale: 'ja' });
		await expect
			.element(page.getByRole('heading', { level: 1 }))
			.toHaveTextContent('Nagi Space 追加条項');
		await expect
			.element(page.getByRole('link', { name: 'Nagi の利用規約' }))
			.toHaveAttribute('href', NAGI_TERMS_URL);
		await expect
			.element(page.getByTestId('legal-updated'))
			.toHaveTextContent('最終更新日：2026年11月29日');
		await expect.element(page.getByRole('heading', { name: '3. 禁止事項' })).toBeVisible();
	});

	it('追加プライバシーポリシーを英語で出す（LEGAL-02・LOOK-06）', async () => {
		render(LegalPage, { doc: privacy.en, locale: 'en' });
		await expect
			.element(page.getByRole('heading', { level: 1 }))
			.toHaveTextContent('Nagi Space Supplementary Privacy Policy');
		await expect
			.element(page.getByRole('link', { name: 'Nagi Privacy Policy' }))
			.toHaveAttribute('href', NAGI_PRIVACY_URL);
		await expect
			.element(page.getByTestId('legal-updated'))
			.toHaveTextContent('Last updated: November 29, 2026');
	});

	it('外部のリンクは新しいタブで開く', async () => {
		render(LegalPage, { doc: terms.ja, locale: 'ja' });
		await expect
			.element(page.getByRole('link', { name: 'Nagi の利用規約' }))
			.toHaveAttribute('target', '_blank');
	});
});

describe('LegalConsent', () => {
	it('同意の一文に両ページへのリンクを新しいタブで置く（LEGAL-04）', async () => {
		render(LegalConsent, { locale: 'ja' });
		const consent = page.getByTestId('legal-consent');
		await expect.element(consent).toBeVisible();
		expect(consent.element().textContent).toContain('同意したものとみなします');
		const termsLink = page.getByRole('link', { name: '利用規約' });
		await expect.element(termsLink).toHaveAttribute('href', '/terms');
		await expect.element(termsLink).toHaveAttribute('target', '_blank');
		await expect
			.element(page.getByRole('link', { name: 'プライバシーポリシー' }))
			.toHaveAttribute('href', '/privacy');
	});
});
