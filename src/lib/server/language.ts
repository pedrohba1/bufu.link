import type { Cookies } from '@sveltejs/kit';
import { normalizeLanguage, LANGUAGE_COOKIE_NAME } from '$lib/i18n';

/**
 * Resolve the visitor's language from the request cookie. The root layout
 * (+layout.server.ts) always sets this cookie before page loads run, so it is
 * authoritative for the current request. Reading it directly here (rather than
 * via parent()) avoids stale cached layout data after a client-side language
 * switch.
 */
export const resolveRequestLanguage = (cookies: Cookies): string =>
	normalizeLanguage(cookies.get(LANGUAGE_COOKIE_NAME)) ?? 'en';
