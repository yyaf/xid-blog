import type { RehypePlugin } from "@astrojs/markdown-remark";
import type * as hast from "hast";
import { h } from "hastscript";

export const rehypeTitleFigure: RehypePlugin = (_options?) => {
	function buildFigure(el: hast.Element) {
		const title = `${el.properties?.title || ""}`;
		if (!title) return el;
		return h("figure", [h("img", { ...el.properties }), h("figcaption", title)]);
	}
	function isElement(content: hast.RootContent): content is hast.Element {
		return content.type === "element";
	}
	function transformTree(node: hast.Root | hast.Element) {
		if (node.children) {
			node.children = node.children.map((child) => {
				if (isElement(child)) {
					if (child.tagName === "img") {
						return buildFigure(child);
					}
					transformTree(child); // Recursively process child nodes
				}
				return child;
			});
		}
	}
	return (tree: hast.Root) => {
		transformTree(tree); // Start the recursive transformation
	};
};

export default rehypeTitleFigure;
