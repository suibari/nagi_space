import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import {
	cleanup,
	createSpace,
	openAs,
	resetBotCapacity,
	setBotCapacity
} from './fixtures/space.ts';

const connected = { timeout: 15000 };

/** 鳴らす判断（SOUND_EVENT）を記録する。音そのものはテストでは聞かない */
async function recordSounds(context: BrowserContext) {
	await context.addInitScript(() => {
		const sounds: string[] = [];
		(window as unknown as { __sounds: string[] }).__sounds = sounds;
		document.addEventListener('nagi-space:sound', (event) =>
			sounds.push((event as CustomEvent<string>).detail)
		);
	});
}

const soundsOf = (page: Page) =>
	page.evaluate(() => (window as unknown as { __sounds: string[] }).__sounds);

async function join(page: Page, path: string) {
	await page.goto(path);
	await expect(page.getByTestId('connection-state')).toHaveText('接続しました', connected);
}

// SOUND-01・SOUND-02
test('入室・参加希望・承認・コメントの音を、聞く人を分けて鳴らし、自分の操作では鳴らさない', async ({
	browser
}) => {
	const host = await openAs(browser);
	await recordSounds(host.context);
	const path = await createSpace(host.page, 'こうかおん');
	await expect(host.page.getByTestId('connection-state')).toHaveText('接続しました', connected);
	const listener = await openAs(browser);
	await recordSounds(listener.context);
	await join(listener.page, path);

	// 入室：すでにいたホストの画面で鳴り、入った本人の画面では鳴らない
	await expect.poll(() => soundsOf(host.page), connected).toContain('join');
	expect(await soundsOf(listener.page)).not.toContain('join');

	// 参加希望：ホストにだけ
	await listener.page.getByRole('button', { name: '発話をリクエスト' }).click();
	await expect.poll(() => soundsOf(host.page), connected).toContain('request');
	expect(await soundsOf(listener.page)).not.toContain('request');

	// 承認：本人にだけ
	const request = host.page.getByTestId('requests').locator(`li[data-did="${listener.did}"]`);
	await request.getByRole('button', { name: '承認する' }).click();
	await expect.poll(() => soundsOf(listener.page), connected).toContain('offer');
	expect(await soundsOf(host.page)).not.toContain('offer');

	// コメント：送った人以外に
	await listener.page.getByRole('button', { name: 'リアクション' }).click();
	await listener.page.getByLabel('コメント', { exact: true }).fill('きこえる');
	await listener.page.getByTestId('comment-form').getByRole('button', { name: '送る' }).click();
	await expect.poll(() => soundsOf(host.page), connected).toContain('comment');
	await expect(listener.page.getByText('きこえる').first()).toBeVisible();
	expect(await soundsOf(listener.page)).not.toContain('comment');
	await cleanup(host.did, listener.did);
});

// SOUND-03
test('効果音をオフにすると鳴らさず、再読み込みしてもオフのまま', async ({ browser }) => {
	const host = await openAs(browser);
	await recordSounds(host.context);
	const path = await createSpace(host.page, 'おとをけす');
	await expect(host.page.getByTestId('connection-state')).toHaveText('接続しました', connected);
	const toggle = host.page.getByRole('button', { name: '効果音' });
	await expect(toggle).toHaveAttribute('aria-pressed', 'true');
	await toggle.click();
	await expect(toggle).toHaveAttribute('aria-pressed', 'false');

	await host.page.reload();
	await expect(host.page.getByTestId('connection-state')).toHaveText('接続しました', connected);
	await expect(host.page.getByRole('button', { name: '効果音' })).toHaveAttribute(
		'aria-pressed',
		'false'
	);

	const listener = await openAs(browser);
	await join(listener.page, path);
	await expect(
		host.page.locator('[data-testid="participants"] li[data-role="listener"]')
	).toHaveCount(1, connected);
	expect(await soundsOf(host.page)).toEqual([]);
	await cleanup(host.did, listener.did);
});

// SOUND-01 botたんSpace
test('botたんSpaceには効果音の切り替えを出さない', async ({ browser }) => {
	test.setTimeout(60_000);
	await setBotCapacity(2);
	const host = await openAs(browser);
	await host.page.goto('/spaces/new');
	await host.page.getByLabel('botたんSpace').check();
	await host.page.getByRole('button', { name: '開始する' }).click();
	await expect(host.page.getByTestId('connection-state')).toHaveText('接続しました', connected);
	await expect(host.page.getByTestId('sound-toggle')).toHaveCount(0);
	await cleanup(host.did);
	await resetBotCapacity();
});
