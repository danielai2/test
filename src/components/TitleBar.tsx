import { useState, useRef, useEffect } from 'react';
import { Code2 } from 'lucide-react';

interface MenuItem {
  label: string;
  items: { label: string; shortcut?: string; action?: () => void }[];
}

interface TitleBarProps {
  onMenuAction: (action: string) => void;
}

const MENUS: MenuItem[] = [
  {
    label: 'File',
    items: [
      { label: 'New File', shortcut: 'Ctrl+N', action: () => 'new-file' },
      { label: 'Open File...', shortcut: 'Ctrl+O' },
      { label: 'Save', shortcut: 'Ctrl+S', action: () => 'save' },
      { label: 'Save As...', shortcut: 'Ctrl+Shift+S' },
      { label: 'Close Editor', shortcut: 'Ctrl+W', action: () => 'close-editor' },
    ],
  },
  {
    label: 'Edit',
    items: [
      { label: 'Undo', shortcut: 'Ctrl+Z' },
      { label: 'Redo', shortcut: 'Ctrl+Y' },
      { label: 'Cut', shortcut: 'Ctrl+X' },
      { label: 'Copy', shortcut: 'Ctrl+C' },
      { label: 'Paste', shortcut: 'Ctrl+V' },
    ],
  },
  {
    label: 'Selection',
    items: [
      { label: 'Select All', shortcut: 'Ctrl+A' },
      { label: 'Expand Selection', shortcut: 'Shift+Alt+→' },
      { label: 'Shrink Selection', shortcut: 'Shift+Alt+←' },
    ],
  },
  {
    label: 'View',
    items: [
      { label: 'Command Palette...', shortcut: 'Ctrl+Shift+P', action: () => 'command-palette' },
      { label: 'Toggle Sidebar', shortcut: 'Ctrl+B', action: () => 'toggle-sidebar' },
      { label: 'Toggle Terminal', shortcut: 'Ctrl+`', action: () => 'toggle-terminal' },
      { label: 'Split Right', action: () => 'split-right' },
    ],
  },
  {
    label: 'Go',
    items: [
      { label: 'Go to File...', shortcut: 'Ctrl+P' },
      { label: 'Go to Line...', shortcut: 'Ctrl+G' },
      { label: 'Go to Symbol...', shortcut: 'Ctrl+Shift+O' },
    ],
  },
  {
    label: 'Run',
    items: [
      { label: 'Start Debugging', shortcut: 'F5' },
      { label: 'Run Without Debugging', shortcut: 'Ctrl+F5' },
      { label: 'Stop Debugging', shortcut: 'Shift+F5' },
    ],
  },
  {
    label: 'Terminal',
    items: [
      { label: 'New Terminal', shortcut: 'Ctrl+Shift+`' },
      { label: 'Split Terminal' },
      { label: 'Kill Terminal' },
    ],
  },
  {
    label: 'Help',
    items: [
      { label: 'Welcome' },
      { label: 'Documentation' },
      { label: 'About Daniel IDE' },
    ],
  },
];

export function TitleBar({ onMenuAction }: TitleBarProps) {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div
      ref={barRef}
      className="flex h-[30px] shrink-0 items-center bg-ide-activity border-b border-ide-border select-none"
    >
      <div className="flex items-center gap-2 px-3">
        <div className="flex gap-1.5 mr-2">
          <div className="w-3 h-3 rounded-full bg-[#FF5F57]" />
          <div className="w-3 h-3 rounded-full bg-[#FEBC2E]" />
          <div className="w-3 h-3 rounded-full bg-[#28C840]" />
        </div>
        <Code2 size={14} className="text-ide-accent" />
        <span className="text-xs text-ide-text font-medium">Daniel IDE</span>
      </div>

      <div className="flex h-full">
        {MENUS.map((menu) => (
          <div key={menu.label} className="relative">
            <button
              type="button"
              className={`h-full px-2.5 text-xs text-ide-text hover:bg-white/10 ${
                openMenu === menu.label ? 'bg-white/10' : ''
              }`}
              onClick={() => setOpenMenu(openMenu === menu.label ? null : menu.label)}
              onMouseEnter={() => openMenu && setOpenMenu(menu.label)}
            >
              {menu.label}
            </button>
            {openMenu === menu.label && (
              <div className="absolute top-full left-0 z-50 min-w-[220px] bg-[#383838] border border-[#454545] shadow-lg py-1">
                {menu.items.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    className="flex w-full items-center justify-between px-6 py-1.5 text-xs text-ide-text hover:bg-ide-selection"
                    onClick={() => {
                      if (item.action) {
                        const result = item.action();
                        if (typeof result === 'string') onMenuAction(result);
                      }
                      setOpenMenu(null);
                    }}
                  >
                    <span>{item.label}</span>
                    {item.shortcut && (
                      <span className="text-ide-muted ml-8">{item.shortcut}</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
