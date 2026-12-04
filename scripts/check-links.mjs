import fs from "node:fs";
import path from "node:path";

const outputDir = path.resolve("dist");

if (!fs.existsSync(outputDir)) {
	throw new Error("dist does not exist. Run pnpm build first.");
}

function walk(directory) {
	return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
		const entryPath = path.join(directory, entry.name);
		return entry.isDirectory() ? walk(entryPath) : [entryPath];
	});
}

const htmlFiles = walk(outputDir).filter((file) => file.endsWith(".html"));
const idCache = new Map();

function getIds(file) {
	if (!idCache.has(file)) {
		const html = fs.readFileSync(file, "utf8");
		idCache.set(
			file,
			new Set([...html.matchAll(/\sid=["']([^"']+)["']/g)].map((match) => match[1])),
		);
	}

	return idCache.get(file);
}

function resolveTarget(pathname) {
	let target = path.join(outputDir, decodeURIComponent(pathname));
	if (pathname.endsWith("/") || !path.extname(target)) {
		target = path.join(target, "index.html");
	}
	return target;
}

const broken = [];
let checked = 0;

for (const file of htmlFiles) {
	const html = fs.readFileSync(file, "utf8");
	const page = `/${path.relative(outputDir, file).replaceAll("\\", "/")}`;

	for (const match of html.matchAll(/\s(?:href|src)=["']([^"']+)["']/g)) {
		const url = match[1].replaceAll("&amp;", "&");
		if (/^(?:https?:|mailto:|tel:|data:|javascript:)/.test(url) || url.startsWith("//")) {
			continue;
		}

		checked++;
		const [withoutHash, hash = ""] = url.split("#");
		if (!withoutHash) continue;

		let pathname;
		if (withoutHash.startsWith("/")) {
			pathname = withoutHash.split("?")[0];
		} else {
			const base = page.endsWith("/") ? page : page.slice(0, page.lastIndexOf("/") + 1);
			pathname = new URL(withoutHash.split("?")[0], `https://example.test${base}`).pathname;
		}

		const target = resolveTarget(pathname);
		if (!fs.existsSync(target) || fs.statSync(target).isDirectory()) {
			broken.push(`${page} -> ${url}: missing target`);
			continue;
		}

		if (hash && target.endsWith(".html") && !getIds(target).has(decodeURIComponent(hash))) {
			broken.push(`${page} -> ${url}: missing anchor`);
		}
	}
}

if (broken.length > 0) {
	console.error(`Found ${broken.length} broken internal reference(s):`);
	for (const issue of broken) console.error(`- ${issue}`);
	process.exitCode = 1;
} else {
	console.log(`Checked ${checked} internal references across ${htmlFiles.length} HTML files.`);
}
