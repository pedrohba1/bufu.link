import * as cheerio from 'cheerio';

export const MEMBER_BADGE_URL = 'https://bufu.link/feed-member.svg';
export const MEMBER_DIRECTORY_URL = 'https://bufu.link/feeds';

export type BadgeCheckResult = {
	found: boolean;
	method: 'link_with_image' | 'image_only' | 'link_only' | null;
	detail: string;
};

export function checkBadgePresence(html: string): BadgeCheckResult {
	const $ = cheerio.load(html);

	const linkWithImage = $(`a[href="${MEMBER_DIRECTORY_URL}"] img`).filter(function () {
		const src = $(this).attr('src') || '';
		return src.includes('bufu.link/feed-member');
	});

	if (linkWithImage.length > 0) {
		return {
			found: true,
			method: 'link_with_image',
			detail: 'Found <a> linking to directory containing <img> with badge URL'
		};
	}

	const standaloneImage = $(`img[src="${MEMBER_BADGE_URL}"]`).addBack(
		`img[src*="bufu.link/feed-member"]`
	);

	if (standaloneImage.length > 0) {
		return {
			found: true,
			method: 'image_only',
			detail: 'Found <img> element with badge URL but no enclosing directory link'
		};
	}

	const directoryLink = $(`a[href="${MEMBER_DIRECTORY_URL}"]`).first();
	if (directoryLink.length > 0) {
		const linkText = directoryLink.text().trim().toLowerCase();
		const hasBadgeKeywords =
			linkText.includes('pond') ||
			linkText.includes('member') ||
			linkText.includes('feed') ||
			linkText.includes('directory');

		if (hasBadgeKeywords) {
			return {
				found: true,
				method: 'link_only',
				detail: 'Found <a> linking to directory with relevant text but no badge image'
			};
		}
	}

	return {
		found: false,
		method: null,
		detail: 'No badge, directory link, or membership marker found'
	};
}