import { useRef, useState } from 'react';
import { Code2, Moon, Sun } from 'lucide-react';
import type { MenuSpec, Theme } from '../types';
import { Dropdown, DropdownItem, DropdownSeparator } from './Dropdown';

export const MENUS: MenuSpec[] = [
  {
    label: 'File',
    items: [
      { label: 'New File', shortcut: 'Ctrl+N', command: 'file.newFile' },
      { label: 'Open File…', shortcut: 'Ctrl+O', command: 'file.openFile' },
      'separator',
      { label: 'Save', shortcut: 'Ctrl+S', command: 'file.save' },
      { label: 'Save As…', shortcut: 'Ctrl+Shift+S', command: 'file.saveAs' },
      'separator',
      { label: 'Close Editor', shortcut: 'Ctrl+W', command: 'file.closeEditor' },
    ],
  },
  {
    label: 'Edit',
    items: [
      { label: 'Undo', shortcut: 'Ctrl+Z', command: 'edit.undo' },
      { label: 'Redo', shortcut: 'Ctrl+Y', command: 'edit.redo' },
      'separator',
      { label: 'Cut', shortcut: 'Ctrl+X', command: 'edit.cut' },
      { label: 'Copy', shortcut: 'Ctrl+C', command: 'edit.copy' },
      { label: 'Paste', shortcut: 'Ctrl+V', command: 'edit.paste' },
      'separator',
      { label: 'Find', shortcut: 'Ctrl+F', command: 'edit.find' },
    ],
  },
  {
    label: 'Selection',
    items: [
      { label: 'Select All', shortcut: 'Ctrl+A', command: 'selection.selectAll' },
      { label: 'Expand Selection', shortcut: 'Shift+Alt+→', command: 'selection.expand' },
      { label: 'Shrink Selection', shortcut: 'Shift+Alt+←', command: 'selection.shrink' },
      'separator',
      { label: 'Copy Line Up', shortcut: 'Shift+Alt+↑', command: 'selection.copyLineUp' },
      { label: 'Copy Line Down', shortcut: 'Shift+Alt+↓', command: 'selection.copyLineDown' },
    ],
  },
  {
    label: 'View',
    items: [
      { label: 'Command Palette…', shortcut: 'Ctrl+Shift+P', command: 'view.commandPalette' },
      'separator',
      { label: 'Split Editor Right', shortcut: 'Ctrl+\\', command: 'view.splitRight' },
      { label: 'Close Split Editor', command: 'view.closeSplit' },
      'separator',
      { label: 'Toggle Sidebar', shortcut: 'Ctrl+B', command: 'view.toggleSidebar' },
      { label: 'Toggle Terminal', shortcut: 'Ctrl+`', command: 'view.toggleTerminal' },
      { label: 'Toggle AI Chat', shortcut: 'Ctrl+L', command: 'view.toggleChat' },
      'separator',
      { label: 'Toggle Theme', command: 'view.toggleTheme' },
    ],
  },
  {
    label: 'Go',
    items: [
      { label: 'Go to File…', shortcut: 'Ctrl+P', command: 'view.commandPalette' },
      { label: 'Go to Line/Column…', shortcut: 'Ctrl+G', command: 'go.toLine' },
      { label: 'Go to Symbol…', shortcut: 'Ctrl+Shift+O', command: 'go.toSymbol' },
      'separator',
      { label: 'Back', shortcut: 'Alt+←', command: 'go.back' },
      { label: 'Forward', shortcut: 'Alt+→', command: 'go.forward' },
    ],
  },
  {
    label: 'Run',
    items: [
      { label: 'Start Debugging', shortcut: 'F5', command: 'run.startDebugging' },
      { label: 'Run Without Debugging', shortcut: 'Ctrl+F5', command: 'run.runWithoutDebugging' },
      { label: 'Stop Debugging', shortcut: 'Shift+F5', command: 'run.stop', disabled: true },
      'separator',
      { label: 'Toggle Breakpoint', shortcut: 'F9', command: 'run.toggleBreakpoint' },
    ],
  },
  {
    label: 'Terminal',
    items: [
      { label: 'New Terminal', shortcut: 'Ctrl+Shift+`', command: 'terminal.new' },
      { label: 'Clear Terminal', command: 'terminal.clear' },
      'separator',
      { label: 'Run Task…', command: 'terminal.runTask' },
    ],
  },
  {
    label: 'Help',
    items: [
      { label: 'Welcome', command: 'help.welcome' },
      { label: 'Documentation', command: 'help.docs' },
      'separator',
      { label: 'About Daniel IDE', command: 'help.about' },
    ],
  },
];

interface TitleBarProps {
  theme: Theme;
  onCommand: (command: string) => void;
  onToggleTheme: () => void;
}

export function TitleBar({ theme, onCommand, onToggleTheme }: TitleBarProps) {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [menuPos, setMenuPos] = useState({ x: 0, y: 0 });
  const barRef = useRef<HTMLDivElement>(null);

  const openMenuAt = (label: string, target: HTMLElement) => {
    const rect = target.getBoundingClientRect();
    setMenuPos({ x: rect.left, y: rect.bottom + 1 });
    setOpenMenu(label);
  };

  const activeMenu = MENUS.find((m) => m.label === openMenu);

  return (
    <div className="titlebar" ref={barRef}>
      <div className="titlebar-traffic">
        <button
          className="traffic-light traffic-close"
          title="Close"
          onClick={() => onCommand('window.close')}
        />
        <button
          className="traffic-light traffic-min"
          title="Minimize"
          onClick={() => onCommand('window.minimize')}
        />
        <button
          className="traffic-light traffic-max"
          title="Maximize"
          onClick={() => onCommand('window.maximize')}
        />
      </div>

      <div className="titlebar-menus">
        {MENUS.map((menu) => (
          <button
            key={menu.label}
            className={`titlebar-menu-button ${openMenu === menu.label ? 'open' : ''}`}
            onMouseDown={(e) => {
              e.stopPropagation();
              if (openMenu === menu.label) setOpenMenu(null);
              else openMenuAt(menu.label, e.currentTarget);
            }}
            onMouseEnter={(e) => {
              if (openMenu !== null && openMenu !== menu.label) {
                openMenuAt(menu.label, e.currentTarget);
              }
            }}
          >
            {menu.label}
          </button>
        ))}
      </div>

      <div className="titlebar-title">
        <Code2 size={14} className="titlebar-logo" />
        <span>Daniel IDE — my-app</span>
      </div>

      <div className="titlebar-right">
        <button
          className="titlebar-icon-button"
          title="Toggle color theme"
          onClick={onToggleTheme}
        >
          {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
        </button>
      </div>

      {activeMenu && (
        <Dropdown x={menuPos.x} y={menuPos.y} onClose={() => setOpenMenu(null)} minWidth={240}>
          {activeMenu.items.map((item, i) =>
            item === 'separator' ? (
              <DropdownSeparator key={i} />
            ) : (
              <DropdownItem
                key={item.label}
                label={item.label}
                shortcut={item.shortcut}
                disabled={item.disabled}
                onSelect={() => {
                  setOpenMenu(null);
                  if (item.command) onCommand(item.command);
                }}
              />
            )
          )}
        </Dropdown>
      )}
    </div>
  );
}
