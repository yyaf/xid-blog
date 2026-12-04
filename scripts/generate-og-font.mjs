import fs from "node:fs/promises";
import path from "node:path";

const contentDirs = [path.resolve("src/content/post"), path.resolve("src/content/note")];
const outputPath = path.resolve("src/assets/noto-sans-sc-og.woff2");

async function walk(directory) {
	const entries = await fs.readdir(directory, { withFileTypes: true });
	return (
		await Promise.all(
			entries.map(async (entry) => {
				const entryPath = path.join(directory, entry.name);
				return entry.isDirectory() ? walk(entryPath) : [entryPath];
			}),
		)
	).flat();
}

const contentFiles = (await Promise.all(contentDirs.map((directory) => walk(directory)))).flat();
const markdownFiles = contentFiles.filter((file) => file.endsWith(".md") || file.endsWith(".mdx"));
const titleCharacters = (
	await Promise.all(
		markdownFiles.map(async (file) => {
			const content = await fs.readFile(file, "utf8");
			const match = content.match(/^title:\s*(?:"([^"]+)"|'([^']+)'|(.+))\s*$/m);
			return [...(match?.[1] ?? match?.[2] ?? match?.[3] ?? "")];
		}),
	)
).flat();

const characters = [
	...new Set([
		...titleCharacters,
		..."XID xid.pp.ua作者欢迎来到我的个人博客记录前端技术实践与日常运维学习之路上的点滴探索星期一二三四五六0123456789/年月日:,.+-—，。！？：；“”‘’（）《》、·…",
	]),
].join("");

const cssUrl = new URL("https://fonts.googleapis.com/css2");
cssUrl.searchParams.set("family", "Noto Sans SC:wght@100..900");
cssUrl.searchParams.set("display", "swap");
cssUrl.searchParams.set("text", characters);

const response = await fetch(cssUrl, {
	headers: {
		"User-Agent":
			"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/136 Safari/537.36",
	},
});

if (!response.ok) {
	throw new Error(`Google Fonts request failed with HTTP ${response.status}`);
}

const css = await response.text();
const source = css.match(/src:\s*url\(([^)]+)\)/)?.[1];
if (!source) throw new Error("Could not find a font source in the Google Fonts response.");

const fontResponse = await fetch(source);
if (!fontResponse.ok) {
	throw new Error(`Font download failed with HTTP ${fontResponse.status}`);
}

await fs.mkdir(path.dirname(outputPath), { recursive: true });
await fs.writeFile(outputPath, Buffer.from(await fontResponse.arrayBuffer()));
console.log(
	`Generated ${path.relative(process.cwd(), outputPath)} for ${characters.length} characters.`,
);
