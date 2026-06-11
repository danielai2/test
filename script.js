"use strict";

const fileContents = {
  "index.tsx": `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);`,
  "App.tsx": `import React, { useState } from 'react';

interface Props {
  title: string;
}

const App: React.FC<Props> = ({ title }) => {
  const [count, setCount] = useState(0);

  return (
    <div className="container">
      <h1>{title}</h1>
      <button onClick={() => setCount(c => c + 1)}>
        Count: {count}
      </button>
    </div>
  );
};

export default App;`,
  "styles.css": `/* Global styles */
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: -apple-system, sans-serif;
  background: #ffffff;
  color: #333333;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}`,
  "package.json": `{
  "name": "my-app",
  "version": "1.0.0",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "typescript": "^5.0.0",
    "vite": "^5.0.0"
  }
}`,
  "public/index.html": `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>my-app</title>
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>`,
};

const projectTree = {
  type: "folder",
  name: "my-app",
  path: "my-app",
  children: [
    {
      type: "folder",
      name: "src",
      path: "my-app/src",
      children: [
        { type: "file", name: "index.tsx", path: "my-app/src/index.tsx", tab: "index.tsx" },
        { type: "file", name: "App.tsx", path: "my-app/src/App.tsx", tab: "App.tsx" },
        { type: "file", name: "styles.css", path: "my-app/src/styles.css", tab: "styles.css" },
      ],
    },
    {
      type: "folder",
      name: "public",
      path: "my-app/public",
      children: [{ type: "file", name: "index.html", path: "my-app/public/index.html", tab: "public/index.html" }],
    },
    { type: "file", name: "package.json", path: "my-app/package.json", tab: "package.json" },
  ],
};

const state = {
  activityView: "explorer",
  sidebarOpen: true,
  sidebarWidth: 240,
  splitEditor: false,
  rightPanelOpen: true,
  rightPanelWidth: 300,
  bottomPanelOpen: true,
  bottomPanelHeight: 190,
  bottomPanelTab: "terminal",
  openTabs: ["index.tsx", "App.tsx", "styles.css", "package.json"],
  activeTab: "index.tsx",
  modifiedTabs: new Set(["App.tsx"]),
  activeLine: 12,
  activeColumn: 8,
  selection: { startLine: 11, endLine: 12 },
  menuOpen: "",
  commandPaletteOpen: false,
  commandQuery: "",
  commandIndex: 0,
  searchQuery: "",
  replaceQuery: "",
  searchCase: false,
  searchWord: false,
  searchRegex: false,
  scmFiles: [
    { file: "src/App.tsx", badge: "M", staged: false },
    { file: "src/styles.css", badge: "U", staged: false },
    { file: "package.json", badge: "M", staged: true },
  ],
  commitMessage: "",
  terminalHistory: [
    { type: "output", text: "Welcome to Daniel IDE terminal." },
    { type: "output", text: "Type ls, pwd, npm run dev, or clear." },
  ],
  chatHistory: [
    { role: "user", text: "Can you optimize this component?" },
    { role: "assistant", text: "Yes — start by memoizing expensive computations." },
  ],
  chatInput: "",
  treeCollapsed: new Set(),
  contextTargetPath: "",
  dragMode: "",
};

const menuConfig = {
  file: [
    { label: "New File", action: "new-file" },
    { label: "Open File", action: "open-file" },
    { label: "Save", action: "save-file" },
    { label: "Save As", action: "save-as" },
    { label: "Close Editor", action: "close-editor" },
  ],
  edit: [
    { label: "Undo", action: "undo" },
    { label: "Redo", action: "redo" },
    { label: "Format Document", action: "format-document" },
  ],
  selection: [
    { label: "Select All", action: "select-all" },
    { label: "Expand Selection", action: "expand-selection" },
    { label: "Shrink Selection", action: "shrink-selection" },
  ],
  view: [
    { label: "Split Right", action: "split-right" },
    { label: "Toggle Sidebar", action: "toggle-sidebar" },
    { label: "Toggle Terminal", action: "toggle-terminal" },
    { label: "Toggle AI Panel", action: "toggle-right-panel" },
    { label: "Theme: Dark+", action: "theme-dark" },
    { label: "Theme: Light", action: "theme-light" },
  ],
  go: [{ label: "Go to Line...", action: "go-line" }],
  run: [{ label: "Start Debugging", action: "start-debug" }],
  terminal: [{ label: "New Terminal", action: "new-terminal" }],
  help: [{ label: "About Daniel IDE", action: "about" }],
};

const paletteCommands = [
  { label: "File: New File", action: "new-file" },
  { label: "View: Toggle Terminal", action: "toggle-terminal" },
  { label: "View: Toggle Sidebar", action: "toggle-sidebar" },
  { label: "Theme: Dark+", action: "theme-dark" },
  { label: "Theme: Light", action: "theme-light" },
  { label: "Format Document", action: "format-document" },
  { label: "Go to Line...", action: "go-line" },
  { label: "View: Split Right", action: "split-right" },
];

