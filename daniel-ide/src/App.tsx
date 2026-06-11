import React, { useState, useEffect, useRef, useCallback } from 'react';
import TitleBar from './components/TitleBar';
import ActivityBar, { type ActivityView } from './components/ActivityBar';
import Sidebar from './components/Sidebar';
import TabBar, { type Tab } from './components/TabBar';
import EditorPane from './components/EditorPane';
import BottomPanel from './components/BottomPanel';
import RightPanel from './components/RightPanel';
import StatusBar from './components/StatusBar';
import CommandPalette from './components/CommandPalette';
import { fileContents } from './data/fileContents';

interface Toast {
  id: number;
  msg: string;
}

let toastId = 0;

export default function App() {
  // Theme
  const [isLight, setIsLight] = useState(false);

  // Tabs
  const [tabs, setTabs] = useState<Tab[]>([
    { path: 'my-app/src/App.tsx', name: 'App.tsx' },
    { path: 'my-app/src/index.tsx', name: 'index.tsx' },
  ]);
  const [activeTab, setActiveTab] = useState<string>('my-app/src/App.tsx');

  // Activity bar / sidebar
  const [activityView, setActivityView] = useState<ActivityView>('explorer');
  const [sidebarWidth, setSidebarWidth] = useState(240);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Bottom panel
  const [panelOpen, setPanelOpen] = useState(true);
  const [panelHeight, setPanelHeight] = useState(200);

  // Right panel
  const [rightPanelOpen, setRightPanelOpen] = useState(true);
  const [rightPanelWidth, setRightPanelWidth] = useState(300);

  // Split editor
  const [splitTab, setSplitTab] = useState<string | null>(null);

  // Editor state
  const [activeLine, setActiveLine] = useState(1);

  // Command palette
  const [cmdPaletteOpen, setCmdPaletteOpen] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Drag refs
  const sidebarDragRef = useRef(false);
  const sidebarDragStart = useRef(0);
  const sidebarWidthStart = useRef(0);

  const panelDragRef = useRef(false);
  const panelDragStart = useRef(0);
  const panelHeightStart = useRef(0);

  const rightDragRef = useRef(false);
  const rightDragStart = useRef(0);
  const rightWidthStart = useRef(0);

  // ------- Keyboard shortcut -------
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'P') {
        e.preventDefault();
        setCmdPaletteOpen(true);
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
        e.preventDefault();
        setSidebarOpen(o => !o);
      }
      if ((e.ctrlKey || e.metaKey) && e.key === '`') {
        e.preventDefault();
        setPanelOpen(o => !o);
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        handleNewFile();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        showToast('File saved');
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // ------- Toast -------
  function showToast(msg: string) {
    const id = ++toastId;
    setToasts(t => [...t, { id, msg }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 2500);
  }

  // ------- Tab helpers -------
  function openFile(path: string) {
    const existing = tabs.find(t => t.path === path);
    if (existing) {
      setActiveTab(path);
      return;
    }
    const name = path.split('/').pop() || path;
    setTabs(t => [...t, { path, name }]);
    setActiveTab(path);
  }

  function closeTab(path: string) {
    const idx = tabs.findIndex(t => t.path === path);
    const newTabs = tabs.filter(t => t.path !== path);
    setTabs(newTabs);
    if (activeTab === path) {
      if (newTabs.length > 0) {
        setActiveTab(newTabs[Math.max(0, idx - 1)].path);
      } else {
        setActiveTab('');
      }
    }
    if (splitTab === path) setSplitTab(null);
  }

  function handleNewFile() {
    const path = `untitled-${Date.now()}.tsx`;
    setTabs(t => [...t, { path, name: 'untitled.tsx', modified: true }]);
    setActiveTab(path);
    showToast('New untitled file created');
  }

  // ------- Sidebar resize -------
  const startSidebarDrag = useCallback((e: React.MouseEvent) => {
    sidebarDragRef.current = true;
    sidebarDragStart.current = e.clientX;
    sidebarWidthStart.current = sidebarWidth;
    e.preventDefault();
  }, [sidebarWidth]);

  // ------- Panel resize -------
  const startPanelDrag = useCallback((e: React.MouseEvent) => {
    panelDragRef.current = true;
    panelDragStart.current = e.clientY;
    panelHeightStart.current = panelHeight;
    e.preventDefault();
  }, [panelHeight]);

  // ------- Right panel resize -------
  const startRightDrag = useCallback((e: React.MouseEvent) => {
    rightDragRef.current = true;
    rightDragStart.current = e.clientX;
    rightWidthStart.current = rightPanelWidth;
    e.preventDefault();
  }, [rightPanelWidth]);

  useEffect(() => {
    function onMove(e: MouseEvent) {
      if (sidebarDragRef.current) {
        const delta = e.clientX - sidebarDragStart.current;
        setSidebarWidth(Math.max(120, Math.min(500, sidebarWidthStart.current + delta)));
      }
      if (panelDragRef.current) {
        const delta = panelDragStart.current - e.clientY;
        setPanelHeight(Math.max(80, Math.min(600, panelHeightStart.current + delta)));
      }
      if (rightDragRef.current) {
        const delta = rightDragStart.current - e.clientX;
        setRightPanelWidth(Math.max(200, Math.min(600, rightWidthStart.current + delta)));
      }
    }
    function onUp() {
      sidebarDragRef.current = false;
      panelDragRef.current = false;
      rightDragRef.current = false;
    }
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  // ------- Active file content -------
  const activeFile = fileContents[activeTab] || { content: '// No content', language: 'tsx' };
  const splitFile = splitTab ? (fileContents[splitTab] || { content: '// No content', language: 'tsx' }) : null;

  const bg = isLight ? '#FFFFFF' : '#1E1E1E';
  const borderColor = isLight ? '#E0E0E0' : '#3C3C3C';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
        background: bg,
        userSelect: 'none',
      }}
    >
      {/* Title Bar */}
      <TitleBar
        onNewFile={handleNewFile}
        onSave={() => showToast('File saved ✓')}
        onToggleTerminal={() => setPanelOpen(o => !o)}
        onToggleSidebar={() => setSidebarOpen(o => !o)}
        onToggleRightPanel={() => setRightPanelOpen(o => !o)}
        onSplitEditor={() => {
          const second = tabs.find(t => t.path !== activeTab);
          setSplitTab(second ? second.path : activeTab);
        }}
        onOpenCommandPalette={() => setCmdPaletteOpen(true)}
        onToggleTheme={() => setIsLight(l => !l)}
      />

      {/* Main area */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Activity Bar */}
        <ActivityBar activeView={activityView} onViewChange={v => {
          if (v === activityView) {
            setSidebarOpen(o => !o);
          } else {
            setActivityView(v);
            setSidebarOpen(true);
          }
        }} />

        {/* Sidebar */}
        {sidebarOpen && activityView && (
          <>
            <div style={{ width: sidebarWidth, flexShrink: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <Sidebar view={activityView} onOpenFile={openFile} />
            </div>
            {/* Sidebar resize handle */}
            <div
              onMouseDown={startSidebarDrag}
              style={{
                width: 4,
                background: 'transparent',
                cursor: 'col-resize',
                flexShrink: 0,
                borderLeft: `1px solid ${borderColor}`,
              }}
              onMouseEnter={e => (e.currentTarget.style.background = '#007ACC')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            />
          </>
        )}

        {/* Editor + Panel column */}
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
          {/* Tab bar */}
          <TabBar
            tabs={tabs}
            activeTab={activeTab}
            onTabClick={setActiveTab}
            onTabClose={closeTab}
          />

          {/* Editor area */}
          <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
            {tabs.length === 0 ? (
              <WelcomeScreen isLight={isLight} onOpen={openFile} />
            ) : (
              <>
                <EditorPane
                  content={activeFile.content}
                  language={activeFile.language}
                  activeLine={activeLine}
                  onLineClick={line => setActiveLine(line)}
                  isLight={isLight}
                />
                {splitFile && (
                  <>
                    <div style={{ width: 1, background: borderColor, flexShrink: 0 }} />
                    <EditorPane
                      content={splitFile.content}
                      language={splitFile.language}
                      activeLine={1}
                      onLineClick={() => {}}
                      isLight={isLight}
                    />
                  </>
                )}
              </>
            )}
          </div>

          {/* Bottom panel resize handle + panel */}
          {panelOpen && (
            <>
              <div
                onMouseDown={startPanelDrag}
                style={{
                  height: 4,
                  background: 'transparent',
                  cursor: 'row-resize',
                  flexShrink: 0,
                  borderTop: `1px solid ${borderColor}`,
                }}
                onMouseEnter={e => (e.currentTarget.style.background = '#007ACC')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              />
              <div style={{ height: panelHeight, flexShrink: 0, overflow: 'hidden' }}>
                <BottomPanel onClose={() => setPanelOpen(false)} isLight={isLight} />
              </div>
            </>
          )}
        </div>

        {/* Right panel resize + panel */}
        {rightPanelOpen && (
          <>
            <div
              onMouseDown={startRightDrag}
              style={{
                width: 4,
                background: 'transparent',
                cursor: 'col-resize',
                flexShrink: 0,
                borderLeft: `1px solid ${borderColor}`,
              }}
              onMouseEnter={e => (e.currentTarget.style.background = '#007ACC')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            />
            <div style={{ width: rightPanelWidth, flexShrink: 0, overflow: 'hidden' }}>
              <RightPanel onClose={() => setRightPanelOpen(false)} isLight={isLight} />
            </div>
          </>
        )}
      </div>

      {/* Status Bar */}
      <StatusBar
        language={activeFile.language}
        activeLine={activeLine}
        activeCol={1}
        errors={0}
        warnings={1}
        isLight={isLight}
      />

      {/* Command Palette */}
      {cmdPaletteOpen && (
        <CommandPalette
          onClose={() => setCmdPaletteOpen(false)}
          onNewFile={handleNewFile}
          onToggleTerminal={() => setPanelOpen(o => !o)}
          onToggleSidebar={() => setSidebarOpen(o => !o)}
          onToggleTheme={() => setIsLight(l => !l)}
          onSplitEditor={() => {
            const second = tabs.find(t => t.path !== activeTab);
            setSplitTab(second ? second.path : activeTab);
          }}
        />
      )}

      {/* Toasts */}
      <div style={{
        position: 'fixed',
        bottom: 30,
        right: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        zIndex: 99999,
        pointerEvents: 'none',
      }}>
        {toasts.map(t => (
          <div key={t.id} style={{
            background: '#0E639C',
            color: '#fff',
            padding: '6px 14px',
            fontSize: 13,
            boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
            borderRadius: 2,
            animation: 'none',
          }}>
            {t.msg}
          </div>
        ))}
      </div>
    </div>
  );
}

function WelcomeScreen({ isLight, onOpen }: { isLight: boolean; onOpen: (path: string) => void }) {
  const bg = isLight ? '#FFFFFF' : '#1E1E1E';
  const textColor = isLight ? '#333333' : '#D4D4D4';
  const mutedColor = isLight ? '#888888' : '#858585';

  return (
    <div style={{
      flex: 1,
      background: bg,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      color: textColor,
      gap: 20,
    }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#007ACC" strokeWidth="1.5">
          <polyline points="16 18 22 12 16 6"/>
          <polyline points="8 6 2 12 8 18"/>
        </svg>
        <div style={{ fontSize: 28, fontWeight: 300, letterSpacing: 2 }}>Daniel IDE</div>
        <div style={{ fontSize: 12, color: mutedColor }}>version 1.0.0</div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, maxWidth: 420, width: '100%' }}>
        {[
          { label: 'New File', path: '', action: () => {} },
          { label: 'Open App.tsx', path: 'my-app/src/App.tsx', action: () => onOpen('my-app/src/App.tsx') },
          { label: 'Open styles.css', path: 'my-app/src/styles.css', action: () => onOpen('my-app/src/styles.css') },
          { label: 'Open package.json', path: 'my-app/package.json', action: () => onOpen('my-app/package.json') },
        ].map(item => (
          <button
            key={item.label}
            onClick={item.action}
            style={{
              padding: '8px 16px',
              background: 'transparent',
              border: `1px solid ${isLight ? '#E0E0E0' : '#3C3C3C'}`,
              color: '#007ACC',
              fontSize: 13,
              cursor: 'pointer',
              textAlign: 'left',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = isLight ? '#F0F0F0' : 'rgba(255,255,255,0.05)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div style={{ fontSize: 11, color: mutedColor }}>Press Ctrl+Shift+P to open the command palette</div>
    </div>
  );
}
