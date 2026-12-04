import fs from "node:fs/promises";
import path from "node:path";
import * as fontkit from "fontkit";

const font = fontkit.openSync(path.resolve("src/assets/noto-sans-sc-og.woff2"));
const available = new Set(font.characterSet);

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

const files = (
	await Promise.all([
		walk(path.resolve("src/content/post")),
		walk(path.resolve("src/content/note")),
	])
).flat();
const missing = new Set();

for (const character of "XID · 前端技术实践与日常探索欢迎来到我的个人博客作者xid.pp.ua") {
	if (!available.has(character.codePointAt(0))) missing.add(character);
}

for (const file of files.filter((entry) => /\.mdx?$/.test(entry))) {
	const content = await fs.readFile(file, "utf8");
	const title = content.match(/^title:\s*(?:"([^"]+)"|'([^']+)'|(.+))\s*$/m);
	for (const character of title?.[1] ?? title?.[2] ?? title?.[3] ?? "") {
		if (!available.has(character.codePointAt(0))) missing.add(character);
	}
}

if (missing.size > 0) {
	throw new Error(
		`OG font is missing title characters: ${[...missing].join("")}. Run pnpm assets:og-font.`,
	);
}

console.log("OG title font covers every published content title.");
