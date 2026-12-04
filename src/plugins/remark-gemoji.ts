import emojiRegex from "emoji-regex";
import { emojiToName, nameToEmoji } from "gemoji";
import type { Root, Text } from "mdast";
import { findAndReplace } from "mdast-util-find-and-replace";
import type { Plugin } from "unified";

function emojiSpan(emojiLiteral: string, emojiDescription: string): Text {
	return {
		type: "text",
		value: emojiLiteral,
		data: {
			hName: "span",
			hProperties: { role: "img", ariaLabel: emojiDescription.replace(/_/g, " ") },
			hChildren: [{ type: "text", value: emojiLiteral }],
		},
	};
}

/**
 * Plugin to replace emoji shortcodes with their corresponding emoji characters.
 * It uses the `gemoji` package to map shortcode names to emoji characters.
 */
const plugin: Plugin<[], Root> = () => (tree) => {
	findAndReplace(tree, [
		[
			/:(\+1|[-\w]+):/g,
			(_: string, emojiShortcode: string) => {
				const emoji = nameToEmoji[emojiShortcode];
				return emoji ? emojiSpan(emoji, emojiShortcode) : false;
			},
		],
		[
			emojiRegex(),
			(emojiLiteral: string) => {
				const description = emojiToName[emojiLiteral];
				return description ? emojiSpan(emojiLiteral, description) : false;
			},
		],
	]);
};

export default plugin;
