export function keepScreenAwake(
	page: Pick<Document, 'visibilityState' | 'addEventListener' | 'removeEventListener'> = document,
	wakeLock: WakeLock | undefined = navigator.wakeLock
): (() => void) | undefined {
	if (!wakeLock) return;

	let lock: WakeLockSentinel | undefined;
	let requestVersion = 0;
	const release = () => {
		requestVersion += 1;
		void lock?.release().catch(() => {});
		lock = undefined;
	};
	const update = () => {
		if (page.visibilityState !== 'visible') {
			release();
			return;
		}
		if (lock && !lock.released) return;

		const version = ++requestVersion;
		void wakeLock
			.request('screen')
			.then((acquired) => {
				if (version !== requestVersion || page.visibilityState !== 'visible') {
					return acquired.release();
				}
				lock = acquired;
			})
			.catch(() => {});
	};

	page.addEventListener('visibilitychange', update);
	update();
	return () => {
		page.removeEventListener('visibilitychange', update);
		release();
	};
}
