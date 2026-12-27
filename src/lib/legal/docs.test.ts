import { describe, expect, it } from 'vitest';
import { privacy } from './privacy.ts';
import { terms } from './terms.ts';

const text = (value: unknown): string => JSON.stringify(value);

describe('追加条項・追加プライバシーポリシー', () => {
	it('日本語と英語で章の数と ID がそろっている', () => {
		for (const doc of [terms, privacy]) {
			expect(doc.en.sections.map((s) => s.id)).toEqual(doc.ja.sections.map((s) => s.id));
		}
	});

	it('ポリシーは音声・字幕・コメントを保存しないと書き、終了後に残るのは開催情報と匿名の利用状況だけとする（LEGAL-02・OPS-03）', () => {
		const ja = text(privacy.ja);
		for (const word of [
			'声（録音',
			'字幕',
			'コメント',
			'Space が終わったあとに残るのは、開催情報と、だれのものか分からない botたんの利用状況の数値だけ',
			'botたんの利用状況の数値',
			'90日'
		]) {
			expect(ja).toContain(word);
		}
	});

	it('ポリシーは外部への送信先をすべて挙げる（LEGAL-02）', () => {
		const ja = text(privacy.ja);
		for (const name of [
			'LiveKit',
			'Cloudflare',
			'運営者の管理するサーバー',
			'PDS',
			'Wikipedia',
			'Tavily',
			'Exa'
		]) {
			expect(ja).toContain(name);
		}
		// 使わなくなった配信元を残さない
		for (const doc of [privacy.ja, privacy.en]) expect(text(doc)).not.toContain('Vercel');
	});
});
