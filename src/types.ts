export interface SiteConfig {
	author: string;
	date: {
		locale: string | string[] | undefined;
		options: Intl.DateTimeFormatOptions;
	};
	description: string;
	lang: string;
	ogLocale: string;
	title: string;
	url: string;
}

export interface PaginationLink {
	srLabel?: string;
	text?: string;
	url: string;
}

export interface SiteMeta {
	description?: string;
	ogImage?: string | undefined;
	ogImageHeight?: number | undefined;
	ogImageWidth?: number | undefined;
	modifiedDate?: string | undefined;
	publishedDate?: string | undefined;
	title: string;
}

/** Webmentions */
export interface WebmentionsFeed {
	children: WebmentionsChildren[];
	name?: string;
	type?: string;
}

export interface WebmentionsCache {
	children: WebmentionsChildren[];
	lastFetched: null | string;
}

export interface WebmentionsChildren {
	author: Author | null;
	content?: Content | null | undefined;
	"mention-of"?: string | undefined;
	name?: null | string;
	photo?: null | string[];
	published?: null | string;
	rels?: Rels | null;
	summary?: Summary | null;
	syndication?: null | string[];
	type?: string | undefined;
	url?: string | undefined;
	"wm-id": number;
	"wm-private"?: boolean | undefined;
	"wm-property": string;
	"wm-protocol"?: string | undefined;
	"wm-received"?: string | undefined;
	"wm-source"?: string | undefined;
	"wm-target": string;
}

export interface Author {
	name?: string | undefined;
	photo?: string | undefined;
	type?: string | undefined;
	url?: string | undefined;
}

export interface Content {
	"content-type"?: string | undefined;
	html?: string | undefined;
	text?: string | undefined;
	value?: string | undefined;
}

export interface Rels {
	canonical: string;
}

export interface Summary {
	"content-type": string;
	value: string;
}

export type AdmonitionType = "tip" | "note" | "important" | "caution" | "warning";

export type IconName = "mdi:chevron-right" | "mdi:github" | "mdi:open-in-new" | "mdi:rss";
