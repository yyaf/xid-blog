import { getCollection } from "astro:content";
import rss from "@astrojs/rss";
import { siteConfig } from "@/site.config";
import { collectionDateSort } from "@/utils/date";

export const GET = async () => {
	const notes = (await getCollection("note")).sort(collectionDateSort);

	return rss({
		title: `${siteConfig.title} · 笔记`,
		description: `${siteConfig.title} 的笔记与随想`,
		site: import.meta.env.SITE,
		items: notes.map((note) => ({
			title: note.data.title,
			pubDate: note.data.publishDate,
			link: `notes/${note.id}/`,
		})),
	});
};
