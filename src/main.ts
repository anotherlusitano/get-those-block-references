import { Editor, MarkdownView, Plugin, TFile } from "obsidian";

export default class InlineBlockRef extends Plugin {
	async onload() {
		this.addCommand({
			id: "replace-block-refs",
			name: "Replace block reference links with their text",
			editorCallback: async (editor: Editor, view: MarkdownView) => {
				const content = editor.getValue();

				// Match [[Note#^blockid]] that can optionally have an alias like [[Note#^blockid|alias]]
				const pattern = /\[\[([^\]#|]+)#\^([\w-]+)(?:\|[^\]]*)?\]\]/g;

				// Collect all matches first, then resolve async
				const matches: {
					// The full matched string, e.g. [[Note#^blockid]] or [[Note#^blockid|alias]]
					full: string;
					// The note path part of the block reference, e.g. "Note" in [[Note#^blockid]]
					notePath: string;
					// The block id part of the block reference, e.g. "blockid" in [[Note#^blockid]]
					blockId: string;
				}[] = [];

				let match;
				while ((match = pattern.exec(content)) !== null) {
					// Ignore matches that don't have both a note path or block id
					if (!match[1] || !match[2]) continue;

					matches.push({
						full: match[0],
						notePath: match[1],
						blockId: match[2],
					});
				}

				const replacements: Map<string, string> = new Map();

				// Resolve all block texts
				for (const { full, notePath, blockId } of matches) {
					if (replacements.has(full)) continue; // already resolved

					const file = this.app.metadataCache.getFirstLinkpathDest(
						notePath,
						view.file?.path ?? "",
					);
					if (!file || !(file instanceof TFile)) continue;

					const fileContent = await this.app.vault.cachedRead(file);
					const blockText = this.resolveBlock(fileContent, blockId);

					if (blockText) {
						// [[Note#^blockid]] → [[Note#^blockid|Clean text]]
						replacements.set(
							full,
							`[[${notePath}#^${blockId}|${blockText}]]`,
						);
					}
				}

				if (replacements.size === 0) return;

				// Apply all replacements at once to the document
				let newContent = content;
				for (const [from, to] of replacements) {
					newContent = newContent.split(from).join(to);
				}

				editor.setValue(newContent);
			},
		});
	}

	resolveBlock(fileContent: string, blockId: string): string | null {
		const lines = fileContent.split("\n");

		for (const line of lines) {
			if (line.trimEnd().endsWith(`^${blockId}`)) {
				return this.clean(line);
			}
		}

		return null;
	}

	clean(line: string): string {
		return line
			.replace(/\s*\^[\w-]+\s*$/, "") // remove block id
			.replace(/^\s*-\s+\[.\]\s+/, "") // remove checkbox - [ ] or - [x]
			.replace(/^\s*[-*]\s+/, "") // remove bullet -
			.replace(/^\s*\d+[.)]\s+/, "") // remove numbered list 1.
			.replace(/^\s*#{1,6}\s+/, "") // remove heading ##
			.replace(/(\*\*|__)(.*?)\1/g, "$2") // remove bold
			.replace(/(\*|_)(.*?)\1/g, "$2") // remove italic
			.trim();
	}
}
