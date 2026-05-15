# Get Those Block References

Obsidian plugin that replaces block reference links with the actual text of the referenced block.

## The problem

When you reference a block from another note like this:

```
I need to [[Algorithms Test#^sort-task]].
```

Obsidian displays it as `Algorithms Test#^sort-task` - raw and unreadable.

You could also use `![[Algorithms Test#^sort-task]]` to get around the problem, but that embeds the entire block on a new line as a rendered element, not just the text.

## What this Plugin does

Run the command and it rewrites every block reference in the current note into a proper alias:

```
I need to [[Algorithms Test#^sort-task|Study sorting algorithms]].
```

So you see the actual text, and clicking it still jumps to the original note scrolled to that exact block.

## Usage

Open the command palette (`Ctrl/Cmd + P`) and run **Get Those Block References**.

It processes every `[[Note#^blockid]]` in the current note that has no alias yet and writes the resolved text as the display label. The change is permanent - it edits the markdown directly so it persists and renders natively without the plugin needing to be active.

## What gets stripped

This plugin cleans the raw line from the source note before using it as the label, removing:

- Block id (`^blockid`)
- Checkboxes (`- [ ]`, `- [x]`)
- Bullet points (`-`, `*`)
- Numbered lists (`1.`, `1)`)
- Headings (`#`, `##`, ...)
- Bold and italic markers (`**`, `*`, `__`, `_`)

So a source line like `- [ ] Study sorting algorithms ^sort-task` becomes simply `Study sorting algorithms`.

## Installation

Clone the repository into your vault's .obsidian/plugins/ directory:

```bash
   cd /your-vault/.obsidian/plugins
   git clone https://github.com/anotherlusitano/get-those-block-references
```

Install the dependencies and build it:

```bash
   cd get-those-block-references
   npm install
   npm run build
```

In Obsidian go to Settings → Community Plugins and enable the plugin
