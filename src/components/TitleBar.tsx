import { useEffect, useRef, useState } from 'react';
import { useStore } from '../store';

interface MenuItem {
  label: string;
  shortcut?: string;
  action?: () => void;
  separator?: boolean;
}

export default function TitleBar() {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const barRef = useRef<HTMLDivElement>(null);

  const newFile = useStore((s) => s.newFile);
  const saveActive = useStore((s) => s.saveActive);
  const closeTab = useStore((s) => s.closeTab);
  const activeTab = useStore((s) => s.activeTab);
  const toggleSidebar = useStore((s) => s.toggleSidebar);
  const togglePanel = useStore((s) => s.togglePanel);
  const toggleRightPanel = useStore((s) => s.toggleRightPanel);
  const toggleSplit = useStore((s) => s.toggleSplit);
  const toggleTheme = useStore((s) => s.toggleTheme);
  const setTheme = useStore((s) => s.setTheme);
  const toggleCommandPalette = useStore((s) => s.toggleCommandPalette);
  const showToast = useStore((s) => s.showToast);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const menus: Record<string, MenuItem[]> = {
    File: [
      { label: 'New File', shortcut: 'Ctrl+N', action: newFile },
      { label: 'Open File...', shortcut: 'Ctrl+O', action: () => showToast('Open File…') },
      { separator: true, label: '' },
      { label: 'Save', shortcut: 'Ctrl+S', action: saveActive },
      { label: 'Save As...', shortcut: 'Ctrl+Shift+S', action: () => showToast('Save As…') },
      { separator: true, label: '' },
      {
        label: 'Close Editor',
        shortcut: 'Ctrl+W',
        action: () => activeTab && closeTab(activeTab),
      },
    ],
    Edit: [
      { label: 'Undo', shortcut: 'Ctrl+Z', action: () => showToast('Undo') },
      { label: 'Redo', shortcut: 'Ctrl+Y', action: () => showToast('Redo') },
      { separator: true, label: '' },
      { label: 'Cut', shortcut: 'Ctrl+X', action: () => showToast('Cut') },
      { label: 'Copy', shortcut: 'Ctrl+C', action: () => showToast('Copy') },
      { label: 'Paste', shortcut: 'Ctrl+V', action: () => showToast('Paste') },
      { separator: true, label: '' },
      { label: 'Find', shortcut: 'Ctrl+F', action: () => showToast('Find') },
    ],
    Selection: [
      { label: 'Select All', shortcut: 'Ctrl+A', action: () => showToast('Select All') },
      { label: 'Expand Selection', action: () => showToast('Expand Selection') },
      { label: 'Add Cursor Above', shortcut: 'Ctrl+Alt+Up', action: () => showToast('Add Cursor') },
      { label: 'Add Cursor Below', shortcut: 'Ctrl+Alt+Down', action: () => showToast('Add Cursor') },
    ],
    View: [
      { label: 'Command Palette...', shortcut: 'Ctrl+Shift+P', action: () => toggleCommandPalette(true) },
      { separator: true, label: '' },
      { label: 'Toggle Sidebar', shortcut: 'Ctrl+B', action: toggleSidebar },
      { label: 'Toggle Panel', shortcut: 'Ctrl+J', action: () => togglePanel() },
      { label: 'Toggle AI Chat', action: toggleRightPanel },
      { separator: true, label: '' },
      { label: 'Split Editor Right', shortcut: 'Ctrl+\\', action: toggleSplit },
    ],
    Go: [
      { label: 'Go to File...', shortcut: 'Ctrl+P', action: () => showToast('Go to File…') },
      { label: 'Go to Line...', shortcut: 'Ctrl+G', action: () => showToast('Go to Line…') },
      { label: 'Go to Symbol...', shortcut: 'Ctrl+Shift+O', action: () => showToast('Go to Symbol…') },
    ],
    Run: [
      { label: 'Start Debugging', shortcut: 'F5', action: () => showToast('Start Debugging') },
      { label: 'Run Without Debugging', shortcut: 'Ctrl+F5', action: () => showToast('Running…') },
      { label: 'Toggle Breakpoint', shortcut: 'F9', action: () => showToast('Toggle Breakpoint') },
    ],
    Terminal: [
      { label: 'New Terminal', shortcut: 'Ctrl+`', action: () => togglePanel(true) },
      { label: 'Run Task...', action: () => showToast('Run Task…') },
      { label: 'Clear Terminal', action: () => showToast('Cleared terminal') },
    ],
    Help: [
      { label: 'Welcome', action: () => showToast('Welcome to Daniel IDE') },
      { label: 'Documentation', action: () => showToast('Opening docs…') },
      { separator: true, label: '' },
      { label: 'Theme: Dark+', action: () => setTheme('dark') },
      { label: 'Theme: Light', action: () => setTheme('light') },
      { label: 'Toggle Theme', action: toggleTheme },
      { separator: true, label: '' },
      { label: 'About Daniel IDE', action: () => showToast('Daniel IDE v1.0.0') },
    ],
  };

  return (
    <div
      ref={barRef}
      className="flex h-[34px] items-center no-select text-[13px] relative z-30"
      style={{ background: 'var(--bg-titlebar)', color: 'var(--text-primary)' }}
    >
      {/* traffic lights */}
      <div className="flex items-center gap-2 px-3">
        <span className="h-3 w-3 rounded-full" style={{ background: '#ff5f56' }} />
        <span className="h-3 w-3 rounded-full" style={{ background: '#ffbd2e' }} />
        <span className="h-3 w-3 rounded-full" style={{ background: '#27c93f' }} />
      </div>

      {/* logo */}
      <div className="flex items-center gap-1.5 pr-3">
        <img src="/favicon.svg" alt="logo" className="h-4 w-4" />
        <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
          Daniel IDE
        </span>
      </div>

      {/* menu bar */}
      <div className="flex items-center">
        {Object.keys(menus).map((name) => (
          <div key={name} className="relative">
            <button
              className="px-2.5 py-0.5 rounded-sm"
              style={{
                background: openMenu === name ? 'var(--hover)' : 'transparent',
              }}
              onMouseDown={(e) => {
                e.stopPropagation();
                setOpenMenu(openMenu === name ? null : name);
              }}
              onMouseEnter={() => openMenu && setOpenMenu(name)}
            >
              {name}
            </button>
            {openMenu === name && (
              <div
                className="absolute left-0 top-full mt-0.5 min-w-[230px] py-1 shadow-2xl rounded-sm z-40"
                style={{
                  background: 'var(--dropdown-bg)',
                  border: '1px solid var(--dropdown-border)',
                }}
              >
                {menus[name].map((item, i) =>
                  item.separator ? (
                    <div
                      key={i}
                      className="my-1 h-px"
                      style={{ background: 'var(--dropdown-border)' }}
                    />
                  ) : (
                    <button
                      key={i}
                      className="flex w-full items-center justify-between px-3 py-1 text-left hover:brightness-125"
                      style={{ color: 'var(--text-primary)' }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.background = 'var(--accent)')
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.background = 'transparent')
                      }
                      onClick={() => {
                        item.action?.();
                        setOpenMenu(null);
                      }}
                    >
                      <span>{item.label}</span>
                      {item.shortcut && (
                        <span className="ml-6 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                          {item.shortcut}
                        </span>
                      )}
                    </button>
                  )
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="flex-1 text-center text-[12px]" style={{ color: 'var(--text-muted)' }}>
        my-app — Daniel IDE
      </div>
      <div className="w-[120px]" />
    </div>
  );
}
