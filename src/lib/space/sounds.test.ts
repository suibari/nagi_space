import { describe, expect, it } from 'vitest';
import { JoinFilter, SoundPlayer, readSoundsEnabled, writeSoundsEnabled } from './sounds';

function memoryStorage() {
	const data = new Map<string, string>();
	return {
		getItem: (key: string) => data.get(key) ?? null,
		setItem: (key: string, value: string) => void data.set(key, value),
		removeItem: (key: string) => void data.delete(key)
	};
}

describe('SoundPlayer（SOUND-02・03）', () => {
	const setup = (enabled = true) => {
		const clock = { value: 0 };
		const played: string[] = [];
		const player = new SoundPlayer({
			enabled,
			now: () => clock.value,
			createContext: () => undefined,
			onPlay: (kind) => played.push(kind)
		});
		return { clock, played, player };
	};

	it('オフのときは鳴らさない', () => {
		const { player, played } = setup(false);
		expect(player.play('comment')).toBe(false);
		expect(played).toEqual([]);
	});

	it('同じ種類は2秒に1回まで、種類が違えば鳴らす', () => {
		const { player, played, clock } = setup();
		expect(player.play('reaction')).toBe(true);
		clock.value = 1000;
		expect(player.play('reaction')).toBe(false);
		expect(player.play('comment')).toBe(true);
		clock.value = 2000;
		expect(player.play('reaction')).toBe(true);
		expect(played).toEqual(['reaction', 'comment', 'reaction']);
	});

	it('AudioContext を作れない環境でも例外を出さない', () => {
		const player = new SoundPlayer({
			enabled: true,
			createContext: () => {
				throw new Error('not allowed');
			}
		});
		expect(() => player.unlock()).not.toThrow();
		expect(() => player.play('join')).not.toThrow();
	});
});

describe('効果音のオン・オフの記憶（SOUND-03）', () => {
	it('初期はオンで、オフにすると次も読める', () => {
		const storage = memoryStorage();
		expect(readSoundsEnabled(storage)).toBe(true);
		writeSoundsEnabled(storage, false);
		expect(readSoundsEnabled(storage)).toBe(false);
		writeSoundsEnabled(storage, true);
		expect(readSoundsEnabled(storage)).toBe(true);
	});

	it('記憶できない環境ではオンとして扱い、書き込みの失敗も無視する', () => {
		const broken = {
			getItem: () => {
				throw new Error('blocked');
			},
			setItem: () => {
				throw new Error('blocked');
			},
			removeItem: () => {
				throw new Error('blocked');
			}
		};
		expect(readSoundsEnabled(broken)).toBe(true);
		expect(() => writeSoundsEnabled(broken, false)).not.toThrow();
		expect(readSoundsEnabled(undefined)).toBe(true);
	});
});

describe('JoinFilter（SOUND-02）', () => {
	it('接続が済む前の参加者と字幕の space-agent では鳴らさない', () => {
		const filter = new JoinFilter(() => 0);
		expect(filter.shouldSound('did:plc:a')).toBe(false);
		filter.ready();
		expect(filter.shouldSound('agent:captions')).toBe(false);
		expect(filter.shouldSound('did:plc:b')).toBe(true);
		expect(filter.shouldSound('bot:bot-tan')).toBe(true);
	});

	it('30秒以内に戻った同じ人では鳴らさず、それより後なら鳴らす', () => {
		const clock = { value: 0 };
		const filter = new JoinFilter(() => clock.value);
		filter.ready();
		filter.left('did:plc:a');
		clock.value = 10_000;
		expect(filter.shouldSound('did:plc:a')).toBe(false);
		filter.left('did:plc:a');
		clock.value = 50_000;
		expect(filter.shouldSound('did:plc:a')).toBe(true);
	});
});
