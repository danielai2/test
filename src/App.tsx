import { useEffect, useMemo, useRef, useState } from 'react';
import { Code2 } from 'lucide-react';
import type {
  CursorPos,
  EditorGroupState,
  FileNode,
  PanelTab,
  Problem,
  RevealRequest,
  SidebarView,
  TerminalEntry,
  Theme,
  ToastItem,
} from './types';
import { INITIAL_CONTENTS, INITIAL_TREE, languageForFile } from './data/files';
import { startDrag } from './utils/dom';
import { TitleBar } from './components/TitleBar';
import { ActivityBar } from './components/ActivityBar';
import { Sidebar } from './components/Sidebar';
import { TabBar } from './components/TabBar';
import { EditorPane } from './components/EditorPane';
import { BottomPanel, PROBLEMS } from './components/BottomPanel';
import { RightPanel } from './components/RightPanel';
import { StatusBar } from './components/StatusBar';
import { CommandPalette, PaletteMode } from './components/CommandPalette';

type Groups = [EditorGroupState, EditorGroupState | null];

// ---------------------------------------------------------------------------
// Tree helpers (immutable)
// ---------------------------------------------------------------------------

const sortNodes = (a: FileNode, b: FileNode) =>
  a.type !== b.type ? (a.type === 'folder' ? -1 : 1) : a.name.localeCompare(b.name);

function findNode(root: FileNode, id: string): FileNode | null {
  if (root.id === id) return root;
  for (const child of root.children ?? []) {
    const found = findNode(child, id);
    if (found) return found;
  }
  return null;
}

function insertChild(root: FileNode, parentId: string, child: FileNode): FileNode {
  if (root.id === parentId && root.type === 'folder') {
    return { ...root, children: [...(root.children ?? []), child].sort(sortNodes) };
  }
  if (root.children) {
    return { ...root, children: root.children.map((c) => insertChild(c, parentId, child)) };
  }
  return root;
}

function removeFromTree(root: FileNode, id: string): FileNode {
  if (!root.children) return root;
  return {
    ...root,
    children: root.children.filter((c) => c.id !== id).map((c) => removeFromTree(c, id)),
  };
}

function collectIds(node: FileNode): string[] {
  return [node.id, ...(node.children ?? []).flatMap(collectIds)];
}

function renameInTree(
  root: FileNode,
  id: string,
  newName: string
): { tree: FileNode; idMap: Map<string, string> } {
  const idMap = new Map<string, string>();

  const remap = (node: FileNode, oldPrefix: string, newPrefix: string): FileNode => {
    const newId = newPrefix + node.id.slice(oldPrefix.length);
    idMap.set(node.id, newId);
    return {
      ...node,
      id: newId,
      name: node.id === oldPrefix ? newName : node.name,
      children: node.children?.map((c) => remap(c, oldPrefix, newPrefix)),
    };
  };

  const visit = (node: FileNode): FileNode => {
    if (node.id === id) {
      const slash = id.lastIndexOf('/');
      const newId = slash === -1 ? newName : `${id.slice(0, slash)}/${newName}`;
      return remap(node, id, newId);
    }
    if (node.children) {
      return { ...node, children: node.children.map(visit).sort(sortNodes) };
    }
    return node;
  };

  return { tree: visit(root), idMap };
}

function nameOf(id: string): string {
  if (id.startsWith('untitled:')) return id.slice('untitled:'.length);
  const slash = id.lastIndexOf('/');
  return slash === -1 ? id : id.slice(slash + 1);
}

// ---------------------------------------------------------------------------
// Terminal
// ---------------------------------------------------------------------------

const VITE_BANNER = [
  '',
  '> my-app@1.0.0 dev',
  '> vite',
  '',
  '  VITE v5.4.11  ready in 312 ms',
  '',
  '  ➜  Local:   http://localhost:5173/',
  '  ➜  Network: http://192.168.1.42:5173/',
  '  ➜  press h + enter to show help',
];

const INITIAL_TERMINAL: TerminalEntry[] = [
  { kind: 'input', text: 'npm run dev' },
  ...VITE_BANNER.map((text): TerminalEntry => ({ kind: 'output', text })),
];

const TERMINAL_HELP = [
  'Available commands:',
  '  ls             list directory contents',
  '  pwd            print working directory',
  '  whoami         print current user',
  '  date           print current date',
  '  echo <text>    print text',
  '  cat <file>     print file contents',
  '  git status     show working tree status',
  '  npm run dev    start the dev server',
  '  npm install    install dependencies',
  '  node -v        print node version',
  '  clear          clear the terminal',
];

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------

