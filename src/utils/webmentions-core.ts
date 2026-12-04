import type { WebmentionsChildren } from "../types";

const validWebmentionTypes = new Set(["like-of", "mention-of", "in-reply-to"]);

export function buildWebmentionsUrl(
	domain: string,
	token: string,
	since: string | null,
	perPage = 1000,
) {
	const url = new URL("https://webmention.io/api/mentions.jf2");
	url.searchParams.set("domain", new URL(domain).hostname);
	url.searchParams.set("token", token);
	url.searchParams.set("sort-dir", "up");
	url.searchParams.set("per-page", perPage.toString());
	if (since) url.searchParams.set("since", since);
	return url;
}

export function safeHttpUrl(value: string | undefined) {
	if (!value) return undefined;

	try {
		const url = new URL(value);
		return url.protocol === "http:" || url.protocol === "https:" ? url.href : undefined;
	} catch {
		return undefined;
	}
}

export function filterWebmentions(webmentions: WebmentionsChildren[]) {
	return webmentions.filter((webmention) => {
		if (webmention["wm-private"]) return false;
		if (!validWebmentionTypes.has(webmention["wm-property"])) return false;
		if (webmention["wm-property"] === "mention-of" || webmention["wm-property"] === "in-reply-to") {
			return Boolean(webmention.content?.text?.trim());
		}
		return true;
	});
}