const refs = {
  body: document.body,
  app: document.getElementById("app"),
  sidebar: document.getElementById("sidebar"),
  sidebarResizeHandle: document.getElementById("sidebarResizeHandle"),
  tabs: document.getElementById("tabs"),
  overflowBtn: document.getElementById("overflowBtn"),
  overflowMenu: document.getElementById("overflowMenu"),
  editorRegion: document.getElementById("editorRegion"),
  editorPanePrimary: document.getElementById("editorPanePrimary"),
  editorPaneSecondary: document.getElementById("editorPaneSecondary"),
  bottomPanel: document.getElementById("bottomPanel"),
  panelResizeHandle: document.getElementById("panelResizeHandle"),
  panelBody: document.getElementById("panelBody"),
  rightPanel: document.getElementById("rightPanel"),
  rightResizeHandle: document.getElementById("rightResizeHandle"),
  menuDropdown: document.getElementById("menuDropdown"),
  cursorStatus: document.getElementById("cursorStatus"),
  contextMenu: document.getElementById("contextMenu"),
  commandPaletteBackdrop: document.getElementById("commandPaletteBackdrop"),
  commandInput: document.getElementById("commandInput"),
  commandList: document.getElementById("commandList"),
  toast: document.getElementById("toast"),
};

let toastTimer = 0;

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function activeFileLines() {
  return (fileContents[state.activeTab] || "").split("\n");
}

function tabNameForPath(path) {
  if (path.startsWith("my-app/src/")) {
    return path.slice("my-app/src/".length);
  }
  if (path === "my-app/package.json") {
    return "package.json";
  }
  return path.slice("my-app/".length);
}

function findNodeAndParent(path, current = projectTree, parent = null) {
  if (current.path === path) {
    return { node: current, parent };
  }
  if (current.type !== "folder") {
    return null;
  }
  for (const child of current.children) {
    const found = findNodeAndParent(path, child, current);
    if (found) {
      return found;
    }
  }
  return null;
}

function ensureTabOpen(tabName) {
  if (!state.openTabs.includes(tabName)) {
    state.openTabs.push(tabName);
  }
  state.activeTab = tabName;
}

function closeTab(tabName) {
  const previous = state.openTabs.indexOf(tabName);
  state.openTabs = state.openTabs.filter((entry) => entry !== tabName);
  if (!state.openTabs.length) {
    state.openTabs = ["index.tsx"];
  }
  if (state.activeTab === tabName) {
    const fallbackIndex = Math.max(0, previous - 1);
    state.activeTab = state.openTabs[fallbackIndex];
  }
}

function runTerminalCommand(command) {
  const prompt = `user@machine:~/my-app$ ${command}`;
  state.terminalHistory.push({ type: "prompt", text: prompt });
  if (command === "clear") {
    state.terminalHistory = [];
    return;
  }
  if (command === "ls") {
    state.terminalHistory.push({ type: "output", text: "public  src  package.json" });
    return;
  }
  if (command === "pwd") {
    state.terminalHistory.push({ type: "output", text: "/workspace/my-app" });
    return;
  }
  if (command === "npm run dev") {
    state.terminalHistory.push({ type: "output", text: "> my-app@1.0.0 dev\n> vite" });
    state.terminalHistory.push({
      type: "output",
      text: "  VITE v5.0.0 ready in 248 ms\n  ➜  Local:   http://localhost:5173/\n  ➜  press h to show help",
    });
    return;
  }
  state.terminalHistory.push({ type: "output", text: `Command not found: ${command}` });
}

function showToast(message) {
  refs.toast.textContent = message;
  refs.toast.classList.remove("hidden");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    refs.toast.classList.add("hidden");
  }, 1500);
}

