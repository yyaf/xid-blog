import fs from "node:fs/promises";
import path from "node:path";
import satori from "satori";
import { html } from "satori-html";
import sharp from "sharp";

const iconPath = path.resolve("public/icon-w.svg");
const outputDir = path.resolve("public/icons");
const backgroundColor = "#1d1f21";

await fs.mkdir(outputDir, { recursive: true });

for (const size of [180, 192, 512]) {
	const innerSize = Math.round(size * 0.72);
	const logo = await sharp(iconPath).resize(innerSize, innerSize).png().toBuffer();
	const outputName = size === 180 ? "apple-touch-icon.png" : `icon-${size}.png`;

	await sharp({
		create: { width: size, height: size, channels: 4, background: backgroundColor },
	})
		.composite([{ input: logo, gravity: "center" }])
		.png()
		.toFile(path.join(outputDir, outputName));
}

const [latinRegular, latinBold, chinese] = await Promise.all([
	fs.readFile(path.resolve("src/assets/roboto-mono-regular.ttf")),
	fs.readFile(path.resolve("src/assets/roboto-mono-700.ttf")),
	fs.readFile(path.resolve("src/assets/noto-sans-sc-og.woff2")),
]);
const socialCard = await satori(
	html`<div tw="flex flex-col w-full h-full bg-[#1d1f21] text-[#c9cacc]">
		<div tw="flex flex-col flex-1 w-full p-12 justify-center">
			<p tw="text-2xl mb-6">XID · 前端与运维学习记录</p>
			<h1 tw="text-6xl font-bold leading-snug text-white">欢迎来到 XID 的个人博客</h1>
			<p tw="text-3xl mt-8">记录技术实践与日常探索</p>
		</div>
		<div tw="flex items-center justify-between w-full px-12 py-8 border-t-2 border-[#2bbc89] text-white">
			<p tw="text-2xl font-bold">XID</p>
			<p tw="text-xl">xid.pp.ua</p>
		</div>
	</div>`,
	{
		fonts: [
			{ data: latinRegular, name: "Roboto Mono", style: "normal", weight: 400 },
			{ data: latinBold, name: "Roboto Mono", style: "normal", weight: 700 },
			{ data: chinese, name: "Noto Sans SC", style: "normal", weight: 400 },
			{ data: chinese, name: "Noto Sans SC", style: "normal", weight: 700 },
		],
		height: 630,
		width: 1200,
	},
);

await sharp(Buffer.from(socialCard)).png().toFile(path.resolve("public/social-card.png"));
console.log("Generated PWA icons and the default social card.");
