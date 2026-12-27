/** 文中のリンク。外部のページは新しいタブで開く。 */
export type Inline = string | { text: string; href: string };

export type LegalBlock =
	| { kind: 'p'; content: Inline[] }
	| { kind: 'ul'; items: Inline[][] }
	| { kind: 'table'; head: string[]; rows: string[][] };

export type LegalSection = { id: string; title: string; blocks: LegalBlock[] };

export type LegalDoc = {
	title: string;
	/** 最終更新日（YYYY-MM-DD、LEGAL-03） */
	updated: string;
	/** 冒頭の、Nagi 本体の規約との関係（LEGAL-03） */
	intro: Inline[];
	sections: LegalSection[];
};

export const p = (...content: Inline[]): LegalBlock => ({ kind: 'p', content });
export const ul = (...items: (Inline | Inline[])[]): LegalBlock => ({
	kind: 'ul',
	items: items.map((item) => (Array.isArray(item) ? item : [item]))
});
export const link = (text: string, href: string): Inline => ({ text, href });
