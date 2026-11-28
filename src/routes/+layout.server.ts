import type { LayoutServerLoad } from './$types';
import { normalizeLanguage, LANGUAGE_COOKIE_NAME } from '$lib/i18n';

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

const detectFromAcceptLanguage = (header: string | null): string | undefined => {
	if (!header) return undefined;
	const first = header.split(',')[0]?.split(';')[0]?.trim();
	return normalizeLanguage(first);
};

export const load: LayoutServerLoad = ({ request, cookies, depends }) => {
	depends('app:lang');
	const lang =
		normalizeLanguage(cookies.get(LANGUAGE_COOKIE_NAME)) ??
		detectFromAcceptLanguage(request.headers.get('accept-language')) ??
		'en';

	// Always (re)set the cookie. Besides persisting the resolved language, this
	// overwrites any legacy HttpOnly cookie set before the fix, so the client can
	// take over updating it from here on.
	cookies.set(LANGUAGE_COOKIE_NAME, lang, {
		path: '/',
		maxAge: COOKIE_MAX_AGE,
		sameSite: 'lax',
		httpOnly: false
	});

	return { lang };
};
