import { FormEvent, KeyboardEvent, MouseEvent, ReactNode, useEffect, useMemo, useState } from 'react';

type Activity = 'explorer' | 'search' | 'source' | 'run' | 'extensions' | 'settings';
type BottomTab = 'terminal' | 'problems' | 'output' | 'debug';
type ThemeName = 'dark' | 'light';

type FileModel = {
  id: string;
  name: string;
  path: string;
  language: 'tsx' | 'css' | 'json' | 'html';
  content: string;
  modified?: boolean;
};

type Command = {
  label: string;
  run: () => void;
};

const initialFiles: Record<string, FileModel> = {
  'index.tsx': {
    id: 'index.tsx',
    name: 'index.tsx',
    path: 'my-app/src/index.tsx',
    language: 'tsx',
    content: `import React from 'react';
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
  },
  'App.tsx': {
    id: 'App.tsx',
    name: 'App.tsx',
    path: 'my-app/src/App.tsx',
    language: 'tsx',
    modified: true,
    content: `import React, { useState } from 'react';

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
  },
  'styles.css': {
    id: 'styles.css',
    name: 'styles.css',
    path: 'my-app/src/styles.css',
    language: 'css',
    content: `/* Global styles */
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
  },
  'package.json': {
    id: 'package.json',
    name: 'package.json',
    path: 'my-app/package.json',
    language: 'json',
    content: `{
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
  },
  'index.html': {
    id: 'index.html',
    name: 'index.html',
    path: 'my-app/public/index.html',
    language: 'html',
    content: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>my-app</title>
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>`,
  },
};

const activityItems: Array<{ id: Activity; label: string; icon: string }> = [
  { id: 'explorer', label: 'Explorer', icon: 'EX' },
  { id: 'search', label: 'Search', icon: 'SE' },
  { id: 'source', label: 'Source Control', icon: 'SC' },
  { id: 'run', label: 'Run and Debug', icon: 'RD' },
  { id: 'extensions', label: 'Extensions', icon: 'XT' },
];

const menuItems = {
  File: ['New File', 'Open File', 'Save', 'Save As...', 'Close Editor'],
  Edit: ['Undo', 'Redo', 'Cut', 'Copy', 'Paste'],
  Selection: ['Select All', 'Expand Selection', 'Shrink Selection'],
  View: ['Command Palette...', 'Split Right', 'Toggle Terminal', 'Toggle Sidebar'],
  Go: ['Go to File...', 'Go to Line...', 'Go Back', 'Go Forward'],
  Run: ['Start Debugging', 'Run Without Debugging', 'Stop Debugging'],
  Terminal: ['New Terminal', 'Split Terminal', 'Run Build Task'],
  Help: ['Welcome', 'Keyboard Shortcuts', 'About Daniel IDE'],
};

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

function App() {
  const [files, setFiles] = useState<Record<string, FileModel>>(initialFiles);
  const [openTabs, setOpenTabs] = useState<string[]>(['index.tsx', 'App.tsx', 'styles.css']);
  const [activeFileId, setActiveFileId] = useState('App.tsx');
  const [activeActivity, setActiveActivity] = useState<Activity>('explorer');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarWidth, setSidebarWidth] = useState(260);
  const [rightPanelOpen, setRightPanelOpen] = useState(true);
  const [rightPanelWidth, setRightPanelWidth] = useState(300);
  const [bottomPanelOpen, setBottomPanelOpen] = useState(true);
  const [bottomPanelHeight, setBottomPanelHeight] = useState(220);
  const [bottomTab, setBottomTab] = useState<BottomTab>('terminal');
  const [activeLine, setActiveLine] = useState(12);
  const [activeCol, setActiveCol] = useState(8);
  const [menuOpen, setMenuOpen] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState('');
  const [paletteIndex, setPaletteIndex] = useState(0);
  const [terminalInput, setTerminalInput] = useState('');
  const [terminalHistory, setTerminalHistory] = useState<string[]>([
    'user@machine:~/my-app$ npm install',
    'added 147 packages, and audited 148 packages in 2s',
    'user@machine:~/my-app$ npm run dev',
    'VITE v5.0.0 ready in 327 ms',
    'Local: http://localhost:5173/',
  ]);
  const [toast, setToast] = useState<string | null>(null);
  const [theme, setTheme] = useState<ThemeName>('dark');
  const [splitEditor, setSplitEditor] = useState(false);
  const [searchFlags, setSearchFlags] = useState({ case: false, word: false, regex: false });

  const activeFile = files[activeFileId] ?? files['index.tsx'];
  const splitFile = files[activeFileId === 'App.tsx' ? 'index.tsx' : 'App.tsx'];

  const commands: Command[] = useMemo(
    () => [
      { label: 'File: New File', run: () => createNewFile() },
      { label: 'View: Toggle Terminal', run: () => setBottomPanelOpen((value) => !value) },
      { label: 'View: Toggle Sidebar', run: () => setSidebarOpen((value) => !value) },
      { label: 'View: Split Right', run: () => setSplitEditor(true) },
      { label: 'Theme: Dark+', run: () => setTheme('dark') },
      { label: 'Theme: Light', run: () => setTheme('light') },
      { label: 'Format Document', run: () => showToast('Formatted document') },
      { label: 'Go to Line...', run: () => setActiveLine(1) },
    ],
    [],
  );

  const filteredCommands = commands.filter((command) =>
    command.label.toLowerCase().includes(paletteQuery.toLowerCase().replace(/^>/, '').trim()),
  );

  useEffect(() => {
    const handleGlobalKeyDown = (event: globalThis.KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === 'p') {
        event.preventDefault();
        setPaletteOpen(true);
        setPaletteQuery('');
        setPaletteIndex(0);
      }
      if (event.key === 'Escape') {
        setMenuOpen(null);
        setContextMenu(null);
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  useEffect(() => {
    setPaletteIndex(0);
  }, [paletteQuery]);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(null), 1800);
  }

  function openFile(fileId: string) {
    if (!files[fileId]) {
      return;
    }
    setOpenTabs((tabs) => (tabs.includes(fileId) ? tabs : [...tabs, fileId]));
    setActiveFileId(fileId);
    setActiveLine(1);
    setActiveCol(1);
  }

  function closeTab(fileId: string, event?: MouseEvent<HTMLButtonElement>) {
    event?.stopPropagation();
    setOpenTabs((tabs) => {
      const next = tabs.filter((tab) => tab !== fileId);
      if (activeFileId === fileId) {
        const fallbackIndex = Math.max(0, tabs.indexOf(fileId) - 1);
        setActiveFileId(next[fallbackIndex] ?? next[0] ?? 'index.tsx');
      }
      return next.length ? next : ['index.tsx'];
    });
  }

  function createNewFile() {
    const id = `untitled-${Object.keys(files).filter((fileId) => fileId.startsWith('untitled')).length + 1}.tsx`;
    const nextFile: FileModel = {
      id,
      name: id,
      path: `my-app/src/${id}`,
      language: 'tsx',
      modified: true,
      content: `export function Untitled() {
  return <div>Start coding...</div>;
}`,
    };
    setFiles((current) => ({ ...current, [id]: nextFile }));
    setOpenTabs((tabs) => [...tabs, id]);
    setActiveFileId(id);
    setActiveLine(1);
    setActiveCol(1);
    showToast('Created new file');
  }

  function handleMenuAction(label: string) {
    setMenuOpen(null);
    if (label === 'New File') {
      createNewFile();
      return;
    }
    if (label === 'Save' || label === 'Save As...') {
      setFiles((current) => ({
        ...current,
        [activeFileId]: { ...current[activeFileId], modified: false },
      }));
      showToast('Saved file');
      return;
    }
    if (label === 'Close Editor') {
      closeTab(activeFileId);
      return;
    }
    if (label === 'Command Palette...') {
      setPaletteOpen(true);
      return;
    }
    if (label === 'Split Right') {
      setSplitEditor((value) => !value);
      return;
    }
    if (label === 'Toggle Terminal') {
      setBottomPanelOpen((value) => !value);
      return;
    }
    if (label === 'Toggle Sidebar') {
      setSidebarOpen((value) => !value);
      return;
    }
    showToast(label);
  }

  function handleActivityClick(activity: Activity) {
    if (activeActivity === activity && sidebarOpen) {
      setSidebarOpen(false);
      return;
    }
    setActiveActivity(activity);
    setSidebarOpen(true);
  }

  function beginSidebarResize(event: MouseEvent<HTMLDivElement>) {
    event.preventDefault();
    const startX = event.clientX;
    const startWidth = sidebarWidth;
    document.body.classList.add('is-resizing');

    const onMove = (moveEvent: globalThis.MouseEvent) => {
      setSidebarWidth(clamp(startWidth + moveEvent.clientX - startX, 180, 420));
    };
    const onUp = () => {
      document.body.classList.remove('is-resizing');
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }

  function beginBottomResize(event: MouseEvent<HTMLDivElement>) {
    event.preventDefault();
    const startY = event.clientY;
    const startHeight = bottomPanelHeight;
    document.body.classList.add('is-resizing');

    const onMove = (moveEvent: globalThis.MouseEvent) => {
      setBottomPanelHeight(clamp(startHeight - (moveEvent.clientY - startY), 120, 420));
    };
    const onUp = () => {
      document.body.classList.remove('is-resizing');
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }

  function beginRightResize(event: MouseEvent<HTMLDivElement>) {
    event.preventDefault();
    const startX = event.clientX;
    const startWidth = rightPanelWidth;
    document.body.classList.add('is-resizing');

    const onMove = (moveEvent: globalThis.MouseEvent) => {
      setRightPanelWidth(clamp(startWidth - (moveEvent.clientX - startX), 240, 420));
    };
    const onUp = () => {
      document.body.classList.remove('is-resizing');
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }

  function executePaletteCommand(command: Command | undefined) {
    if (!command) {
      return;
    }
    command.run();
    setPaletteOpen(false);
    setPaletteQuery('');
  }

  function handlePaletteKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setPaletteIndex((index) => clamp(index + 1, 0, Math.max(0, filteredCommands.length - 1)));
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setPaletteIndex((index) => clamp(index - 1, 0, Math.max(0, filteredCommands.length - 1)));
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      executePaletteCommand(filteredCommands[paletteIndex]);
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      setPaletteOpen(false);
    }
  }

  function handleTerminalSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const command = terminalInput.trim();
    if (!command) {
      return;
    }
    const prompt = `user@machine:~/my-app$ ${command}`;
    if (command === 'clear') {
      setTerminalHistory([]);
      setTerminalInput('');
      return;
    }
    const responses: Record<string, string[]> = {
      ls: ['public  src  package.json  vite.config.ts'],
      pwd: ['/home/user/my-app'],
      'npm run dev': ['> my-app@1.0.0 dev', '> vite', 'VITE v5.0.0 ready in 281 ms', 'Local: http://localhost:5173/'],
      help: ['Available commands: ls, pwd, npm run dev, clear, help'],
    };
    setTerminalHistory((history) => [
      ...history,
      prompt,
      ...(responses[command] ?? [`command not found: ${command}`, 'Try: ls, pwd, npm run dev, clear']),
    ]);
    setTerminalInput('');
  }

  function handleLineClick(event: MouseEvent<HTMLDivElement>, line: string, lineNumber: number) {
    const codeNode = event.currentTarget.querySelector('.code-text') as HTMLSpanElement | null;
    const left = codeNode?.getBoundingClientRect().left ?? event.currentTarget.getBoundingClientRect().left;
    const measured = Math.floor((event.clientX - left) / 7.8) + 1;
    setActiveLine(lineNumber);
    setActiveCol(clamp(measured, 1, Math.max(1, line.length + 1)));
  }

  return (
    <div className={`ide-shell theme-${theme}`} onClick={() => setContextMenu(null)}>
      <TitleBar
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
        onMenuAction={handleMenuAction}
        theme={theme}
        toggleTheme={() => setTheme((value) => (value === 'dark' ? 'light' : 'dark'))}
      />
      <main className="workspace">
        <ActivityBar active={activeActivity} onSelect={handleActivityClick} />
        {sidebarOpen && (
          <>
            <Sidebar
              activity={activeActivity}
              width={sidebarWidth}
              files={files}
              openFile={openFile}
              contextMenu={(event) => {
                event.preventDefault();
                event.stopPropagation();
                setContextMenu({ x: event.clientX, y: event.clientY });
              }}
              searchFlags={searchFlags}
              setSearchFlags={setSearchFlags}
              toggleTheme={() => setTheme((value) => (value === 'dark' ? 'light' : 'dark'))}
            />
            <div className="resize-handle vertical" onMouseDown={beginSidebarResize} />
          </>
        )}
        <section className="center-stack">
          <TabBar files={files} tabs={openTabs} activeFileId={activeFileId} setActiveFileId={setActiveFileId} closeTab={closeTab} />
          <section className={`editor-region ${splitEditor ? 'split' : ''}`}>
            <EditorPane file={activeFile} activeLine={activeLine} activeCol={activeCol} onLineClick={handleLineClick} title="Primary" />
            {splitEditor && (
              <EditorPane file={splitFile} activeLine={activeLine} activeCol={activeCol} onLineClick={handleLineClick} title="Split Right" />
            )}
          </section>
          {bottomPanelOpen && (
            <BottomPanel
              height={bottomPanelHeight}
              tab={bottomTab}
              setTab={setBottomTab}
              onResize={beginBottomResize}
              close={() => setBottomPanelOpen(false)}
              terminalInput={terminalInput}
              setTerminalInput={setTerminalInput}
              terminalHistory={terminalHistory}
              onTerminalSubmit={handleTerminalSubmit}
            />
          )}
        </section>
        {rightPanelOpen && (
          <>
            <div className="resize-handle right" onMouseDown={beginRightResize} />
            <RightPanel width={rightPanelWidth} close={() => setRightPanelOpen(false)} />
          </>
        )}
        {!rightPanelOpen && (
          <button className="open-ai-button" onClick={() => setRightPanelOpen(true)}>
            AI
          </button>
        )}
      </main>
      <StatusBar file={activeFile} activeLine={activeLine} activeCol={activeCol} openPanel={() => setBottomPanelOpen(true)} />
      {contextMenu && <ContextMenu x={contextMenu.x} y={contextMenu.y} onAction={showToast} />}
      {paletteOpen && (
        <CommandPalette
          query={paletteQuery}
          setQuery={setPaletteQuery}
          commands={filteredCommands}
          selectedIndex={paletteIndex}
          setSelectedIndex={setPaletteIndex}
          onKeyDown={handlePaletteKeyDown}
          execute={executePaletteCommand}
          close={() => setPaletteOpen(false)}
        />
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

function TitleBar({
  menuOpen,
  setMenuOpen,
  onMenuAction,
  theme,
  toggleTheme,
}: {
  menuOpen: string | null;
  setMenuOpen: (menu: string | null) => void;
  onMenuAction: (label: string) => void;
  theme: ThemeName;
  toggleTheme: () => void;
}) {
  return (
    <header className="titlebar">
      <div className="window-controls" aria-label="Window controls">
        <span className="control close" />
        <span className="control minimize" />
        <span className="control maximize" />
      </div>
      <div className="app-brand">
        <span className="logo-mark">D</span>
        <strong>Daniel IDE</strong>
      </div>
      <nav className="menu-bar" aria-label="Application menu">
        {Object.entries(menuItems).map(([menu, items]) => (
          <div className="menu-root" key={menu}>
            <button className="menu-button" onClick={() => setMenuOpen(menuOpen === menu ? null : menu)}>
              {menu}
            </button>
            {menuOpen === menu && (
              <div className="dropdown">
                {items.map((item) => (
                  <button className="dropdown-item" key={item} onClick={() => onMenuAction(item)}>
                    <span>{item}</span>
                    <kbd>{shortcutFor(item)}</kbd>
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>
      <button className="theme-button" onClick={toggleTheme}>
        {theme === 'dark' ? 'Dark+' : 'Light'} Theme
      </button>
    </header>
  );
}

function ActivityBar({ active, onSelect }: { active: Activity; onSelect: (activity: Activity) => void }) {
  return (
    <aside className="activity-bar" aria-label="Activity bar">
      <div className="activity-top">
        {activityItems.map((item) => (
          <button
            key={item.id}
            title={item.label}
            className={`activity-button ${active === item.id ? 'active' : ''}`}
            onClick={() => onSelect(item.id)}
          >
            <span>{item.icon}</span>
          </button>
        ))}
      </div>
      <button title="Settings" className={`activity-button settings ${active === 'settings' ? 'active' : ''}`} onClick={() => onSelect('settings')}>
        <span>ST</span>
      </button>
    </aside>
  );
}

function Sidebar({
  activity,
  width,
  files,
  openFile,
  contextMenu,
  searchFlags,
  setSearchFlags,
  toggleTheme,
}: {
  activity: Activity;
  width: number;
  files: Record<string, FileModel>;
  openFile: (fileId: string) => void;
  contextMenu: (event: MouseEvent<HTMLButtonElement>) => void;
  searchFlags: { case: boolean; word: boolean; regex: boolean };
  setSearchFlags: (flags: { case: boolean; word: boolean; regex: boolean }) => void;
  toggleTheme: () => void;
}) {
  return (
    <aside className="sidebar" style={{ width }}>
      {activity === 'explorer' && <ExplorerView files={files} openFile={openFile} contextMenu={contextMenu} />}
      {activity === 'search' && <SearchView searchFlags={searchFlags} setSearchFlags={setSearchFlags} />}
      {activity === 'source' && <SourceControlView />}
      {activity === 'run' && <RunView />}
      {activity === 'extensions' && <ExtensionsView />}
      {activity === 'settings' && <SettingsView toggleTheme={toggleTheme} />}
    </aside>
  );
}

function ExplorerView({
  files,
  openFile,
  contextMenu,
}: {
  files: Record<string, FileModel>;
  openFile: (fileId: string) => void;
  contextMenu: (event: MouseEvent<HTMLButtonElement>) => void;
}) {
  const [srcOpen, setSrcOpen] = useState(true);
  const [publicOpen, setPublicOpen] = useState(true);
  return (
    <>
      <PanelHeader title="Explorer" action="..." />
      <div className="tree" onContextMenu={(event) => event.preventDefault()}>
        <button className="tree-row folder open">v my-app</button>
        <button className="tree-row folder nested" onClick={() => setSrcOpen((value) => !value)}>
          {srcOpen ? 'v' : '>'} src
        </button>
        {srcOpen && (
          <div>
            {['index.tsx', 'App.tsx', 'styles.css'].map((fileId) => (
              <button key={fileId} className="tree-row file depth-2" onClick={() => openFile(fileId)} onContextMenu={contextMenu}>
                <span className={`file-dot lang-${files[fileId].language}`} />
                {files[fileId].name}
              </button>
            ))}
          </div>
        )}
        <button className="tree-row folder nested" onClick={() => setPublicOpen((value) => !value)}>
          {publicOpen ? 'v' : '>'} public
        </button>
        {publicOpen && (
          <button className="tree-row file depth-2" onClick={() => openFile('index.html')} onContextMenu={contextMenu}>
            <span className="file-dot lang-html" />
            index.html
          </button>
        )}
        <button className="tree-row file nested" onClick={() => openFile('package.json')} onContextMenu={contextMenu}>
          <span className="file-dot lang-json" />
          package.json
        </button>
      </div>
    </>
  );
}

function SearchView({
  searchFlags,
  setSearchFlags,
}: {
  searchFlags: { case: boolean; word: boolean; regex: boolean };
  setSearchFlags: (flags: { case: boolean; word: boolean; regex: boolean }) => void;
}) {
  return (
    <>
      <PanelHeader title="Search" />
      <div className="search-boxes">
        <input placeholder="Search" defaultValue="useState" />
        <input placeholder="Replace" />
        <div className="toggle-row">
          {[
            ['case', 'Aa'],
            ['word', 'Word'],
            ['regex', '.*'],
          ].map(([key, label]) => (
            <button
              key={key}
              className={searchFlags[key as keyof typeof searchFlags] ? 'active' : ''}
              onClick={() => setSearchFlags({ ...searchFlags, [key]: !searchFlags[key as keyof typeof searchFlags] })}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="results">
        <p>3 results in 2 files</p>
        <button>App.tsx:1 import React, {'{ useState }'}</button>
        <button>App.tsx:8 const [count, setCount] = useState(0);</button>
        <button>package.json:13 "typescript": "^5.0.0"</button>
      </div>
    </>
  );
}

function SourceControlView() {
  return (
    <>
      <PanelHeader title="Source Control" action="Refresh" />
      <div className="scm-list">
        {[
          ['M', 'src/App.tsx'],
          ['M', 'src/styles.css'],
          ['U', 'src/components/EditorPane.tsx'],
        ].map(([badge, file]) => (
          <div className="scm-row" key={file}>
            <span className={`scm-badge ${badge === 'U' ? 'new' : ''}`}>{badge}</span>
            <span>{file}</span>
            <button>+</button>
          </div>
        ))}
      </div>
      <textarea className="commit-box" placeholder="Message (Ctrl+Enter to commit)" />
      <button className="primary-action">Commit</button>
    </>
  );
}

function RunView() {
  return (
    <>
      <PanelHeader title="Run and Debug" />
      <div className="empty-panel">
        <button className="primary-action">Run and Debug</button>
        <p>Launch Chrome against the local Vite server.</p>
      </div>
    </>
  );
}

function ExtensionsView() {
  return (
    <>
      <PanelHeader title="Extensions" />
      <input className="extension-search" placeholder="Search Extensions in Marketplace" />
      {['Prettier', 'ESLint', 'GitLens', 'Tailwind CSS IntelliSense'].map((extension) => (
        <div className="extension-card" key={extension}>
          <strong>{extension}</strong>
          <span>Installed</span>
        </div>
      ))}
    </>
  );
}

function SettingsView({ toggleTheme }: { toggleTheme: () => void }) {
  return (
    <>
      <PanelHeader title="Settings" />
      <div className="settings-list">
        <button onClick={toggleTheme}>Toggle Color Theme</button>
        <button>Keyboard Shortcuts</button>
        <button>Open User Settings JSON</button>
      </div>
    </>
  );
}

function PanelHeader({ title, action }: { title: string; action?: string }) {
  return (
    <div className="panel-header">
      <span>{title}</span>
      {action && <button>{action}</button>}
    </div>
  );
}

function TabBar({
  files,
  tabs,
  activeFileId,
  setActiveFileId,
  closeTab,
}: {
  files: Record<string, FileModel>;
  tabs: string[];
  activeFileId: string;
  setActiveFileId: (fileId: string) => void;
  closeTab: (fileId: string, event?: MouseEvent<HTMLButtonElement>) => void;
}) {
  return (
    <div className="tab-bar">
      <div className="tabs">
        {tabs.map((fileId) => {
          const file = files[fileId];
          return (
            <button
              draggable
              key={fileId}
              className={`tab ${activeFileId === fileId ? 'active' : ''}`}
              onClick={() => setActiveFileId(fileId)}
              title={file.path}
            >
              <span className={`file-dot lang-${file.language}`} />
              <span>{file.name}</span>
              {file.modified ? <span className="modified-dot">*</span> : <span className="tab-close" onClick={(event) => closeTab(fileId, event)}>x</span>}
            </button>
          );
        })}
      </div>
      <button className="tab-overflow">More</button>
    </div>
  );
}

function EditorPane({
  file,
  activeLine,
  activeCol,
  onLineClick,
  title,
}: {
  file: FileModel;
  activeLine: number;
  activeCol: number;
  onLineClick: (event: MouseEvent<HTMLDivElement>, line: string, lineNumber: number) => void;
  title: string;
}) {
  const lines = file.content.split('\n');
  return (
    <section className="editor-pane">
      <div className="breadcrumbs">
        <span>{title}</span>
        <span>my-app</span>
        <span>{file.path.replace('my-app/', '')}</span>
      </div>
      <div className="editor-scroll">
        <div className="code-lines">
          {lines.map((line, index) => {
            const lineNumber = index + 1;
            return (
              <div
                className={`editor-line ${activeLine === lineNumber ? 'current' : ''}`}
                key={`${file.id}-${lineNumber}`}
                onClick={(event) => onLineClick(event, line, lineNumber)}
              >
                <span className="line-number">{lineNumber}</span>
                <span className="code-text">
                  {renderHighlightedLine(line, file.language, activeLine === lineNumber)}
                  {activeLine === lineNumber && <span className="caret" style={{ left: `${Math.max(0, activeCol - 1) * 7.8}px` }} />}
                </span>
              </div>
            );
          })}
        </div>
        <Minimap lines={lines} language={file.language} />
      </div>
    </section>
  );
}

function Minimap({ lines, language }: { lines: string[]; language: FileModel['language'] }) {
  return (
    <aside className="minimap" aria-label="Code minimap">
      {lines.map((line, index) => (
        <span className={`mini-line ${miniClass(line, language)}`} style={{ width: `${clamp(line.length * 2, 14, 72)}px` }} key={index} />
      ))}
    </aside>
  );
}

function BottomPanel({
  height,
  tab,
  setTab,
  onResize,
  close,
  terminalInput,
  setTerminalInput,
  terminalHistory,
  onTerminalSubmit,
}: {
  height: number;
  tab: BottomTab;
  setTab: (tab: BottomTab) => void;
  onResize: (event: MouseEvent<HTMLDivElement>) => void;
  close: () => void;
  terminalInput: string;
  setTerminalInput: (input: string) => void;
  terminalHistory: string[];
  onTerminalSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <section className="bottom-panel" style={{ height }}>
      <div className="resize-handle horizontal" onMouseDown={onResize} />
      <div className="bottom-tabs">
        {[
          ['terminal', 'TERMINAL'],
          ['problems', 'PROBLEMS'],
          ['output', 'OUTPUT'],
          ['debug', 'DEBUG CONSOLE'],
        ].map(([id, label]) => (
          <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id as BottomTab)}>
            {label}
          </button>
        ))}
        <button className="panel-close" onClick={close}>
          x
        </button>
      </div>
      <div className="bottom-content">
        {tab === 'terminal' && (
          <div className="terminal">
            <div className="terminal-history">
              {terminalHistory.map((line, index) => (
                <div key={index}>{line}</div>
              ))}
            </div>
            <form onSubmit={onTerminalSubmit} className="terminal-form">
              <span>user@machine:~/my-app$</span>
              <input value={terminalInput} onChange={(event) => setTerminalInput(event.target.value)} autoComplete="off" />
            </form>
          </div>
        )}
        {tab === 'problems' && (
          <div className="problems">
            <p className="error">ERROR App.tsx:4: Props.title is declared but never read.</p>
            <p className="error">ERROR styles.css:9: Unexpected duplicate selector body.</p>
            <p className="warning">WARN package.json:13: TypeScript version can be updated.</p>
          </div>
        )}
        {tab === 'output' && <pre className="output">[vite] hot updated: /src/App.tsx{'\n'}[prettier] formatted document in 42ms</pre>}
        {tab === 'debug' && <pre className="output">Debugger listening on ws://127.0.0.1:9229{'\n'}No breakpoints currently hit.</pre>}
      </div>
    </section>
  );
}

function RightPanel({ width, close }: { width: number; close: () => void }) {
  return (
    <aside className="right-panel" style={{ width }}>
      <header className="ai-header">
        <strong>Cursor AI</strong>
        <select defaultValue="claude-3.5-sonnet">
          <option>claude-3.5-sonnet</option>
          <option>gpt-4.1</option>
          <option>local-small</option>
        </select>
        <button onClick={close}>x</button>
      </header>
      <div className="chat-history">
        <div className="bubble user">Can you explain this component?</div>
        <div className="bubble assistant">It renders a counter and keeps state with React useState.</div>
        <div className="bubble user">Add a terminal panel.</div>
        <div className="bubble assistant">Done. The terminal understands ls, pwd, npm run dev, clear, and help.</div>
      </div>
      <form className="chat-input">
        <textarea placeholder="Ask Cursor anything..." />
        <button type="button">Send</button>
      </form>
    </aside>
  );
}

function StatusBar({
  file,
  activeLine,
  activeCol,
  openPanel,
}: {
  file: FileModel;
  activeLine: number;
  activeCol: number;
  openPanel: () => void;
}) {
  const languageLabel = {
    tsx: 'TypeScript React',
    css: 'CSS',
    json: 'JSON',
    html: 'HTML',
  }[file.language];
  return (
    <footer className="status-bar">
      <div>
        <span>branch main</span>
        <button onClick={openPanel}>E 0 W 1</button>
      </div>
      <div>
        <button>{languageLabel}</button>
        <span>UTF-8</span>
        <span>LF</span>
        <span>
          Ln {activeLine}, Col {activeCol}
        </span>
        <span>Spaces: 2</span>
        <span>Prettier</span>
      </div>
    </footer>
  );
}

function ContextMenu({ x, y, onAction }: { x: number; y: number; onAction: (message: string) => void }) {
  return (
    <div className="context-menu" style={{ left: x, top: y }} onClick={(event) => event.stopPropagation()}>
      {['New File', 'New Folder', 'Rename', 'Delete'].map((item) => (
        <button key={item} onClick={() => onAction(item)}>
          {item}
        </button>
      ))}
    </div>
  );
}

function CommandPalette({
  query,
  setQuery,
  commands,
  selectedIndex,
  setSelectedIndex,
  onKeyDown,
  execute,
  close,
}: {
  query: string;
  setQuery: (query: string) => void;
  commands: Command[];
  selectedIndex: number;
  setSelectedIndex: (index: number) => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  execute: (command: Command | undefined) => void;
  close: () => void;
}) {
  useEffect(() => {
    const input = document.querySelector<HTMLInputElement>('.command-input');
    input?.focus();
  }, []);

  return (
    <div className="palette-backdrop" onClick={close}>
      <div className="command-palette" onClick={(event) => event.stopPropagation()}>
        <label>
          <span>&gt;</span>
          <input
            className="command-input"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Type a command"
          />
        </label>
        <div className="command-list">
          {commands.length === 0 && <div className="command-empty">No commands found</div>}
          {commands.map((command, index) => (
            <button
              key={command.label}
              className={selectedIndex === index ? 'selected' : ''}
              onMouseEnter={() => setSelectedIndex(index)}
              onClick={() => execute(command)}
            >
              {command.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function renderHighlightedLine(line: string, language: FileModel['language'], selected: boolean) {
  const selectionStart = selected ? Math.min(2, line.length) : -1;
  const selectionEnd = selected ? Math.min(Math.max(10, selectionStart + 1), line.length) : -1;
  const parts =
    selected && line.length > 0
      ? [
          { text: line.slice(0, selectionStart), selected: false },
          { text: line.slice(selectionStart, selectionEnd), selected: true },
          { text: line.slice(selectionEnd), selected: false },
        ]
      : [{ text: line || ' ', selected: false }];

  return parts.map((part, index) => (
    <span className={part.selected ? 'selected-text' : undefined} key={`${index}-${part.text}`}>
      {highlight(part.text, language)}
    </span>
  ));
}

function highlight(text: string, language: FileModel['language']): ReactNode[] {
  if (!text) {
    return [];
  }

  const regexByLanguage: Record<FileModel['language'], RegExp> = {
    tsx: /(\/\/.*|\/\*.*?\*\/|'[^']*'|"[^"]*"|`[^`]*`|\b(?:import|from|const|let|return|export|default|interface|as|new|function|class|extends|true|false|null)\b|\b(?:React|HTMLElement|Props|FC)\b|\b[A-Za-z_][A-Za-z0-9_]*(?=\()|\b\d+\b)/g,
    css: /(\/\*.*?\*\/|#[0-9a-fA-F]{3,8}|\.[A-Za-z_-][A-Za-z0-9_-]*|[A-Za-z-]+(?=:)|\b\d+(?:rem|px|%)?\b)/g,
    json: /("[^"]+"(?=\s*:)|"[^"]*"|\b\d+(?:\.\d+)?\b|true|false|null)/g,
    html: /(<!--.*?-->|<\/?[A-Za-z][^>]*>|"[^"]*")/g,
  };

  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  for (const match of text.matchAll(regexByLanguage[language])) {
    if (match.index === undefined) {
      continue;
    }
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    nodes.push(
      <span className={`syntax ${tokenClass(match[0], language)}`} key={`${match.index}-${match[0]}`}>
        {match[0]}
      </span>,
    );
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

function tokenClass(token: string, language: FileModel['language']) {
  if (token.startsWith('//') || token.startsWith('/*') || token.startsWith('<!--')) {
    return 'comment';
  }
  if (token.startsWith("'") || token.startsWith('"') || token.startsWith('`')) {
    return language === 'json' && token.endsWith('"') && token.includes(':') ? 'property' : 'string';
  }
  if (/^#[0-9a-f]/i.test(token) || /^\d/.test(token)) {
    return 'number';
  }
  if (/^(React|HTMLElement|Props|FC)$/.test(token) || /^[A-Z]/.test(token) || token.startsWith('.')) {
    return 'type';
  }
  if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(token) && !/^(import|from|const|let|return|export|default|interface|as|new|function|class|extends|true|false|null)$/.test(token)) {
    return 'function';
  }
  if (language === 'css' && token.endsWith('-')) {
    return 'property';
  }
  return 'keyword';
}

function miniClass(line: string, language: FileModel['language']) {
  if (line.trim().startsWith('//') || line.trim().startsWith('/*')) {
    return 'mini-comment';
  }
  if (language === 'css') {
    return line.includes(':') ? 'mini-property' : 'mini-keyword';
  }
  if (line.includes('return') || line.includes('import') || line.includes('const')) {
    return 'mini-keyword';
  }
  if (line.includes("'") || line.includes('"')) {
    return 'mini-string';
  }
  return 'mini-muted';
}

function shortcutFor(item: string) {
  const shortcuts: Record<string, string> = {
    'New File': 'Ctrl+N',
    Save: 'Ctrl+S',
    'Command Palette...': 'Ctrl+Shift+P',
    'Split Right': 'Ctrl+\\',
    'Toggle Terminal': 'Ctrl+`',
  };
  return shortcuts[item] ?? '';
}

export default App;
