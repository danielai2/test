# Daniel IDE

A fully interactive, pixel-faithful **VS Code / Cursor style code editor UI** built from scratch with **React + TypeScript + Vite** — no Monaco, no CodeMirror, no editor libraries. The editor surface, syntax highlighting, minimap, terminal, and command palette are all hand-rolled.

## Running it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck + production build
```

## What's inside

Classic 5-zone IDE layout, all panels resizable via drag handles:

| Zone | Features |
|---|---|
| **Title bar** | macOS traffic lights, working `File / Edit / View / Go / Run / Terminal / Help` menus with shortcuts, theme toggle |
| **Activity bar** | Explorer, Search, Source Control (badge), Run & Debug, Extensions, settings gear menu |
| **Sidebar** | File tree (open/rename/delete/new file & folder via right-click context menu), real cross-file search with case/word/regex toggles, source control with stage/unstage/commit, debug view, extensions list |
| **Editor** | Open-file tabs (drag to reorder, middle-click close, unsaved `●` dot, overflow dropdown), line numbers, hand-written regex syntax highlighting (TSX / CSS / JSON / HTML / MD), blinking caret, current-line highlight, click-to-move cursor, minimap with draggable viewport, split editor |
| **Bottom panel** | Interactive fake terminal (`ls`, `pwd`, `npm run dev`, `git status`, `cat`, `echo`, `clear`, history with arrow keys…), Problems (click to jump to the line), Output, Debug Console |
| **Right panel** | Cursor-style AI chat with model selector and mock replies |
| **Status bar** | Branch, error/warning counts, live `Ln/Col`, language mode, encoding, indentation, Prettier |

Other goodies:

- **Command palette** — `Ctrl+Shift+P`, fuzzy filtered, keyboard navigation, executes real commands
- **Go to line** — `Ctrl+G` or via the palette
- **Dark+ / Light+ themes** — toggle from the title bar, palette, or View menu
- Keyboard shortcuts: `Ctrl+B` sidebar, `` Ctrl+` `` terminal, `Ctrl+S` save, `Ctrl+\` split editor, `Ctrl+Shift+M` problems, `Ctrl+L` AI chat

## Tech notes

- Syntax highlighting is a per-language master-regex tokenizer (`src/utils/highlight.ts`) — keywords, strings, comments, functions, types, numbers, JSX tags, CSS selectors/properties, JSON keys.
- The minimap renders each token as a tiny colored bar scaled at ~1.1px per character, with a draggable viewport indicator synced to editor scroll.
- Theming is pure CSS variables (`data-theme` on `<html>`), using the VS Code Dark+ / Light+ token palettes.
- Layout resizing uses `mousedown → mousemove → mouseup` drag listeners with `col-resize` / `row-resize` cursors.
