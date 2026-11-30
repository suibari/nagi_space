import { describe, expect, it, vi } from 'vitest';
import { keepScreenAwake } from './screenWakeLock.ts';

class TestPage extends EventTarget {
	constructor(public visibilityState: DocumentVisibilityState) {
		super();
	}

	show(visibilityState: DocumentVisibilityState) {
		this.visibilityState = visibilityState;
		this.dispatchEvent(new Event('visibilitychange'));
	}
}

function mockLock() {
	return Object.assign(new EventTarget(), {
		type: 'screen' as const,
		released: false,
		onrelease: null,
		release: vi.fn(async () => {})
	});
}

describe('keepScreenAwake', () => {
	it('表示中だけ取得し、非表示と終了で解除する', async () => {
		const page = new TestPage('hidden');
		const first = mockLock();
		const second = mockLock();
		const request = vi.fn().mockResolvedValueOnce(first).mockResolvedValueOnce(second);
		const stop = keepScreenAwake(page, { request });
		expect(request).not.toHaveBeenCalled();

		page.show('visible');
		await Promise.resolve();
		expect(request).toHaveBeenCalledWith('screen');
		page.show('hidden');
		expect(first.release).toHaveBeenCalledOnce();

		page.show('visible');
		await Promise.resolve();
		expect(request).toHaveBeenCalledTimes(2);
		stop?.();
		expect(second.release).toHaveBeenCalledOnce();
	});

	it('画面を離れたあとに取得したロックも解除する', async () => {
		const page = new TestPage('visible');
		const lock = mockLock();
		const { promise, resolve } = Promise.withResolvers<WakeLockSentinel>();
		const request = vi.fn().mockReturnValue(promise);
		const stop = keepScreenAwake(page, { request });
		stop?.();
		resolve(lock);
		await promise;
		expect(lock.release).toHaveBeenCalledOnce();
		page.show('visible');
		expect(request).toHaveBeenCalledOnce();
	});

	it('拒否されたら画面に戻るまで再試行しない', async () => {
		const page = new TestPage('visible');
		const lock = mockLock();
		const request = vi
			.fn()
			.mockRejectedValueOnce(new Error('NotAllowedError'))
			.mockResolvedValue(lock);
		const stop = keepScreenAwake(page, { request });
		await Promise.resolve();
		expect(request).toHaveBeenCalledOnce();

		page.show('hidden');
		page.show('visible');
		await Promise.resolve();
		expect(request).toHaveBeenCalledTimes(2);
		stop?.();
		expect(lock.release).toHaveBeenCalledOnce();
	});
});
