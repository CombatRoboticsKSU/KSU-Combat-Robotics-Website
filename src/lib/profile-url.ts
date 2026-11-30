/** Returns the normalized link, '' when blank, or null when it is not an http(s) URL. */
export function parseProfileUrl(raw: string): string | null {
	const value = raw.trim();
	if (!value) return '';
	try {
		const url = new URL(value);
		return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
	} catch {
		return null;
	}
}
