# Daniel IDE

A fully functional, pixel-accurate **VS Code / Cursor-style code editor UI**, built with React + TypeScript + Tailwind CSS + Vite. This is a frontend-only implementation — there is no backend or real language server. The focus is on layout fidelity, interactivity, and visual polish.

![Daniel IDE](https://img.shields.io/badge/React-18-61dafb) ![Vite](https://img.shields.io/badge/Vite-5-646cff) ![Tailwind](https://img.shields.io/badge/Tailwind-3-38bdf8)

## Getting started

```bash
npm install
npm run dev      # start the dev server (http://localhost:5173)
npm run build    # type-check + production build
npm run preview  # preview the production build
```

## Features

The classic 5-zone IDE layout, all panels resizable via drag handles:

- **Title Bar** — traffic-light window controls, `Daniel IDE` logo, and a full menu bar (`File Edit Selection View Go Run Terminal Help`) with working styled dropdowns.
- **Activity Bar** — Explorer, Search, Source Control, Run & Debug, Extensions, plus pinned Accounts/Settings. Clicking toggles the sidebar and switches its content.
- **Sidebar**
  - *Explorer* — collapsible file tree for a sample `my-app/` project, right-click context menu (New File / New Folder / Rename / Delete).
  - *Search* — search/replace inputs, match-case/whole-word/regex toggles, mock results.
  - *Source Control* — changed files with `M`/`U` badges, stage/unstage, commit message + button.
- **Tab Bar** — open file tabs with active accent border, modified `●` dots, drag attribute, split-editor button, and an overflow dropdown.
- **Editor Area** — hand-written tokenizer for syntax highlighting (no Monaco/CodeMirror), line numbers, current-line highlight, blinking caret, real text selection, a minimap, and styled scrollbars. Click any line to move the cursor and update the status bar.
- **Bottom Panel** — `Terminal / Problems / Output / Debug Console`. The terminal is interactive and recognizes `ls`, `pwd`, `npm run dev`, `npm run build`, `clear`, `echo`, `whoami`, `help`, and more.
- **Right Panel** — a Cursor-style AI chat with a model selector and mock conversation.
- **Status Bar** — branch, error/warning counts, language mode, encoding, line endings, live `Ln/Col`, indentation, and formatter.
- **Command Palette** (`Ctrl/Cmd+Shift+P`) — fuzzy-filtered command list with `↑/↓` navigation, `Enter` to run, `Esc` to close.
- **Theme toggle** — switch between Dark+ and a Light theme.

## Keyboard shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl/Cmd+Shift+P` | Command Palette |
| `Ctrl/Cmd+B` | Toggle Sidebar |
| `Ctrl/Cmd+J` | Toggle Bottom Panel |
| `` Ctrl/Cmd+` `` | Open Terminal |
| `Ctrl/Cmd+\` | Split Editor |
| `Ctrl/Cmd+S` | Save (toast) |
| `Ctrl/Cmd+N` | New File |

## Project structure

```
src/
  components/   TitleBar, ActivityBar, Sidebar, TabBar, EditorPane,
                Minimap, BottomPanel, RightPanel, StatusBar, CommandPalette
  data/files.ts Sample project files + file tree
  lib/highlight.ts  Hand-written syntax tokenizer (tsx/ts/css/json)
  store.ts      Zustand global state
  App.tsx       Layout + resizing + keyboard shortcuts
```

## Tech notes

- Syntax highlighting is implemented with a small, dependency-free tokenizer in `src/lib/highlight.ts`.
- Theme tokens are CSS custom properties in `src/index.css` (`:root` for Dark+, `:root[data-theme='light']` for Light).
- Global UI state lives in a single Zustand store (`src/store.ts`).
