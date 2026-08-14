import { describe, it, expect } from 'vitest';
import { checkBadgePresence } from '../badge';

const HTML_WITH_FULL_BADGE = `
<html>
<body>
  <a href="https://bufu.link/feeds">
    <img src="https://bufu.link/feed-member.svg" alt="Member of The Pond" />
  </a>
</body>
</html>`;

const HTML_WITH_BADGE_VARIANT_PATH = `
<html>
<body>
  <a href="https://bufu.link/feeds">
    <img src="https://bufu.link/feed-member-v2.svg" alt="Member" />
  </a>
</body>
</html>`;

const HTML_WITH_STANDALONE_IMAGE = `
<html>
<body>
  <img src="https://bufu.link/feed-member.svg" alt="Member" />
</body>
</html>`;

const HTML_WITH_LINK_ONLY = `
<html>
<body>
  <a href="https://bufu.link/feeds">Member of The Pond</a>
</body>
</html>`;

const HTML_WITH_LINK_ONLY_NO_KEYWORDS = `
<html>
<body>
  <a href="https://bufu.link/feeds">Click here</a>
</body>
</html>`;

const HTML_WITHOUT_BADGE = `
<html>
<body>
  <p>Just a regular site without any badge.</p>
</body>
</html>`;

describe('checkBadgePresence', () => {
	it('detects full badge with link and image', () => {
		const result = checkBadgePresence(HTML_WITH_FULL_BADGE);
		expect(result.found).toBe(true);
		expect(result.method).toBe('link_with_image');
	});

	it('detects badge with variant image path', () => {
		const result = checkBadgePresence(HTML_WITH_BADGE_VARIANT_PATH);
		expect(result.found).toBe(true);
		expect(result.method).toBe('link_with_image');
	});

	it('detects standalone image without link', () => {
		const result = checkBadgePresence(HTML_WITH_STANDALONE_IMAGE);
		expect(result.found).toBe(true);
		expect(result.method).toBe('image_only');
	});

	it('detects link with relevant text', () => {
		const result = checkBadgePresence(HTML_WITH_LINK_ONLY);
		expect(result.found).toBe(true);
		expect(result.method).toBe('link_only');
	});

	it('does not detect link without relevant keywords', () => {
		const result = checkBadgePresence(HTML_WITH_LINK_ONLY_NO_KEYWORDS);
		expect(result.found).toBe(false);
		expect(result.method).toBeNull();
	});

	it('returns not found for pages without badge', () => {
		const result = checkBadgePresence(HTML_WITHOUT_BADGE);
		expect(result.found).toBe(false);
		expect(result.method).toBeNull();
	});

	it('returns not found for empty HTML', () => {
		const result = checkBadgePresence('');
		expect(result.found).toBe(false);
	});
});