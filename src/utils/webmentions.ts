import { WEBMENTION_API_KEY } from "astro:env/server";
import fs from "node:fs/promises";
import path from "node:path";
import { z } from "astro/zod";
import type { WebmentionsCache, WebmentionsChildren, WebmentionsFeed } from "../types";
import { buildWebmentionsUrl, filterWebmentions, safeHttpUrl } from "./webmentions-core";

const DOMAIN = import.meta.env.SITE;
const CACHE_DIR = path.resolve(".cache");
const cachePath = path.join(CACHE_DIR, "webmentions.json");

const mentionSchema = z.looseObject({
	author: z
		.object({
			name: z.string().optional(),
			photo: z.string().optional(),
			type: z.string().optional(),
			url: z.string().optional(),
		})
		.nullable()
		.optional(),
	content: z.looseObject({ text: z.string().optional() }).nullable().optional(),
	url: z.string().optional(),
	"wm-id": z.number(),
	"wm-private": z.boolean().optional(),
	"wm-property": z.string(),
	"wm-target": z.string(),
});

const feedSchema = z.looseObject({ children: z.array(mentionSchema) });
const cacheSchema = z.looseObject({
	children: z.array(mentionSchema),
	lastFetched: z.string().nullable(),
});

function normalizeMention(mention: z.infer<typeof mentionSchema>): WebmentionsChildren {
	return {
		...mention,
		author: mention.author
			? {
					...mention.author,
					photo: safeHttpUrl(mention.author.photo),
					url: safeHttpUrl(mention.author.url),
				}
			: null,
		url: safeHttpUrl(mention.url),
	};
}

async function fetchWebmentions(timeFrom: string | null, perPage = 1000) {
	if (!DOMAIN) {
		console.warn("No site URL configured; skipping Webmentions.");
		return null;
	}

	if (!WEBMENTION_API_KEY) {
		console.warn("No Webmention API token configured; skipping Webmentions.");
		return null;
	}

	try {
		const url = buildWebmentionsUrl(DOMAIN, WEBMENTION_API_KEY, timeFrom, perPage);
		const response = await fetch(url, { signal: AbortSignal.timeout(15_000) });
		if (!response.ok) {
			console.warn(`Webmention API returned HTTP ${response.status}.`);
			return null;
		}

		const parsed = feedSchema.safeParse(await response.json());
		if (!parsed.success) {
			console.warn("Webmention API returned an invalid response.");
			return null;
		}

		return {
			...parsed.data,
			children: parsed.data.children.map(normalizeMention),
		} satisfies WebmentionsFeed;
	} catch (error) {
		console.warn("Unable to fetch Webmentions; using the local cache.", error);
		return null;
	}
}

function mergeWebmentions(a: WebmentionsCache, b: WebmentionsFeed): WebmentionsChildren[] {
	return Array.from(
		[...a.children, ...b.children]
			.reduce((map, mention) => map.set(mention["wm-id"], mention), new Map())
			.values(),
	).sort((aMention, bMention) =>
		(bMention["wm-received"] ?? "").localeCompare(aMention["wm-received"] ?? ""),
	);
}

async function writeToCache(data: WebmentionsCache) {
	await fs.mkdir(CACHE_DIR, { recursive: true });
	const temporaryPath = `${cachePath}.${process.pid}.tmp`;
	try {
		await fs.writeFile(temporaryPath, JSON.stringify(data, null, 2), "utf8");
		await fs.rm(cachePath, { force: true });
		await fs.rename(temporaryPath, cachePath);
	} finally {
		await fs.rm(temporaryPath, { force: true });
	}
}

async function getFromCache(): Promise<WebmentionsCache> {
	try {
		const parsed = cacheSchema.safeParse(JSON.parse(await fs.readFile(cachePath, "utf8")));
		if (parsed.success) {
			return {
				...parsed.data,
				children: parsed.data.children.map(normalizeMention),
			};
		}
	} catch {
		// A missing or invalid cache is treated as empty.
	}

	return { lastFetched: null, children: [] };
}

async function getAndCacheWebmentions() {
	const cache = await getFromCache();
	const feed = await fetchWebmentions(cache.lastFetched);
	if (!feed) return cache;

	const webmentions: WebmentionsCache = {
		lastFetched: new Date().toISOString(),
		children: mergeWebmentions(cache, {
			...feed,
			children: filterWebmentions(feed.children),
		}),
	};

	await writeToCache(webmentions);
	return webmentions;
}

let webmentionsPromise: Promise<WebmentionsCache> | undefined;

export async function getWebmentionsForUrl(url: string) {
	webmentionsPromise ??= getAndCacheWebmentions();
	const webmentions = await webmentionsPromise;
	return webmentions.children.filter((entry) => entry["wm-target"] === url);
}
