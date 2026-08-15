export function escapeXml(str: string): string {
	return str
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}

export function isPrivateAddress(hostname: string): boolean {
	const lower = hostname.toLowerCase();

	if (lower === 'localhost' || lower === 'localhost.localdomain') return true;
	if (lower.endsWith('.local') || lower.endsWith('.localhost')) return true;
	if (lower === '0.0.0.0') return true;

	const ipv4Private = /^(127\.\d+\.\d+\.\d+|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|169\.254\.\d+\.\d+|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d+\.\d+)$/;
	if (ipv4Private.test(lower)) return true;

	const parts = lower.split('.');
	if (parts.length === 4) {
		const second = parseInt(parts[1], 10);
		if (parts[0] === '172' && second >= 16 && second <= 31) return true;
	}

	if (lower.startsWith('fc') || lower.startsWith('fd') || lower.startsWith('fe80:') || lower.startsWith('fe80::')) return true;
	if (lower === '::1') return true;

	if (/^\[.*\]$/.test(lower)) {
		const inner = lower.slice(1, -1);
		if (inner.startsWith('fc') || inner.startsWith('fd') || inner === '::1' || inner.startsWith('fe80:')) return true;
	}

	return false;
}

export function isSafeUrl(raw: string): boolean {
	let url: URL;
	try {
		url = new URL(raw);
	} catch {
		return false;
	}

	if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
	if (isPrivateAddress(url.hostname)) return false;

	return true;
}

export function isoNow(): string {
	return new Date().toISOString();
}