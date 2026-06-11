import { useState, useCallback, useEffect, useMemo } from 'react';
import { TitleBar } from './components/TitleBar';
import { ActivityBar } from './components/ActivityBar';
import { Sidebar } from './components/Sidebar';
import { TabBar } from './components/TabBar';
import { EditorPane } from './components/EditorPane';
import { BottomPanel } from './components/BottomPanel';
import { RightPanel } from './components/RightPanel';
import { StatusBar } from './components/StatusBar';
import { CommandPalette } from './components/CommandPalette';
import { ContextMenu } from './components/ContextMenu';
import { Toast } from './components/Toast';
import { useResize } from './hooks/useResize';
import { FILE_CONTENTS, FILE_TREE, getLanguageFromPath } from './data/files';
import type {
  SidebarView,
  BottomPanelTab,
  Theme,
  OpenTab,
  ContextMenuState,
  FileNode,
  Command,
} from './types';

const DEFAULT_TAB = 'my-app/src/index.tsx';

export default function App() {
  const [fileTree] = useState(FILE_TREE);
  const [fileContents, setFileContents] = useState<Record<string, string>>({ ...FILE_CONTENTS });
  const [tabs, setTabs] = useState<OpenTab[]>([{ path: DEFAULT_TAB, modified: false }]);
  const [activeTab, setActiveTab] = useState<string>(DEFAULT_TAB);
  const [activeLine, setActiveLine] = useState(0);
  const [activeCol, setActiveCol] = useState(0);

  const [sidebarView, setSidebarView] = useState<SidebarView>('explorer');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarWidth, setSidebarWidth] = useState(240);

  const [bottomPanelOpen, setBottomPanelOpen] = useState(true);
  const [bottomPanelHeight, setBottomPanelHeight] = useState(200);
  const [bottomPanelTab, setBottomPanelTab] = useState<BottomPanelTab>('terminal');

  const [rightPanelOpen, setRightPanelOpen] = useState(true);
  const [rightPanelWidth, setRightPanelWidth] = useState(300);

  const [splitEditor, setSplitEditor] = useState(false);
  const [splitTab, setSplitTab] = useState<string | null>(null);

  const [theme, setTheme] = useState<Theme>('dark');
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  }, []);

  const openFile = useCallback((path: string) => {
    setTabs((prev) => {
      if (prev.some((t) => t.path === path)) return prev;
      return [...prev, { path, modified: false }];
    });
    setActiveTab(path);
    setActiveLine(0);
    setActiveCol(0);
  }, []);

  const closeTab = useCallback((path: string) => {
    setTabs((prev) => {
      const next = prev.filter((t) => t.path !== path);
      if (activeTab === path && next.length > 0) {
        const idx = prev.findIndex((t) => t.path === path);
        const newActive = next[Math.max(0, idx - 1)];
        setActiveTab(newActive.path);
      }
      return next.length > 0 ? next : prev;
    });
    if (splitTab === path) setSplitTab(null);
  }, [activeTab, splitTab]);

  const handleViewChange = useCallback((view: SidebarView) => {
    if (sidebarOpen && sidebarView === view) {
      setSidebarOpen(false);
    } else {
      setSidebarView(view);
      setSidebarOpen(true);
    }
  }, [sidebarOpen, sidebarView]);

  const sidebarResize = useResize({
    direction: 'horizontal',
    onResize: (delta) => setSidebarWidth((w) => Math.max(160, Math.min(480, w + delta))),
  });

  const bottomResize = useResize({
    direction: 'vertical',
    onResize: (delta) => setBottomPanelHeight((h) => Math.max(100, Math.min(500, h - delta))),
  });

  const rightResize = useResize({
    direction: 'horizontal',
    onResize: (delta) => setRightPanelWidth((w) => Math.max(200, Math.min(500, w - delta))),
  });

  const commands: Command[] = useMemo(() => [
    {
      id: 'new-file',
      label: 'File: New File',
      action: () => {
        const path = `my-app/untitled-${Date.now()}.tsx`;
        setFileContents((c) => ({ ...c, [path]: '' }));
        openFile(path);
      },
    },
    {
      id: 'toggle-terminal',
      label: 'View: Toggle Terminal',
      action: () => setBottomPanelOpen((o) => !o),
    },
    {
      id: 'toggle-sidebar',
      label: 'View: Toggle Sidebar',
      action: () => setSidebarOpen((o) => !o),
    },
    {
      id: 'theme-dark',
      label: 'Theme: Dark+',
      action: () => setTheme('dark'),
    },
    {
      id: 'theme-light',
      label: 'Theme: Light',
      action: () => setTheme('light'),
    },
    {
      id: 'format',
      label: 'Format Document',
      action: () => showToast('Document formatted'),
    },
    {
      id: 'goto-line',
      label: 'Go to Line...',
      action: () => showToast('Go to line — not implemented in mock'),
    },
    {
      id: 'toggle-right',
      label: 'View: Toggle AI Panel',
      action: () => setRightPanelOpen((o) => !o),
    },
    {
      id: 'split-right',
      label: 'View: Split Editor Right',
      action: () => {
        setSplitEditor(true);
        setSplitTab(activeTab);
      },
    },
  ], [activeTab, openFile, showToast]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setCommandPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const handleMenuAction = (action: string) => {
    switch (action) {
      case 'new-file':
        commands.find((c) => c.id === 'new-file')?.action();
        break;
      case 'save':
        setTabs((prev) => prev.map((t) => (t.path === activeTab ? { ...t, modified: false } : t)));
        showToast('Saved');
        break;
      case 'close-editor':
        closeTab(activeTab);
        break;
      case 'command-palette':
        setCommandPaletteOpen(true);
        break;
      case 'toggle-sidebar':
        setSidebarOpen((o) => !o);
        break;
      case 'toggle-terminal':
        setBottomPanelOpen((o) => !o);
        break;
      case 'split-right':
        setSplitEditor(true);
        setSplitTab(activeTab);
        break;
    }
  };

  const handleContextMenu = (e: React.MouseEvent, node: FileNode) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, path: node.path, type: node.type });
  };

  const handleContextAction = (action: string, path: string) => {
    if (action === 'new-file') {
      const newPath = `${path}/new-file.tsx`;
      setFileContents((c) => ({ ...c, [newPath]: '' }));
      openFile(newPath);
    } else if (action === 'delete') {
      showToast(`Deleted ${path.split('/').pop()}`);
    } else {
      showToast(`${action} — ${path.split('/').pop()}`);
    }
  };

  const currentContent = fileContents[activeTab] ?? '';
  const splitContent = splitTab ? (fileContents[splitTab] ?? '') : '';
  const language = getLanguageFromPath(activeTab);

  const rootBg = theme === 'dark' ? 'bg-ide-editor' : 'bg-[#f3f3f3]';

  return (
    <div className={`flex h-full flex-col ${rootBg} text-ide-text font-ui`}>
      <TitleBar onMenuAction={handleMenuAction} />

      <div className="flex flex-1 min-h-0">
        <ActivityBar
          activeView={sidebarView}
          sidebarOpen={sidebarOpen}
          onViewChange={handleViewChange}
        />

        {sidebarOpen && (
          <>
            <div style={{ width: sidebarWidth }} className="shrink-0 h-full">
              <Sidebar
                view={sidebarView}
                fileTree={fileTree}
                onFileClick={openFile}
                onContextMenu={handleContextMenu}
              />
            </div>
            <div
              className="w-1 shrink-0 cursor-col-resize bg-transparent hover:bg-ide-accent/50 active:bg-ide-accent"
              {...sidebarResize}
            />
          </>
        )}

        <div className="flex flex-1 min-w-0 flex-col">
          <TabBar
            tabs={tabs}
            activeTab={activeTab}
            onTabClick={setActiveTab}
            onTabClose={closeTab}
          />

          <div className="flex flex-1 min-h-0">
            <div className={`flex flex-1 min-w-0 flex-col ${splitEditor ? 'w-1/2' : ''}`}>
              {activeTab && (
                <EditorPane
                  content={currentContent}
                  path={activeTab}
                  activeLine={activeLine}
                  activeCol={activeCol}
                  theme={theme}
                  onLineClick={(line, col) => {
                    setActiveLine(line);
                    if (col !== undefined) setActiveCol(col);
                  }}
                />
              )}
            </div>

            {splitEditor && splitTab && (
              <>
                <div className="w-1 shrink-0 bg-ide-border" />
                <div className="flex flex-1 min-w-0 flex-col w-1/2">
                  <TabBar
                    tabs={tabs.filter((t) => t.path === splitTab)}
                    activeTab={splitTab}
                    onTabClick={setSplitTab}
                    onTabClose={() => {
                      setSplitEditor(false);
                      setSplitTab(null);
                    }}
                  />
                  <EditorPane
                    content={splitContent}
                    path={splitTab}
                    activeLine={0}
                    activeCol={0}
                    theme={theme}
                    onLineClick={() => {}}
                  />
                </div>
              </>
            )}
          </div>

          {bottomPanelOpen && (
            <>
              <div
                className="h-1 shrink-0 cursor-row-resize bg-transparent hover:bg-ide-accent/50 active:bg-ide-accent"
                {...bottomResize}
              />
              <BottomPanel
                activeTab={bottomPanelTab}
                height={bottomPanelHeight}
                onTabChange={setBottomPanelTab}
                onClose={() => setBottomPanelOpen(false)}
              />
            </>
          )}
        </div>

        {rightPanelOpen && (
          <>
            <div
              className="w-1 shrink-0 cursor-col-resize bg-transparent hover:bg-ide-accent/50 active:bg-ide-accent"
              {...rightResize}
            />
            <div style={{ width: rightPanelWidth }} className="shrink-0 h-full">
              <RightPanel onClose={() => setRightPanelOpen(false)} />
            </div>
          </>
        )}
      </div>

      <StatusBar
        branch="main"
        errors={2}
        warnings={1}
        language={language}
        line={activeLine}
        col={activeCol}
        theme={theme}
      />

      {commandPaletteOpen && (
        <CommandPalette
          commands={commands}
          onClose={() => setCommandPaletteOpen(false)}
        />
      )}

      {contextMenu && (
        <ContextMenu
          menu={contextMenu}
          onClose={() => setContextMenu(null)}
          onAction={handleContextAction}
        />
      )}

      {toast && <Toast message={toast} />}
    </div>
  );
}
