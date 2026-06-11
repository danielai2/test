import { useEffect, useRef } from 'react';
import TitleBar from './components/TitleBar';
import ActivityBar from './components/ActivityBar';
import Sidebar from './components/Sidebar';
import TabBar from './components/TabBar';
import EditorPane from './components/EditorPane';
import BottomPanel from './components/BottomPanel';
import RightPanel from './components/RightPanel';
import StatusBar from './components/StatusBar';
import CommandPalette from './components/CommandPalette';
import { useStore } from './store';

function ResizeHandle({
  orientation,
  onStart,
  onDrag,
}: {
  orientation: 'vertical' | 'horizontal';
  onStart: () => void;
  onDrag: (delta: { dx: number; dy: number }) => void;
}) {
  const start = (e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    onStart();
    document.body.style.userSelect = 'none';
    document.body.style.cursor = orientation === 'vertical' ? 'col-resize' : 'row-resize';

    const move = (ev: MouseEvent) => {
      onDrag({ dx: ev.clientX - startX, dy: ev.clientY - startY });
    };
    const up = () => {
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
  };

  return (
    <div
      onMouseDown={start}
      className="shrink-0 z-20"
      style={{
        cursor: orientation === 'vertical' ? 'col-resize' : 'row-resize',
        width: orientation === 'vertical' ? 5 : '100%',
        height: orientation === 'vertical' ? '100%' : 5,
        marginLeft: orientation === 'vertical' ? -2.5 : 0,
        marginTop: orientation === 'horizontal' ? -2.5 : 0,
        background: 'transparent',
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = '#007acc')}
      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
    />
  );
}

function Toast() {
  const toast = useStore((s) => s.toast);
  const clearToast = useStore((s) => s.clearToast);

  useEffect(() => {
    if (toast) {
      const t = setTimeout(clearToast, 2200);
      return () => clearTimeout(t);
    }
  }, [toast, clearToast]);

  if (!toast) return null;
  return (
    <div
      className="fixed bottom-8 right-5 z-50 px-4 py-2 rounded-md shadow-2xl text-[13px] animate-in"
      style={{
        background: 'var(--dropdown-bg)',
        border: '1px solid var(--dropdown-border)',
        color: 'var(--text-primary)',
      }}
    >
      {toast}
    </div>
  );
}

export default function App() {
  const sidebarOpen = useStore((s) => s.sidebarOpen);
  const sidebarWidth = useStore((s) => s.sidebarWidth);
  const setSidebarWidth = useStore((s) => s.setSidebarWidth);
  const panelOpen = useStore((s) => s.panelOpen);
  const panelHeight = useStore((s) => s.panelHeight);
  const setPanelHeight = useStore((s) => s.setPanelHeight);
  const rightPanelOpen = useStore((s) => s.rightPanelOpen);
  const activeTab = useStore((s) => s.activeTab);
  const splitView = useStore((s) => s.splitView);

  const toggleCommandPalette = useStore((s) => s.toggleCommandPalette);
  const toggleSidebar = useStore((s) => s.toggleSidebar);
  const togglePanel = useStore((s) => s.togglePanel);
  const toggleSplit = useStore((s) => s.toggleSplit);
  const saveActive = useStore((s) => s.saveActive);
  const newFile = useStore((s) => s.newFile);

  const sidebarStart = useRef(sidebarWidth);
  const panelStart = useRef(panelHeight);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.shiftKey && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        toggleCommandPalette();
      } else if (mod && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        toggleSidebar();
      } else if (mod && e.key.toLowerCase() === 'j') {
        e.preventDefault();
        togglePanel();
      } else if (mod && e.key === '`') {
        e.preventDefault();
        togglePanel(true);
      } else if (mod && e.key === '\\') {
        e.preventDefault();
        toggleSplit();
      } else if (mod && e.key.toLowerCase() === 's') {
        e.preventDefault();
        saveActive();
      } else if (mod && !e.shiftKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        newFile();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggleCommandPalette, toggleSidebar, togglePanel, toggleSplit, saveActive, newFile]);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden">
      <TitleBar />

      <div className="flex flex-1 overflow-hidden">
        <ActivityBar />

        {sidebarOpen && (
          <>
            <div style={{ width: sidebarWidth }} className="shrink-0 h-full overflow-hidden">
              <Sidebar />
            </div>
            <ResizeHandle
              orientation="vertical"
              onStart={() => (sidebarStart.current = sidebarWidth)}
              onDrag={({ dx }) => setSidebarWidth(sidebarStart.current + dx)}
            />
          </>
        )}

        <div className="flex flex-col flex-1 overflow-hidden min-w-0">
          <TabBar />

          <div className="flex flex-1 overflow-hidden min-h-0">
            {activeTab ? (
              <>
                <EditorPane fileId={activeTab} />
                {splitView && (
                  <div
                    className="flex flex-1 min-w-0"
                    style={{ borderLeft: '1px solid var(--border)' }}
                  >
                    <EditorPane fileId={activeTab} />
                  </div>
                )}
              </>
            ) : (
              <div
                className="flex-1 flex items-center justify-center"
                style={{ background: 'var(--bg-editor)', color: 'var(--text-muted)' }}
              >
                <div className="text-center">
                  <p className="text-[42px] font-light opacity-30">Daniel IDE</p>
                  <p className="mt-2">Open a file from the Explorer to start editing</p>
                </div>
              </div>
            )}
          </div>

          {panelOpen && (
            <>
              <ResizeHandle
                orientation="horizontal"
                onStart={() => (panelStart.current = panelHeight)}
                onDrag={({ dy }) => setPanelHeight(panelStart.current - dy)}
              />
              <div style={{ height: panelHeight }} className="shrink-0 overflow-hidden">
                <BottomPanel />
              </div>
            </>
          )}
        </div>

        {rightPanelOpen && (
          <div
            style={{ width: 320 }}
            className="shrink-0 h-full overflow-hidden hidden md:block"
          >
            <RightPanel />
          </div>
        )}
      </div>

      <StatusBar />
      <CommandPalette />
      <Toast />
    </div>
  );
}