function executeAction(action) {
  switch (action) {
    case "new-file": {
      const fileName = window.prompt("New file name", "untitled.tsx");
      if (!fileName) {
        break;
      }
      const path = `my-app/src/${fileName}`;
      const sourceFolder = findNodeAndParent("my-app/src");
      if (!sourceFolder || sourceFolder.node.type !== "folder") {
        break;
      }
      const node = { type: "file", name: fileName, path, tab: fileName };
      sourceFolder.node.children.push(node);
      if (!fileContents[fileName]) {
        fileContents[fileName] = "";
      }
      ensureTabOpen(fileName);
      showToast(`Created ${fileName}`);
      break;
    }
    case "open-file":
      ensureTabOpen("package.json");
      break;
    case "save-file":
    case "save-as":
      state.modifiedTabs.delete(state.activeTab);
      showToast("File saved");
      break;
    case "close-editor":
      closeTab(state.activeTab);
      break;
    case "toggle-sidebar":
      state.sidebarOpen = !state.sidebarOpen;
      break;
    case "toggle-terminal":
      state.bottomPanelOpen = !state.bottomPanelOpen;
      break;
    case "toggle-right-panel":
      state.rightPanelOpen = !state.rightPanelOpen;
      break;
    case "theme-dark":
      refs.body.setAttribute("data-theme", "dark");
      showToast("Switched to Dark+");
      break;
    case "theme-light":
      refs.body.setAttribute("data-theme", "light");
      showToast("Switched to Light");
      break;
    case "split-right":
      state.splitEditor = !state.splitEditor;
      break;
    case "go-line": {
      const line = Number(window.prompt("Go to line", String(state.activeLine)));
      const lines = activeFileLines();
      if (!Number.isNaN(line) && line >= 1 && line <= lines.length) {
        state.activeLine = line;
        state.activeColumn = 1;
      }
      break;
    }
    case "format-document":
      showToast("Document formatted");
      break;
    case "new-terminal":
      state.terminalHistory.push({ type: "output", text: "Opened terminal session 2" });
      break;
    case "about":
      showToast("Daniel IDE — Cursor style UI");
      break;
    default:
      showToast("Mock action executed");
  }
  state.menuOpen = "";
  state.commandPaletteOpen = false;
  renderAll();
}