const COMMAND_TOASTS: Record<string, string> = {
  'file.openFile': 'Pick a file from the Explorer on the left',
  'file.saveAs': 'Saved a copy of the active file',
  'edit.undo': 'Nothing to undo',
  'edit.redo': 'Nothing to redo',
  'edit.cut': 'Selection cut to clipboard',
  'edit.copy': 'Selection copied to clipboard',
  'edit.paste': 'Clipboard is empty',
  'edit.find': 'Use the Search view (Ctrl+Shift+F)',
  'selection.selectAll': 'Selected all text in the active editor',
  'selection.expand': 'Selection expanded',
  'selection.shrink': 'Selection shrunk',
  'selection.copyLineUp': 'Line copied up',
  'selection.copyLineDown': 'Line copied down',
  'go.toSymbol': 'No symbols found in the active editor',
  'go.back': 'No earlier locations in history',
  'go.forward': 'No later locations in history',
  'run.toggleBreakpoint': 'Breakpoint toggled on the active line',
  'terminal.runTask': 'No tasks configured for this workspace',
  'help.welcome': 'Welcome to Daniel IDE',
  'help.docs': 'Opening documentation in your browser…',
  'help.about': 'Daniel IDE — a VS Code / Cursor style UI built with React',
  'window.close': 'The window controls are decorative in this demo',
  'window.minimize': 'The window controls are decorative in this demo',
  'window.maximize': 'The window controls are decorative in this demo',
  'misc.settings': 'The Settings UI is not part of this demo',
  'misc.accounts': 'Signed in as daniel',
  'format.document': 'Document formatted with Prettier',
  'status.branch': "You're on branch 'main'",
  'status.sync': 'Already up to date with origin/main',
  'status.indent': 'Indentation: 2 spaces',
  'status.encoding': 'Encoding: UTF-8',
  'status.eol': 'End of line sequence: LF',
  'status.language': 'Language mode is detected from the file extension',
  'status.notifications': 'No new notifications',
};

