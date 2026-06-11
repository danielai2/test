# Daniel IDE (VS Code/Cursor-style editor UI)

Frontend-only IDE mock inspired by VS Code and Cursor, built with plain HTML/CSS/JS.

## Run

Open `index.html` in your browser, or serve this folder with any static file server.

Example:

```bash
python -m http.server 4173
```

Then visit `http://localhost:4173`.

## Included interactions

- 5-zone IDE layout (title bar, activity/sidebar, editor, bottom panel, status bar)
- Resizable sidebar, bottom panel, and right AI panel
- Explorer/search/source-control sidebar views
- File tabs with active/modified styling and overflow menu
- Syntax-colored editor with line numbers, cursor, line highlight, selection highlight, minimap
- Terminal panel with mock commands: `ls`, `pwd`, `npm run dev`, `clear`
- Command palette (`Ctrl/Cmd + Shift + P`) with filter + keyboard navigation
- Theme switching (Dark+ / Light)
- Split editor toggle