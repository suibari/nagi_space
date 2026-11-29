import { expect, test, type Page } from '@playwright/test';
import { cleanup, createSpace, openAs } from './fixtures/space.ts';

const connected = { timeout: 15000 };

async function join(page: Page, path: string) {
	await page.goto(path);
	await expect(page.getByTestId('connection-state')).toHaveText('接続しました', connected);
}

// PART-11・PART-12
test('ホストが参加希望を止めるとリクエストが取り下げられ、聴衆は押せず、招待はできる', async ({
	browser
}) => {
	const host = await openAs(browser);
	const path = await createSpace(host.page, 'うけつけ');
	await expect(host.page.getByTestId('connection-state')).toHaveText('接続しました', connected);
	const listener = await openAs(browser);
	await join(listener.page, path);

	await listener.page.getByRole('button', { name: '発話をリクエスト' }).click();
	await expect(listener.page.getByText('ホストの承認を待っています。')).toBeVisible();
	await expect(
		host.page.getByTestId('requests').locator(`li[data-did="${listener.did}"]`)
	).toBeVisible(connected);

	const toggle = host.page.getByRole('switch', { name: '参加希望を受け付ける' });
	await expect(toggle).toBeChecked();
	await toggle.click();
	await expect(toggle).not.toBeChecked();

	// 取り下げ：ホストの一覧が空になり、本人の画面は待機中から戻る
	await expect(host.page.getByTestId('requests')).toHaveText(
		'いまリクエストはありません。',
		connected
	);
	await expect(listener.page.getByText('ホストの承認を待っています。')).toHaveCount(0, connected);
	await expect(listener.page.getByTestId('requests-closed')).toHaveText(
		'今は参加希望を受け付けていません。'
	);
	await expect(
		listener.page.getByRole('button', { name: '今は参加希望を受け付けていません。' })
	).toBeDisabled();

	// API を直接呼んでも断る
	const direct = await listener.page.request.post(`${path}/stage`, {
		headers: { origin: new URL(listener.page.url()).origin },
		data: { action: 'request' }
	});
	expect(direct.status()).toBe(409);
	expect(await direct.json()).toEqual({ error: 'requestsClosed' });

	// 聴衆は切り替えられない
	const forbidden = await listener.page.request.post(`${path}/stage`, {
		headers: { origin: new URL(listener.page.url()).origin },
		data: { action: 'openRequests' }
	});
	expect(forbidden.status()).toBe(403);

	// 招待はできる
	await host.page
		.getByTestId('host-participants')
		.locator(`li[data-did="${listener.did}"]`)
		.getByRole('button', { name: '招待する' })
		.click();
	await expect(listener.page.getByTestId('invited')).toBeVisible(connected);
	await listener.page.getByRole('button', { name: '断る' }).click();

	// 受け付けるに戻すと、また押せる
	await toggle.click();
	await expect(toggle).toBeChecked();
	await expect(listener.page.getByRole('button', { name: '発話をリクエスト' })).toBeEnabled(
		connected
	);
	await cleanup(host.did, listener.did);
});