function highlightedLine(line) {
  if (!line.length) {
    return "&nbsp;";
  }
  const regex =
    /\/\/.*$|\/\*.*?\*\/|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|\b(?:import|from|const|let|var|return|if|else|for|while|interface|type|export|default|new|as|function|class|extends|implements)\b|\b(?:React|Props|HTMLElement|string|number|boolean)\b|\b\d+(?:\.\d+)?\b|\b[a-zA-Z_][\w]*(?=\()/g;
  let output = "";
  let cursor = 0;
  let match = regex.exec(line);
  while (match) {
    output += escapeHtml(line.slice(cursor, match.index));
    const token = match[0];
    let cls = "";
    if (token.startsWith("//") || token.startsWith("/*")) {
      cls = "token-comment";
    } else if (token.startsWith("'") || token.startsWith('"') || token.startsWith("`")) {
      cls = "token-string";
    } else if (/^(import|from|const|let|var|return|if|else|for|while|interface|type|export|default|new|as|function|class|extends|implements)$/.test(token)) {
      cls = "token-keyword";
    } else if (/^(React|Props|HTMLElement|string|number|boolean)$/.test(token)) {
      cls = "token-type";
    } else if (/^\d+(\.\d+)?$/.test(token)) {
      cls = "token-number";
    } else {
      cls = "token-function";
    }
    output += `<span class="${cls}">${escapeHtml(token)}</span>`;
    cursor = match.index + token.length;
    match = regex.exec(line);
  }
  output += escapeHtml(line.slice(cursor));
  return output || "&nbsp;";
}

function minimapColor(line) {
  if (line.includes("import") || line.includes("const") || line.includes("return")) {
    return "var(--keyword)";
  }
  if (line.includes("'") || line.includes('"')) {
    return "var(--string)";
  }
  if (line.trim().startsWith("//") || line.trim().startsWith("/*")) {
    return "var(--comment)";
  }
  if (/\d/.test(line)) {
    return "var(--number)";
  }
  return "var(--text-muted)";
}

function renderMenuDropdown() {
  const triggers = document.querySelectorAll(".menu-trigger");
  triggers.forEach((trigger) => {
    trigger.classList.toggle("active", trigger.dataset.menu === state.menuOpen);
  });
  if (!state.menuOpen) {
    refs.menuDropdown.classList.add("hidden");
    return;
  }
  const items = menuConfig[state.menuOpen] || [];
  refs.menuDropdown.innerHTML = items
    .map(
      (item) =>
        `<button class="menu-item" data-action="${item.action}" data-source="menu">${item.label}</button>`,
    )
    .join("");
  refs.menuDropdown.classList.remove("hidden");
}

function renderSidebar() {
  if (!state.sidebarOpen) {
    refs.sidebar.classList.add("hidden");
    refs.sidebarResizeHandle.classList.add("hidden");
    refs.sidebar.style.width = "0px";
    return;
  }
  refs.sidebar.classList.remove("hidden");
  refs.sidebarResizeHandle.classList.remove("hidden");
  refs.sidebar.style.width = `${state.sidebarWidth}px`;
  const titles = {
    explorer: "EXPLORER",
    search: "SEARCH",
    source: "SOURCE CONTROL",
    run: "RUN & DEBUG",
    extensions: "EXTENSIONS",
    settings: "SETTINGS",
  };
  const title = titles[state.activityView] || "EXPLORER";
  let content = "";
  if (state.activityView === "explorer") {
    content = `<div class="sidebar-content">${renderTree(projectTree, 0)}</div>`;
  } else if (state.activityView === "search") {
    content = `<div class="sidebar-content">
      <div class="search-controls">
        <input id="searchInput" class="search-input" placeholder="Search" value="${escapeHtml(state.searchQuery)}" />
        <input id="replaceInput" class="replace-input" placeholder="Replace" value="${escapeHtml(state.replaceQuery)}" />
        <div class="toggle-row">
          <button class="toggle-chip" data-toggle="searchCase">Aa</button>
          <button class="toggle-chip" data-toggle="searchWord">W</button>
          <button class="toggle-chip" data-toggle="searchRegex">.*</button>
        </div>
        <div class="list-block">${renderSearchResults()}</div>
      </div>
    </div>`;
  } else if (state.activityView === "source") {
    content = `<div class="sidebar-content">
      ${state.scmFiles
        .map(
          (entry, index) => `<div class="scm-file">
        <span>${entry.file} <span class="badge">${entry.badge}</span></span>
        <button class="toggle-chip" data-scm-index="${index}">${entry.staged ? "Unstage" : "Stage"}</button>
      </div>`,
        )
        .join("")}
      <div class="search-controls">
        <input id="commitInput" class="commit-input" placeholder="Commit message" value="${escapeHtml(state.commitMessage)}" />
        <button class="toggle-chip" data-action="commit">Commit</button>
      </div>
    </div>`;
  } else {
    content = `<div class="sidebar-content"><div class="search-controls muted">Mock ${title.toLowerCase()} panel.</div></div>`;
  }
  refs.sidebar.innerHTML = `<div class="sidebar-head"><span>${title}</span><span class="muted">⋯</span></div>${content}`;
}

function renderTree(node, depth) {
  const indent = "<span class=\"tree-indent\"></span>".repeat(depth);
  const isCollapsed = state.treeCollapsed.has(node.path);
  if (node.type === "folder") {
    const folderLine = `<div class="tree-line" data-kind="folder" data-path="${node.path}">
      ${indent}<span>${isCollapsed ? "▸" : "▾"}</span><span>📁</span><span>${node.name}</span>
    </div>`;
    if (isCollapsed) {
      return folderLine;
    }
    const children = node.children.map((child) => renderTree(child, depth + 1)).join("");
    return `${folderLine}${children}`;
  }
  return `<div class="tree-line ${state.activeTab === node.tab ? "active" : ""}" data-kind="file" data-path="${node.path}" data-tab="${node.tab}">
    ${indent}<span></span><span>📄</span><span>${node.name}</span>
  </div>`;
}

function renderSearchResults() {
  if (!state.searchQuery.trim()) {
    return `<div class="muted">No active query.</div>`;
  }
  const resultItems = [];
  const query = state.searchQuery;
  for (const [tab, content] of Object.entries(fileContents)) {
    const lines = content.split("\n");
    lines.forEach((line, index) => {
      if (matchesQuery(line, query)) {
        resultItems.push(
          `<div class="tree-line" data-search-open="${tab}" data-search-line="${index + 1}">
            <span>${tab}:${index + 1}</span>
          </div>`,
        );
      }
    });
  }
  return resultItems.length ? resultItems.join("") : `<div class="muted">No matches found.</div>`;
}

function matchesQuery(line, query) {
  if (state.searchRegex) {
    try {
      const regex = new RegExp(query, state.searchCase ? "" : "i");
      return regex.test(line);
    } catch {
      return false;
    }
  }
  if (state.searchWord) {
    const regex = new RegExp(`\\b${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, state.searchCase ? "" : "i");
    return regex.test(line);
  }
  if (state.searchCase) {
    return line.includes(query);
  }
  return line.toLowerCase().includes(query.toLowerCase());
}

function renderTabs() {
  const visible = state.openTabs.slice(0, 4);
  const overflow = state.openTabs.slice(4);
  refs.tabs.innerHTML = visible
    .map((tab) => {
      const modified = state.modifiedTabs.has(tab);
      return `<div class="tab ${state.activeTab === tab ? "active" : ""}" data-tab="${tab}" draggable="true">
        <span class="tab-name">${tab}</span>
        ${
          modified
            ? `<span class="tab-dot">●</span>`
            : `<button class="tab-close" data-close-tab="${tab}" title="Close">×</button>`
        }
      </div>`;
    })
    .join("");
  refs.overflowMenu.innerHTML = overflow
    .map((tab) => `<button class="overflow-item" data-tab="${tab}">${tab}</button>`)
    .join("");
  refs.overflowBtn.classList.toggle("hidden", overflow.length === 0);
}

function renderEditorPane(target, showCaret) {
  const content = fileContents[state.activeTab] || "";
  const lines = content.split("\n");
  const lineNumbers = lines.map((_, index) => `<div data-line="${index + 1}">${index + 1}</div>`).join("");
  const code = lines
    .map((line, index) => {
      const lineNumber = index + 1;
      const selected =
        lineNumber >= state.selection.startLine &&
        lineNumber <= state.selection.endLine &&
        state.activeTab === "App.tsx";
      return `<div class="code-line ${lineNumber === state.activeLine ? "active" : ""}" data-line="${lineNumber}">
          ${selected ? `<span class="selection-overlay"></span>` : ""}
          <span class="line-content">${highlightedLine(line)}${
            showCaret && lineNumber === state.activeLine ? `<span class="caret">|</span>` : ""
          }</span>
        </div>`;
    })
    .join("");
  const minimap = lines
    .map((line) => {
      const width = Math.max(18, Math.min(100, line.length * 1.9));
      return `<div class="mini-line" style="width:${width}%; background:${minimapColor(line)};"></div>`;
    })
    .join("");
  target.innerHTML = `<div class="line-numbers">${lineNumbers}</div>
    <div class="code-shell">
      <div class="editor-scroll">
        <div class="code-lines">${code}</div>
      </div>
      <div class="minimap">${minimap}</div>
    </div>`;
}

function renderEditors() {
  refs.editorRegion.classList.toggle("split", state.splitEditor);
  refs.editorPaneSecondary.classList.toggle("hidden", !state.splitEditor);
  if (state.splitEditor) {
    let splitter = refs.editorRegion.querySelector(".editor-splitter");
    if (!splitter) {
      splitter = document.createElement("div");
      splitter.className = "editor-splitter";
      refs.editorRegion.insertBefore(splitter, refs.editorPaneSecondary);
    }
  } else {
    const splitter = refs.editorRegion.querySelector(".editor-splitter");
    if (splitter) {
      splitter.remove();
    }
  }
  renderEditorPane(refs.editorPanePrimary, true);
  if (state.splitEditor) {
    renderEditorPane(refs.editorPaneSecondary, false);
  }
}

function renderPanel() {
  refs.bottomPanel.classList.toggle("hidden", !state.bottomPanelOpen);
  refs.bottomPanel.style.height = `${state.bottomPanelHeight}px`;
  if (!state.bottomPanelOpen) {
    return;
  }
  document.querySelectorAll(".panel-tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.panel === state.bottomPanelTab);
  });
  if (state.bottomPanelTab === "terminal") {
    refs.panelBody.innerHTML = `<div class="terminal-history">
      ${state.terminalHistory
        .map((entry) => `<div class="terminal-line ${entry.type === "prompt" ? "muted" : ""}">${escapeHtml(entry.text)}</div>`)
        .join("")}
      </div>
      <div class="terminal-input-row">
        <span>user@machine:~/my-app$</span>
        <input id="terminalInput" class="terminal-input" placeholder="type command and press Enter" />
      </div>`;
  } else if (state.bottomPanelTab === "problems") {
    refs.panelBody.innerHTML = `<div class="problem error">🔴 src/App.tsx:12 - JSX element has no corresponding closing tag.</div>
      <div class="problem error">❌ src/styles.css:7 - Unexpected token near property value.</div>
      <div class="problem warning">⚠️ src/index.tsx:2 - ReactDOM import is deprecated in this config.</div>`;
  } else if (state.bottomPanelTab === "output") {
    refs.panelBody.innerHTML = `<div class="muted">[build] Watching for file changes...</div>`;
  } else {
    refs.panelBody.innerHTML = `<div class="muted">Debug console is idle. Start a session to see logs.</div>`;
  }
}

function renderRightPanel() {
  refs.rightPanel.classList.toggle("hidden", !state.rightPanelOpen);
  refs.rightResizeHandle.classList.toggle("hidden", !state.rightPanelOpen);
  refs.rightPanel.style.width = `${state.rightPanelWidth}px`;
  if (!state.rightPanelOpen) {
    return;
  }
  refs.rightPanel.innerHTML = `<div class="chat-head">
      <span>Cursor AI</span>
      <span class="muted">claude-3.5-sonnet ▾</span>
    </div>
    <div class="chat-log">
      ${state.chatHistory
        .map((entry) => `<div class="bubble ${entry.role === "user" ? "user" : ""}">${escapeHtml(entry.text)}</div>`)
        .join("")}
    </div>
    <div class="chat-input-row">
      <input id="chatInput" class="chat-input" value="${escapeHtml(state.chatInput)}" placeholder="Ask Cursor anything…" />
      <button class="chat-send" data-action="chat-send">Send</button>
    </div>`;
}

function renderStatus() {
  refs.cursorStatus.textContent = `Ln ${state.activeLine}, Col ${state.activeColumn}`;
}

function filteredCommands() {
  const query = state.commandQuery.trim().toLowerCase();
  if (!query) {
    return paletteCommands;
  }
  return paletteCommands.filter((item) => item.label.toLowerCase().includes(query));
}

function renderCommandPalette() {
  refs.commandPaletteBackdrop.classList.toggle("hidden", !state.commandPaletteOpen);
  if (!state.commandPaletteOpen) {
    return;
  }
  const commands = filteredCommands();
  if (state.commandIndex >= commands.length) {
    state.commandIndex = Math.max(0, commands.length - 1);
  }
  refs.commandList.innerHTML = commands
    .map(
      (command, index) =>
        `<li class="command-item ${index === state.commandIndex ? "active" : ""}" data-command-index="${index}">${command.label}</li>`,
    )
    .join("");
  refs.commandInput.value = state.commandQuery;
  refs.commandInput.focus();
}

function renderAll() {
  renderMenuDropdown();
  renderSidebar();
  renderTabs();
  renderEditors();
  renderPanel();
  renderRightPanel();
  renderStatus();
  renderCommandPalette();
}

function handleExplorerContext(action) {
  if (!state.contextTargetPath) {
    return;
  }
  const target = findNodeAndParent(state.contextTargetPath);
  if (!target) {
    return;
  }
  const folderPath =
    target.node.type === "folder"
      ? target.node.path
      : target.parent
      ? target.parent.path
      : "my-app/src";
  if (action === "new-file") {
    const name = window.prompt("New file name", "newFile.ts");
    if (!name) {
      return;
    }
    const path = `${folderPath}/${name}`;
    const parent = findNodeAndParent(folderPath);
    if (!parent || parent.node.type !== "folder") {
      return;
    }
    const tab = tabNameForPath(path);
    parent.node.children.push({ type: "file", name, path, tab });
    fileContents[tab] = "";
    ensureTabOpen(tab);
    showToast(`Created ${name}`);
  } else if (action === "new-folder") {
    const name = window.prompt("New folder name", "new-folder");
    if (!name) {
      return;
    }
    const parent = findNodeAndParent(folderPath);
    if (!parent || parent.node.type !== "folder") {
      return;
    }
    parent.node.children.push({ type: "folder", name, path: `${folderPath}/${name}`, children: [] });
    showToast(`Created folder ${name}`);
  } else if (action === "rename") {
    const newName = window.prompt("Rename", target.node.name);
    if (!newName || newName === target.node.name) {
      return;
    }
    const oldPath = target.node.path;
    target.node.name = newName;
    const parentPath = target.parent ? target.parent.path : "";
    target.node.path = parentPath ? `${parentPath}/${newName}` : newName;
    if (target.node.type === "file") {
      const oldTab = target.node.tab;
      const newTab = tabNameForPath(target.node.path);
      target.node.tab = newTab;
      fileContents[newTab] = fileContents[oldTab] ?? "";
      delete fileContents[oldTab];
      state.openTabs = state.openTabs.map((tab) => (tab === oldTab ? newTab : tab));
      if (state.activeTab === oldTab) {
        state.activeTab = newTab;
      }
    } else {
      updateChildPaths(target.node, oldPath);
    }
    showToast("Renamed");
  } else if (action === "delete") {
    if (!target.parent || target.parent.type !== "folder") {
      return;
    }
    target.parent.children = target.parent.children.filter((child) => child.path !== target.node.path);
    if (target.node.type === "file") {
      closeTab(target.node.tab);
      delete fileContents[target.node.tab];
    }
    showToast("Deleted");
  }
}

function updateChildPaths(folderNode, oldPrefix) {
  if (folderNode.type !== "folder") {
    return;
  }
  folderNode.children.forEach((child) => {
    child.path = child.path.replace(oldPrefix, folderNode.path);
    if (child.type === "folder") {
      updateChildPaths(child, oldPrefix);
    } else {
      const oldTab = child.tab;
      const newTab = tabNameForPath(child.path);
      if (oldTab !== newTab) {
        child.tab = newTab;
        fileContents[newTab] = fileContents[oldTab] ?? "";
        delete fileContents[oldTab];
        state.openTabs = state.openTabs.map((tab) => (tab === oldTab ? newTab : tab));
        if (state.activeTab === oldTab) {
          state.activeTab = newTab;
        }
      }
    }
  });
}

function openContextMenu(x, y) {
  refs.contextMenu.innerHTML = `
    <button class="context-action" data-context-action="new-file">New File</button>
    <button class="context-action" data-context-action="new-folder">New Folder</button>
    <button class="context-action" data-context-action="rename">Rename</button>
    <button class="context-action" data-context-action="delete">Delete</button>
  `;
  refs.contextMenu.style.left = `${x}px`;
  refs.contextMenu.style.top = `${y}px`;
  refs.contextMenu.classList.remove("hidden");
}

function closePopups() {
  state.menuOpen = "";
  refs.overflowMenu.classList.add("hidden");
  refs.contextMenu.classList.add("hidden");
}

document.addEventListener("click", (event) => {
  const target = event.target;
  const menuTrigger = target.closest(".menu-trigger");
  const menuItem = target.closest(".menu-item");
  const activityBtn = target.closest(".activity-btn");
  const treeLine = target.closest(".tree-line");
  const tab = target.closest(".tab");
  const tabClose = target.closest(".tab-close");
  const overflowBtn = target.closest("#overflowBtn");
  const overflowItem = target.closest(".overflow-item");
  const panelTab = target.closest(".panel-tab");
  const contextAction = target.closest(".context-action");
  const commandItem = target.closest(".command-item");
  const toggleChip = target.closest(".toggle-chip");
  const chatSend = target.closest("[data-action='chat-send']");

  if (menuTrigger) {
    state.menuOpen = state.menuOpen === menuTrigger.dataset.menu ? "" : menuTrigger.dataset.menu;
    renderAll();
    return;
  }

  if (menuItem) {
    executeAction(menuItem.dataset.action);
    return;
  }

  if (activityBtn) {
    const selectedView = activityBtn.dataset.view;
    document.querySelectorAll(".activity-btn").forEach((button) => button.classList.remove("active"));
    activityBtn.classList.add("active");
    if (state.activityView === selectedView) {
      state.sidebarOpen = !state.sidebarOpen;
    } else {
      state.activityView = selectedView;
      state.sidebarOpen = true;
    }
    closePopups();
    renderAll();
    return;
  }

  if (tabClose) {
    closeTab(tabClose.dataset.closeTab);
    renderAll();
    return;
  }

  if (tab) {
    state.activeTab = tab.dataset.tab;
    renderAll();
    return;
  }

  if (overflowBtn) {
    refs.overflowMenu.classList.toggle("hidden");
    return;
  }

  if (overflowItem) {
    state.activeTab = overflowItem.dataset.tab;
    refs.overflowMenu.classList.add("hidden");
    renderAll();
    return;
  }

  if (panelTab) {
    state.bottomPanelTab = panelTab.dataset.panel;
    renderAll();
    return;
  }

  if (target.closest("#panelCloseBtn")) {
    state.bottomPanelOpen = false;
    renderAll();
    return;
  }

  if (treeLine) {
    const kind = treeLine.dataset.kind;
    const path = treeLine.dataset.path;
    if (kind === "folder") {
      if (state.treeCollapsed.has(path)) {
        state.treeCollapsed.delete(path);
      } else {
        state.treeCollapsed.add(path);
      }
    } else {
      ensureTabOpen(treeLine.dataset.tab);
    }
    renderAll();
    return;
  }

  if (target.matches("[data-search-open]")) {
    ensureTabOpen(target.dataset.searchOpen);
    state.activeLine = Number(target.dataset.searchLine) || 1;
    state.activeColumn = 1;
    renderAll();
    return;
  }

  if (toggleChip && target.dataset.toggle) {
    state[target.dataset.toggle] = !state[target.dataset.toggle];
    renderSidebar();
    return;
  }

  if (toggleChip && toggleChip.dataset.scmIndex !== undefined) {
    const index = Number(toggleChip.dataset.scmIndex);
    const entry = state.scmFiles[index];
    entry.staged = !entry.staged;
    renderSidebar();
    return;
  }

  if (toggleChip && toggleChip.dataset.action === "commit") {
    if (!state.commitMessage.trim()) {
      showToast("Enter a commit message");
    } else {
      showToast("Committed changes");
      state.commitMessage = "";
    }
    renderSidebar();
    return;
  }

  if (contextAction) {
    handleExplorerContext(contextAction.dataset.contextAction);
    refs.contextMenu.classList.add("hidden");
    renderAll();
    return;
  }

  if (commandItem) {
    const commands = filteredCommands();
    const command = commands[Number(commandItem.dataset.commandIndex)];
    if (command) {
      executeAction(command.action);
    }
    return;
  }

  if (chatSend) {
    if (state.chatInput.trim()) {
      state.chatHistory.push({ role: "user", text: state.chatInput.trim() });
      state.chatHistory.push({ role: "assistant", text: "Mock reply: I can help refactor that next." });
      state.chatInput = "";
      renderRightPanel();
    }
    return;
  }

  if (!target.closest(".menu-dropdown")) {
    state.menuOpen = "";
  }
  if (!target.closest(".context-menu")) {
    refs.contextMenu.classList.add("hidden");
  }
  if (!target.closest(".overflow-menu")) {
    refs.overflowMenu.classList.add("hidden");
  }
  renderMenuDropdown();
});

document.addEventListener("contextmenu", (event) => {
  const line = event.target.closest(".tree-line");
  if (!line) {
    return;
  }
  event.preventDefault();
  state.contextTargetPath = line.dataset.path;
  openContextMenu(event.clientX, event.clientY);
});

document.addEventListener("input", (event) => {
  const target = event.target;
  if (target.id === "searchInput") {
    state.searchQuery = target.value;
    renderSidebar();
  } else if (target.id === "replaceInput") {
    state.replaceQuery = target.value;
  } else if (target.id === "commitInput") {
    state.commitMessage = target.value;
  } else if (target.id === "commandInput") {
    state.commandQuery = target.value;
    state.commandIndex = 0;
    renderCommandPalette();
  } else if (target.id === "chatInput") {
    state.chatInput = target.value;
  }
});

document.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === "p") {
    event.preventDefault();
    state.commandPaletteOpen = true;
    state.commandQuery = "";
    state.commandIndex = 0;
    renderCommandPalette();
    return;
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
    event.preventDefault();
    executeAction("save-file");
    return;
  }
  if (state.commandPaletteOpen) {
    const commands = filteredCommands();
    if (event.key === "Escape") {
      state.commandPaletteOpen = false;
      renderCommandPalette();
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      state.commandIndex = Math.min(commands.length - 1, state.commandIndex + 1);
      renderCommandPalette();
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      state.commandIndex = Math.max(0, state.commandIndex - 1);
      renderCommandPalette();
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      const command = commands[state.commandIndex];
      if (command) {
        executeAction(command.action);
      }
      return;
    }
  }
  if (event.key === "Escape") {
    closePopups();
    state.commandPaletteOpen = false;
    renderAll();
    return;
  }
  if (event.key === "Enter" && event.target.id === "terminalInput") {
    const value = event.target.value.trim();
    if (value) {
      runTerminalCommand(value);
      renderPanel();
      const input = document.getElementById("terminalInput");
      if (input) {
        input.focus();
      }
    }
  }
  if (event.key === "Enter" && event.target.id === "chatInput") {
    if (state.chatInput.trim()) {
      state.chatHistory.push({ role: "user", text: state.chatInput.trim() });
      state.chatHistory.push({ role: "assistant", text: "Mock reply: command understood." });
      state.chatInput = "";
      renderRightPanel();
    }
  }
});

document.addEventListener("click", (event) => {
  const line = event.target.closest(".code-line");
  if (!line) {
    return;
  }
  const lineNumber = Number(line.dataset.line);
  state.activeLine = lineNumber;
  const lines = activeFileLines();
  const lineText = lines[lineNumber - 1] || "";
  const lineContent = line.querySelector(".line-content");
  if (lineContent) {
    const rect = lineContent.getBoundingClientRect();
    const relativeX = Math.max(0, event.clientX - rect.left);
    const estimated = Math.floor(relativeX / 7.3) + 1;
    state.activeColumn = Math.min(Math.max(1, estimated), lineText.length + 1);
  } else {
    state.activeColumn = 1;
  }
  renderEditors();
  renderStatus();
});

document.addEventListener("dragstart", (event) => {
  const tab = event.target.closest(".tab");
  if (tab) {
    tab.classList.add("dragging");
  }
});

document.addEventListener("dragend", (event) => {
  const tab = event.target.closest(".tab");
  if (tab) {
    tab.classList.remove("dragging");
  }
});

document.addEventListener("mousedown", (event) => {
  if (event.target === refs.sidebarResizeHandle && state.sidebarOpen) {
    state.dragMode = "sidebar";
  } else if (event.target === refs.panelResizeHandle && state.bottomPanelOpen) {
    state.dragMode = "panel";
  } else if (event.target === refs.rightResizeHandle && state.rightPanelOpen) {
    state.dragMode = "right";
  } else {
    return;
  }
  refs.body.style.userSelect = "none";
});

document.addEventListener("mousemove", (event) => {
  if (!state.dragMode) {
    return;
  }
  if (state.dragMode === "sidebar") {
    state.sidebarWidth = Math.min(420, Math.max(160, event.clientX - 48));
    renderSidebar();
  } else if (state.dragMode === "panel") {
    const rootRect = refs.app.getBoundingClientRect();
    const used = event.clientY - rootRect.top;
    const maxPanelHeight = rootRect.height - 180;
    state.bottomPanelHeight = Math.min(420, Math.max(90, rootRect.height - used - 22));
    state.bottomPanelHeight = Math.min(state.bottomPanelHeight, maxPanelHeight);
    renderPanel();
  } else if (state.dragMode === "right") {
    const rootRect = refs.app.getBoundingClientRect();
    const width = rootRect.right - event.clientX;
    state.rightPanelWidth = Math.min(480, Math.max(220, width));
    renderRightPanel();
  }
});

document.addEventListener("mouseup", () => {
  state.dragMode = "";
  refs.body.style.userSelect = "";
});

renderAll();