export default function App() {
  const [theme, setTheme] = useState<Theme>('dark');
  const [sidebarView, setSidebarView] = useState<SidebarView>('explorer');
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [sidebarWidth, setSidebarWidth] = useState(240);

  const [tree, setTree] = useState<FileNode>(INITIAL_TREE);
  const [contents, setContents] = useState<Record<string, string>>(INITIAL_CONTENTS);
  const [modified, setModified] = useState<Set<string>>(
    () => new Set(['my-app/src/App.tsx', 'my-app/src/styles.css'])
  );

  const [groups, setGroups] = useState<Groups>([
    {
      tabs: [
        'my-app/src/App.tsx',
        'my-app/src/index.tsx',
        'my-app/src/styles.css',
        'my-app/package.json',
      ],
      active: 'my-app/src/App.tsx',
    },
    null,
  ]);
  const [focusedGroup, setFocusedGroup] = useState<0 | 1>(0);
  const [cursor, setCursor] = useState<CursorPos>({ line: 12, col: 8 });
  const [reveal, setReveal] = useState<RevealRequest | null>(null);
  const revealNonce = useRef(0);

  const [panelVisible, setPanelVisible] = useState(true);
  const [panelTab, setPanelTab] = useState<PanelTab>('terminal');
  const [panelHeight, setPanelHeight] = useState(200);

  const [rightVisible, setRightVisible] = useState(true);
  const [rightWidth, setRightWidth] = useState(300);

  const [palette, setPalette] = useState<PaletteMode | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastId = useRef(0);
  const untitledCounter = useRef(0);

  const [terminalEntries, setTerminalEntries] = useState<TerminalEntry[]>(INITIAL_TERMINAL);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const fileNames = useMemo(() => {
    const map: Record<string, string> = {};
    const walk = (node: FileNode) => {
      if (node.type === 'file') map[node.id] = node.name;
      node.children?.forEach(walk);
    };
    walk(tree);
    return map;
  }, [tree]);

  const focused = groups[focusedGroup] ?? groups[0];
  const activeFileId = focused.active;
  const activeLanguage = activeFileId ? languageForFile(nameOf(activeFileId)) : null;

  // ------------------------------------------------------------------ toasts

  const showToast = (message: string) => {
    const id = ++toastId.current;
    setToasts((prev) => [...prev, { id, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  };

  // ------------------------------------------------------------------ editor

  const openFile = (id: string, groupIndex: 0 | 1 = focusedGroup) => {
    const gi: 0 | 1 = groups[groupIndex] ? groupIndex : 0;
    const group = groups[gi]!;
    const next: Groups = [...groups] as Groups;
    next[gi] = {
      tabs: group.tabs.includes(id) ? group.tabs : [...group.tabs, id],
      active: id,
    };
    setGroups(next);
    setFocusedGroup(gi);
    if (group.active !== id) setCursor({ line: 1, col: 1 });
  };

  const selectTab = (groupIndex: 0 | 1, id: string) => {
    const group = groups[groupIndex];
    if (!group) return;
    const next: Groups = [...groups] as Groups;
    next[groupIndex] = { ...group, active: id };
    setGroups(next);
    setFocusedGroup(groupIndex);
    if (group.active !== id) setCursor({ line: 1, col: 1 });
  };

  const closeTab = (groupIndex: 0 | 1, id: string) => {
    const group = groups[groupIndex];
    if (!group) return;
    const index = group.tabs.indexOf(id);
    const tabs = group.tabs.filter((t) => t !== id);
    let active = group.active;
    if (active === id) {
      active = tabs[Math.max(0, index - 1)] ?? null;
    }
    const next: Groups = [...groups] as Groups;
    if (groupIndex === 1 && tabs.length === 0) {
      next[1] = null;
      setFocusedGroup(0);
    } else {
      next[groupIndex] = { tabs, active };
    }
    setGroups(next);
  };

  const reorderTabs = (groupIndex: 0 | 1, from: number, to: number) => {
    const group = groups[groupIndex];
    if (!group) return;
    const tabs = [...group.tabs];
    const [moved] = tabs.splice(from, 1);
    tabs.splice(to, 0, moved);
    const next: Groups = [...groups] as Groups;
    next[groupIndex] = { ...group, tabs };
    setGroups(next);
  };

  const newUntitledFile = () => {
    untitledCounter.current += 1;
    const id = `untitled:Untitled-${untitledCounter.current}`;
    setContents((prev) => ({ ...prev, [id]: '' }));
    setModified((prev) => new Set(prev).add(id));
    openFile(id);
  };

  const saveActiveFile = () => {
    if (!activeFileId) {
      showToast('No active editor to save');
      return;
    }
    setModified((prev) => {
      const next = new Set(prev);
      next.delete(activeFileId);
      return next;
    });
    showToast(`Saved ${nameOf(activeFileId)}`);
  };

  const splitRight = () => {
    if (groups[1]) {
      setFocusedGroup(1);
      showToast('Editor is already split');
      return;
    }
    if (!groups[0].active) {
      showToast('Open a file before splitting the editor');
      return;
    }
    setGroups([groups[0], { tabs: [groups[0].active], active: groups[0].active }]);
    setFocusedGroup(1);
  };

  const closeSplit = () => {
    if (!groups[1]) {
      showToast('The editor is not split');
      return;
    }
    setGroups([groups[0], null]);
    setFocusedGroup(0);
  };

  const goToLine = (fileId: string, line: number) => {
    openFile(fileId);
    const lineCount = (contents[fileId] ?? '').split('\n').length;
    const clamped = Math.min(Math.max(1, line), lineCount);
    setCursor({ line: clamped, col: 1 });
    revealNonce.current += 1;
    setReveal({ fileId, line: clamped, nonce: revealNonce.current });
  };

  // ------------------------------------------------------------------ tree

  const createNode = (parentId: string, name: string, type: 'file' | 'folder') => {
    const id = `${parentId}/${name}`;
    if (findNode(tree, id)) {
      showToast(`'${name}' already exists in this folder`);
      return;
    }
    setTree((prev) => insertChild(prev, parentId, { id, name, type, children: type === 'folder' ? [] : undefined }));
    if (type === 'file') {
      setContents((prev) => ({ ...prev, [id]: '' }));
      openFile(id);
    }
    showToast(`Created ${type} '${name}'`);
  };

  const renameNode = (id: string, newName: string) => {
    const node = findNode(tree, id);
    if (!node || node.name === newName) return;
    const { tree: nextTree, idMap } = renameInTree(tree, id, newName);
    setTree(nextTree);
    setContents((prev) => {
      const next: Record<string, string> = {};
      for (const [key, value] of Object.entries(prev)) {
        next[idMap.get(key) ?? key] = value;
      }
      return next;
    });
    setModified((prev) => new Set([...prev].map((key) => idMap.get(key) ?? key)));
    setGroups((prev) => {
      const remapGroup = (g: EditorGroupState | null): EditorGroupState | null =>
        g && {
          tabs: g.tabs.map((t) => idMap.get(t) ?? t),
          active: g.active ? idMap.get(g.active) ?? g.active : null,
        };
      return [remapGroup(prev[0])!, remapGroup(prev[1])];
    });
    showToast(`Renamed to '${newName}'`);
  };

  const deleteNode = (id: string) => {
    const node = findNode(tree, id);
    if (!node) return;
    const ids = new Set(collectIds(node));
    setTree((prev) => removeFromTree(prev, id));
    setContents((prev) => {
      const next = { ...prev };
      for (const key of ids) delete next[key];
      return next;
    });
    setModified((prev) => new Set([...prev].filter((key) => !ids.has(key))));
    setGroups((prev) => {
      const filterGroup = (g: EditorGroupState | null, isSplit: boolean): EditorGroupState | null => {
        if (!g) return null;
        const tabs = g.tabs.filter((t) => !ids.has(t));
        let active = g.active && ids.has(g.active) ? tabs[tabs.length - 1] ?? null : g.active;
        if (isSplit && tabs.length === 0) return null;
        return { tabs, active };
      };
      return [filterGroup(prev[0], false)!, filterGroup(prev[1], true)];
    });
    showToast(`Deleted '${node.name}'`);
  };

  // ------------------------------------------------------------------ panel

  const togglePanel = (tab?: PanelTab) => {
    if (panelVisible && (!tab || panelTab === tab)) {
      setPanelVisible(false);
    } else {
      setPanelVisible(true);
      if (tab) setPanelTab(tab);
    }
  };

  const toggleSidebarView = (view: SidebarView) => {
    if (sidebarVisible && sidebarView === view) {
      setSidebarVisible(false);
    } else {
      setSidebarVisible(true);
      setSidebarView(view);
    }
  };

  // ------------------------------------------------------------------ terminal

  const appendTerminalOutput = (lines: string[]) => {
    setTerminalEntries((prev) => [
      ...prev,
      ...lines.map((text): TerminalEntry => ({ kind: 'output', text })),
    ]);
  };

  const runTerminalCommand = (raw: string) => {
    const cmd = raw.trim();
    if (cmd === 'clear') {
      setTerminalEntries([]);
      return;
    }
    setTerminalEntries((prev) => [...prev, { kind: 'input', text: raw }]);
    if (!cmd) return;

    const [head, ...rest] = cmd.split(/\s+/);
    const arg = rest.join(' ');

    if (cmd === 'npm run dev') {
      appendTerminalOutput(VITE_BANNER);
    } else if (cmd === 'npm install' || cmd === 'npm i') {
      appendTerminalOutput(['', 'added 132 packages, and audited 133 packages in 2.1s', '', 'found 0 vulnerabilities']);
    } else if (head === 'ls') {
      appendTerminalOutput(['node_modules   package.json   public   README.md   src']);
    } else if (head === 'pwd') {
      appendTerminalOutput(['/home/user/my-app']);
    } else if (head === 'whoami') {
      appendTerminalOutput(['user']);
    } else if (head === 'date') {
      appendTerminalOutput([new Date().toString()]);
    } else if (head === 'echo') {
      appendTerminalOutput([arg]);
    } else if (head === 'help') {
      appendTerminalOutput(TERMINAL_HELP);
    } else if (head === 'node' && (arg === '-v' || arg === '--version')) {
      appendTerminalOutput(['v20.11.1']);
    } else if (cmd === 'git status') {
      appendTerminalOutput([
        'On branch main',
        "Your branch is up to date with 'origin/main'.",
        '',
        'Changes not staged for commit:',
        '  modified:   src/App.tsx',
        '  modified:   src/styles.css',
        '',
        'Untracked files:',
        '  public/index.html',
      ]);
    } else if (head === 'cat') {
      const entry = Object.entries(contents).find(
        ([id]) => id === `my-app/${arg}` || id.endsWith(`/${arg}`)
      );
      if (entry) appendTerminalOutput(entry[1].split('\n'));
      else appendTerminalOutput([`cat: ${arg || '<file>'}: No such file or directory`]);
    } else if (head === 'exit') {
      appendTerminalOutput(['logout', '(this demo terminal cannot actually be closed)']);
    } else {
      appendTerminalOutput([`bash: ${head}: command not found`]);
    }
  };

  // ------------------------------------------------------------------ commands

  const executeCommand = (commandId: string) => {
    setPalette(null);
    switch (commandId) {
      case 'file.newFile':
        newUntitledFile();
        break;
      case 'file.save':
        saveActiveFile();
        break;
      case 'file.closeEditor':
        if (activeFileId) closeTab(focusedGroup, activeFileId);
        else showToast('No editor is open');
        break;
      case 'file.openFile':
        setSidebarVisible(true);
        setSidebarView('explorer');
        showToast(COMMAND_TOASTS[commandId]);
        break;
      case 'view.commandPalette':
        setPalette('commands');
        break;
      case 'view.toggleSidebar':
        setSidebarVisible((v) => !v);
        break;
      case 'view.toggleTerminal':
        togglePanel('terminal');
        break;
      case 'view.toggleChat':
        setRightVisible((v) => !v);
        break;
      case 'view.splitRight':
        splitRight();
        break;
      case 'view.closeSplit':
        closeSplit();
        break;
      case 'view.toggleTheme':
        setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
        break;
      case 'view.problems':
      case 'status.problems':
        togglePanel('problems');
        break;
      case 'theme.dark':
        setTheme('dark');
        showToast('Color theme: Dark+');
        break;
      case 'theme.light':
        setTheme('light');
        showToast('Color theme: Light+');
        break;
      case 'go.toLine':
        setPalette('goto');
        break;
      case 'run.startDebugging':
        setPanelVisible(true);
        setPanelTab('debug');
        showToast('Debug session started (chrome attach)');
        break;
      case 'run.runWithoutDebugging':
        setPanelVisible(true);
        setPanelTab('terminal');
        runTerminalCommand('npm run dev');
        break;
      case 'terminal.new':
        setPanelVisible(true);
        setPanelTab('terminal');
        showToast('New terminal session created');
        break;
      case 'terminal.clear':
        setTerminalEntries([]);
        setPanelVisible(true);
        setPanelTab('terminal');
        break;
      default:
        showToast(COMMAND_TOASTS[commandId] ?? `Command not implemented: ${commandId}`);
    }
  };

  // ------------------------------------------------------------------ keyboard

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.shiftKey && e.code === 'KeyP') {
        e.preventDefault();
        setPalette('commands');
      } else if (mod && !e.shiftKey && e.code === 'KeyP') {
        e.preventDefault();
        setPalette('commands');
      } else if (mod && e.code === 'KeyB' && !e.shiftKey) {
        e.preventDefault();
        setSidebarVisible((v) => !v);
      } else if (mod && e.code === 'Backquote') {
        e.preventDefault();
        togglePanel('terminal');
      } else if (mod && e.code === 'KeyS' && !e.shiftKey) {
        e.preventDefault();
        saveActiveFile();
      } else if (mod && e.code === 'KeyG') {
        e.preventDefault();
        setPalette('goto');
      } else if (mod && e.code === 'KeyL') {
        e.preventDefault();
        setRightVisible((v) => !v);
      } else if (mod && e.code === 'Backslash') {
        e.preventDefault();
        splitRight();
      } else if (mod && e.shiftKey && e.code === 'KeyM') {
        e.preventDefault();
        togglePanel('problems');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // ------------------------------------------------------------------ resize

  const handleSidebarResize = (e: React.MouseEvent) => {
    const start = sidebarWidth;
    startDrag(e, 'col-resize', (dx) => {
      setSidebarWidth(Math.min(Math.max(160, start + dx), 480));
    });
  };

  const handlePanelResize = (e: React.MouseEvent) => {
    const start = panelHeight;
    startDrag(e, 'row-resize', (_dx, dy) => {
      setPanelHeight(Math.min(Math.max(80, start - dy), Math.round(window.innerHeight * 0.7)));
    });
  };

  const handleRightResize = (e: React.MouseEvent) => {
    const start = rightWidth;
    startDrag(e, 'col-resize', (dx) => {
      setRightWidth(Math.min(Math.max(220, start - dx), 560));
    });
  };

  // ------------------------------------------------------------------ render

  const errorCount = PROBLEMS.filter((p) => p.severity === 'error').length;
  const warningCount = PROBLEMS.filter((p) => p.severity === 'warning').length;

  const handleProblemClick = (problem: Problem) => {
    goToLine(problem.fileId, problem.line);
  };

  const renderGroup = (groupIndex: 0 | 1) => {
    const group = groups[groupIndex];
    if (!group) return null;
    const fileId = group.active;
    return (
      <div className="editor-group" key={groupIndex}>
        <TabBar
          tabs={group.tabs}
          active={fileId}
          modified={modified}
          fileName={nameOf}
          onSelect={(id) => selectTab(groupIndex, id)}
          onClose={(id) => closeTab(groupIndex, id)}
          onReorder={(from, to) => reorderTabs(groupIndex, from, to)}
        />
        {fileId ? (
          <EditorPane
            fileId={fileId}
            content={contents[fileId] ?? ''}
            language={languageForFile(nameOf(fileId))}
            cursor={cursor}
            showCursor={focusedGroup === groupIndex}
            onFocusPane={() => setFocusedGroup(groupIndex)}
            onCursorChange={setCursor}
            reveal={reveal}
          />
        ) : (
          <div className="editor-empty" onMouseDown={() => setFocusedGroup(groupIndex)}>
            <Code2 size={72} strokeWidth={0.6} />
            <div className="editor-empty-hints">
              <div>
                <span>Show All Commands</span>
                <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd>
              </div>
              <div>
                <span>Toggle Terminal</span>
                <kbd>Ctrl</kbd>+<kbd>`</kbd>
              </div>
              <div>
                <span>Toggle Sidebar</span>
                <kbd>Ctrl</kbd>+<kbd>B</kbd>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="app">
      <TitleBar
        theme={theme}
        onCommand={executeCommand}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
      />
      <div className="main">
        <ActivityBar
          activeView={sidebarView}
          sidebarVisible={sidebarVisible}
          onSelectView={toggleSidebarView}
          onCommand={executeCommand}
        />
        {sidebarVisible && (
          <>
            <div className="sidebar" style={{ width: sidebarWidth }}>
              <Sidebar
                view={sidebarView}
                tree={tree}
                contents={contents}
                fileNames={fileNames}
                activeFileId={activeFileId}
                onOpenFile={openFile}
                onGoToLine={goToLine}
                onCreateNode={createNode}
                onRenameNode={renameNode}
                onDeleteNode={deleteNode}
                onCommand={executeCommand}
                onToast={showToast}
              />
            </div>
            <div className="resizer resizer-v" onMouseDown={handleSidebarResize} />
          </>
        )}
        <div className="center">
          <div className="editors">
            {renderGroup(0)}
            {groups[1] && <div className="editor-split-divider" />}
            {renderGroup(1)}
          </div>
          {panelVisible && (
            <>
              <div className="resizer resizer-h" onMouseDown={handlePanelResize} />
              <div style={{ height: panelHeight, flexShrink: 0 }}>
                <BottomPanel
                  activeTab={panelTab}
                  terminalEntries={terminalEntries}
                  onTabChange={setPanelTab}
                  onClose={() => setPanelVisible(false)}
                  onTerminalCommand={runTerminalCommand}
                  onProblemClick={handleProblemClick}
                  onToast={showToast}
                />
              </div>
            </>
          )}
        </div>
        <div className={rightVisible ? 'right-wrap' : 'right-wrap hidden'}>
          <div className="resizer resizer-v" onMouseDown={handleRightResize} />
          <div style={{ width: rightWidth, height: '100%' }}>
            <RightPanel onClose={() => setRightVisible(false)} />
          </div>
        </div>
      </div>
      <StatusBar
        cursor={cursor}
        language={activeLanguage}
        errorCount={errorCount}
        warningCount={warningCount}
        onCommand={executeCommand}
      />

      {palette && (
        <CommandPalette
          mode={palette}
          onExecute={executeCommand}
          onGoToLine={(line) => {
            setPalette(null);
            if (activeFileId) goToLine(activeFileId, line);
            else showToast('No active editor');
          }}
          onClose={() => setPalette(null)}
        />
      )}

      <div className="toasts">
        {toasts.map((toast) => (
          <div key={toast.id} className="toast">
            {toast.message}
          </div>
        ))}
      </div>
    </div>
  );
}
