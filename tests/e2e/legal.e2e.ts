import { expect, test } from '@playwright/test';
import { cleanup, createSpace, openAs } from './fixtures/space.ts';

// LEGAL-01・LEGAL-02 未ログインで開く / 英語で開く
test('未ログインでも追加条項と追加プライバシーポリシーを開ける', async ({ browser }) => {
	const ja = await browser.newContext({ locale: 'ja-JP' });
	const page = await ja.newPage();
	await page.goto('/terms');
	await expect(page).toHaveURL(/\/terms$/);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nagi Space 追加条項');
	await page.goto('/privacy');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText(
		'Nagi Space 追加プライバシーポリシー'
	);
	await ja.close();

	const en = await browser.newContext({ locale: 'en-US' });
	const enPage = await en.newPage();
	await enPage.goto('/terms');
	await expect(enPage.getByRole('heading', { level: 1 })).toHaveText(
		'Nagi Space Supplementary Terms'
	);
	await en.close();
});

// LEGAL-04 ログイン画面から規約を開く
test('ログイン画面の同意の一文から、追加条項が新しいタブで開き、ログイン画面は残る', async ({
	browser
}) => {
	const context = await browser.newContext({ locale: 'ja-JP' });
	const page = await context.newPage();
	await page.goto('/login');
	const consent = page.getByTestId('legal-consent');
	await expect(consent).toContainText('同意したものとみなします');
	const [tab] = await Promise.all([
		context.waitForEvent('page'),
		consent.getByRole('link', { name: '利用規約' }).click()
	]);
	await tab.waitForLoadState();
	await expect(tab).toHaveURL(/\/terms$/);
	await expect(page).toHaveURL(/\/login/);

	await page.goto('/');
	await expect(page.getByTestId('legal-consent')).toBeVisible();
	await context.close();
});

// LEGAL-04 入室中にヘルプから開く
test('入室中にヘルプからプライバシーポリシーを開いても、音声の接続は続く', async ({ browser }) => {
	const host = await openAs(browser);
	await createSpace(host.page, '規約');
	const state = host.page.getByTestId('connection-state');
	await expect(state).toHaveText('接続しました', { timeout: 15000 });
	await host.page.getByRole('button', { name: 'ヘルプ' }).click();
	const dialog = host.page.getByRole('dialog', { name: 'Nagi Space の使い方' });
	const [tab] = await Promise.all([
		host.page.context().waitForEvent('page'),
		dialog.getByRole('link', { name: 'プライバシーポリシー' }).click()
	]);
	await tab.waitForLoadState();
	await expect(tab).toHaveURL(/\/privacy$/);
	await expect(state).toHaveText('接続しました');
	await cleanup(host.did);
});
