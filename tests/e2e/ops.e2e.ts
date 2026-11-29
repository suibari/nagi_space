import { expect, test } from '@playwright/test';
import { e2eEnv } from '../../playwright.config.ts';
import { signIn } from './fixtures/session.ts';

const OPERATOR = 'did:plc:e2eoperator';

// OPS-01 運営者でない人・未ログインには 404
test('運営者でない人と未ログインの人には、利用状況のページが無いのと同じ 404 を返す', async ({
	browser
}) => {
	const anonymous = await browser.newContext({ locale: 'ja-JP' });
	const response = await (await anonymous.newPage()).goto('/ops');
	expect(response?.status()).toBe(404);
	await anonymous.close();

	const other = await browser.newContext({ locale: 'ja-JP' });
	await signIn(other, 'did:plc:e2enotoperator');
	const page = await other.newPage();
	expect((await page.goto('/ops'))?.status()).toBe(404);
	await expect(page.getByTestId('ops-bot-now')).toHaveCount(0);
	await other.close();
});

// OPS-01〜OPS-05 運営者が開く
test('運営者は botたんの使用数・推移・Space の開催数を見られる', async ({ browser }) => {
	// space-agent の通知1回分を、今の時の集計に足しておく
	await fetch(new URL('/rpc/bot_usage_sample', e2eEnv.DB_URL), {
		method: 'POST',
		headers: {
			'content-type': 'application/json',
			'content-profile': 'nagi_space',
			authorization: `Bearer ${e2eEnv.POSTGREST_JWT}`
		},
		body: JSON.stringify({ p_used: 1, p_max: 3 })
	});
	const context = await browser.newContext({ locale: 'ja-JP' });
	await signIn(context, OPERATOR);
	const page = await context.newPage();
	const response = await page.goto('/ops?range=24h');
	expect(response?.status()).toBe(200);
	expect(response?.headers()['x-robots-tag']).toBe('noindex, nofollow');
	expect(response?.headers()['cache-control']).toBe('no-store');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('利用状況');
	await expect(page.getByTestId('ops-bot-now')).toBeVisible();
	await expect(page.getByTestId('ops-bot-history')).toContainText('使用数の最大');
	await expect(page.getByRole('link', { name: '24時間' })).toHaveAttribute('aria-current', 'page');
	await expect(page.getByTestId('ops-spaces')).toContainText('過去30日');

	await page.getByRole('link', { name: '90日' }).click();
	await expect(page).toHaveURL(/range=90d/);
	await expect(page.getByRole('link', { name: '90日' })).toHaveAttribute('aria-current', 'page');
	await context.close();
});
