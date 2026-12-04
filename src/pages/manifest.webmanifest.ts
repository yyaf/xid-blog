import type { APIRoute } from "astro";
import { siteConfig } from "@/site.config";

export const GET: APIRoute = () => {
	const manifest = {
		name: siteConfig.title,
		short_name: siteConfig.title,
		description: siteConfig.description,
		lang: siteConfig.lang,
		start_url: "/",
		display: "standalone",
		background_color: "#1d1f21",
		theme_color: "#2bbc8a",
		icons: [
			{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
			{ src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
		],
	};

	return new Response(JSON.stringify(manifest), {
		headers: { "Content-Type": "application/manifest+json" },
	});
};
