/**
 * ページごとの最終更新日（LEGAL-03）。そのページの本文を実質的に変えたときだけ、公開日に改める。
 */
export const TERMS_LAST_UPDATED = '2026-11-29';
export const PRIVACY_LAST_UPDATED = '2026-12-27';

export const CONTACT_EMAIL = 'contact@suibari.com';
export const CONTACT_SITE = 'https://suibari.com';

export const NAGI_TERMS_URL = 'https://nagi.suibari.com/terms';
export const NAGI_PRIVACY_URL = 'https://nagi.suibari.com/privacy';

export function formatLegalDate(date: string, locale: 'ja' | 'en'): string {
	const [year, month, day] = date.split('-').map(Number);
	if (locale === 'ja') return `${year}年${month}月${day}日`;
	return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('en-US', {
		year: 'numeric',
		month: 'long',
		day: 'numeric',
		timeZone: 'UTC'
	});
}
