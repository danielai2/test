import { useState, useRef, useEffect } from 'react';

interface MenuItem {
  label: string;
  shortcut?: string;
  action?: () => void;
  separator?: boolean;
}

interface MenuDef {
  name: string;
  items: MenuItem[];
}

interface Props {
  onNewFile: () => void;
  onSave: () => void;
  onToggleTerminal: () => void;
  onToggleSidebar: () => void;
  onToggleRightPanel: () => void;
  onSplitEditor: () => void;
  onOpenCommandPalette: () => void;
  onToggleTheme: () => void;
}

export default function TitleBar({
  onNewFile, onSave, onToggleTerminal, onToggleSidebar,
  onToggleRightPanel, onSplitEditor, onOpenCommandPalette, onToggleTheme,
}: Props) {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const barRef = useRef<HTMLDivElement>(null);

  const menus: MenuDef[] = [
    {
      name: 'File',
      items: [
        { label: 'New File', shortcut: 'Ctrl+N', action: onNewFile },
        { label: 'Open File...', shortcut: 'Ctrl+O' },
        { label: 'Open Folder...' },
        { separator: true, label: '' },
        { label: 'Save', shortcut: 'Ctrl+S', action: onSave },
        { label: 'Save As...', shortcut: 'Ctrl+Shift+S' },
        { separator: true, label: '' },
        { label: 'Close Editor', shortcut: 'Ctrl+W' },
      ],
    },
    {
      name: 'Edit',
      items: [
        { label: 'Undo', shortcut: 'Ctrl+Z' },
        { label: 'Redo', shortcut: 'Ctrl+Y' },
        { separator: true, label: '' },
        { label: 'Cut', shortcut: 'Ctrl+X' },
        { label: 'Copy', shortcut: 'Ctrl+C' },
        { label: 'Paste', shortcut: 'Ctrl+V' },
        { separator: true, label: '' },
        { label: 'Find', shortcut: 'Ctrl+F' },
        { label: 'Replace', shortcut: 'Ctrl+H' },
      ],
    },
    {
      name: 'Selection',
      items: [
        { label: 'Select All', shortcut: 'Ctrl+A' },
        { label: 'Expand Selection', shortcut: 'Shift+Alt+→' },
        { label: 'Shrink Selection', shortcut: 'Shift+Alt+←' },
        { separator: true, label: '' },
        { label: 'Add Cursor Above', shortcut: 'Ctrl+Alt+↑' },
        { label: 'Add Cursor Below', shortcut: 'Ctrl+Alt+↓' },
      ],
    },
    {
      name: 'View',
      items: [
        { label: 'Command Palette...', shortcut: 'Ctrl+Shift+P', action: onOpenCommandPalette },
        { separator: true, label: '' },
        { label: 'Toggle Sidebar', shortcut: 'Ctrl+B', action: onToggleSidebar },
        { label: 'Toggle Terminal', shortcut: 'Ctrl+`', action: onToggleTerminal },
        { label: 'Toggle Right Panel', action: onToggleRightPanel },
        { separator: true, label: '' },
        { label: 'Split Editor Right', action: onSplitEditor },
        { separator: true, label: '' },
        { label: 'Toggle Theme', action: onToggleTheme },
      ],
    },
    {
      name: 'Go',
      items: [
        { label: 'Go to File...', shortcut: 'Ctrl+P' },
        { label: 'Go to Symbol...', shortcut: 'Ctrl+Shift+O' },
        { label: 'Go to Line...', shortcut: 'Ctrl+G' },
        { separator: true, label: '' },
        { label: 'Go Back', shortcut: 'Alt+←' },
        { label: 'Go Forward', shortcut: 'Alt+→' },
      ],
    },
    {
      name: 'Run',
      items: [
        { label: 'Start Debugging', shortcut: 'F5' },
        { label: 'Run Without Debugging', shortcut: 'Ctrl+F5' },
        { label: 'Stop Debugging', shortcut: 'Shift+F5' },
        { separator: true, label: '' },
        { label: 'Add Configuration...' },
      ],
    },
    {
      name: 'Terminal',
      items: [
        { label: 'New Terminal', shortcut: 'Ctrl+Shift+`', action: onToggleTerminal },
        { label: 'Split Terminal' },
        { separator: true, label: '' },
        { label: 'Run Task...' },
        { label: 'Run Build Task...', shortcut: 'Ctrl+Shift+B' },
      ],
    },
    {
      name: 'Help',
      items: [
        { label: 'Welcome' },
        { label: 'Documentation' },
        { label: 'Release Notes' },
        { separator: true, label: '' },
        { label: 'About Daniel IDE' },
      ],
    },
  ];

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div
      ref={barRef}
      style={{
        height: 30,
        background: '#3C3C3C',
        display: 'flex',
        alignItems: 'center',
        borderBottom: '1px solid #252526',
        userSelect: 'none',
        flexShrink: 0,
        position: 'relative',
        zIndex: 1000,
      }}
    >
      {/* Window controls (macOS style) */}
      <div style={{ display: 'flex', gap: 6, padding: '0 12px' }}>
        <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#FF5F57' }} />
        <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#FEBC2E' }} />
        <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#28C840' }} />
      </div>

      {/* App name */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '0 8px', color: '#D4D4D4', fontSize: 12 }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#007ACC" strokeWidth="2">
          <polyline points="16 18 22 12 16 6"/>
          <polyline points="8 6 2 12 8 18"/>
        </svg>
        <span style={{ fontWeight: 600 }}>Daniel IDE</span>
      </div>

      {/* Menu bar */}
      <div style={{ display: 'flex', alignItems: 'center', marginLeft: 4 }}>
        {menus.map(menu => (
          <div key={menu.name} style={{ position: 'relative' }}>
            <button
              onMouseDown={() => setOpenMenu(openMenu === menu.name ? null : menu.name)}
              onMouseEnter={() => openMenu && setOpenMenu(menu.name)}
              style={{
                padding: '0 8px',
                height: 30,
                background: openMenu === menu.name ? '#094771' : 'transparent',
                color: '#D4D4D4',
                fontSize: 12,
                display: 'flex',
                alignItems: 'center',
              }}
            >
              {menu.name}
            </button>
            {openMenu === menu.name && (
              <div style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                background: '#252526',
                border: '1px solid #3C3C3C',
                minWidth: 220,
                boxShadow: '0 4px 16px rgba(0,0,0,0.5)',
                zIndex: 9999,
              }}>
                {menu.items.map((item, idx) =>
                  item.separator ? (
                    <div key={idx} style={{ height: 1, background: '#3C3C3C', margin: '4px 0' }} />
                  ) : (
                    <div
                      key={idx}
                      onMouseDown={() => {
                        setOpenMenu(null);
                        item.action?.();
                      }}
                      style={{
                        padding: '4px 20px 4px 16px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 24,
                        cursor: 'pointer',
                        color: '#D4D4D4',
                        fontSize: 13,
                      }}
                      onMouseEnter={e => (e.currentTarget.style.background = '#094771')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                    >
                      <span>{item.label}</span>
                      {item.shortcut && (
                        <span style={{ color: '#858585', fontSize: 11, whiteSpace: 'nowrap' }}>{item.shortcut}</span>
                      )}
                    </div>
                  )
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
