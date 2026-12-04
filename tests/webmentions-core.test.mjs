import assert from "node:assert/strict";
import test from "node:test";
import {
	buildWebmentionsUrl,
	filterWebmentions,
	safeHttpUrl,
} from "../src/utils/webmentions-core.ts";

test("buildWebmentionsUrl uses an encoded since parameter", () => {
	const url = buildWebmentionsUrl(
		"https://xid.pp.ua/",
		"secret token",
		"2026-01-01T00:00:00+08:00",
	);

	assert.equal(url.hostname, "webmention.io");
	assert.equal(url.searchParams.get("domain"), "xid.pp.ua");
	assert.equal(url.searchParams.get("token"), "secret token");
	assert.equal(url.searchParams.get("since"), "2026-01-01T00:00:00+08:00");
});

test("filterWebmentions excludes private and textless replies", () => {
	const base = {
		author: null,
		"wm-id": 1,
		"wm-property": "like-of",
		"wm-target": "https://xid.pp.ua/posts/example/",
	};
	const mentions = [
		base,
		{ ...base, "wm-id": 2, "wm-private": true },
		{ ...base, "wm-id": 3, "wm-property": "in-reply-to" },
		{
			...base,
			"wm-id": 4,
			"wm-property": "in-reply-to",
			content: { text: "A useful response" },
		},
	];

	assert.deepEqual(
		filterWebmentions(mentions).map((mention) => mention["wm-id"]),
		[1, 4],
	);
});

test("safeHttpUrl rejects non-HTTP links", () => {
	assert.equal(safeHttpUrl("javascript:alert(1)"), undefined);
	assert.equal(safeHttpUrl("/relative"), undefined);
	assert.equal(safeHttpUrl("https://example.com/avatar.png"), "https://example.com/avatar.png");
});
