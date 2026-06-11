import React, { useState, useEffect, useRef } from 'react';

interface Command {
  id: string;
  label: string;
  description?: string;
  action: () => void;
}

interface Props {
  onClose: () => void;
  onNewFile: () => void;
  onToggleTerminal: () => void;
  onToggleSidebar: () => void;
  onToggleTheme: () => void;
  onSplitEditor: () => void;
}

export default function CommandPalette({ onClose, onNewFile, onToggleTerminal, onToggleSidebar, onToggleTheme, onSplitEditor }: Props) {
  const [query, setQuery] = useState('>');
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const commands: Command[] = [
    { id: 'newFile', label: 'File: New File', description: 'Create a new untitled file', action: onNewFile },
    { id: 'toggleTerminal', label: 'View: Toggle Terminal', description: 'Show or hide the terminal panel', action: onToggleTerminal },
    { id: 'toggleSidebar', label: 'View: Toggle Sidebar', description: 'Show or hide the sidebar', action: onToggleSidebar },
    { id: 'themeDark', label: 'Theme: Dark+', description: 'Switch to dark theme', action: () => {} },
    { id: 'themeLight', label: 'Theme: Light', description: 'Switch to light theme', action: onToggleTheme },
    { id: 'formatDoc', label: 'Format Document', description: 'Format the current document with Prettier', action: () => {} },
    { id: 'goToLine', label: 'Go to Line...', description: 'Jump to a specific line number', action: () => {} },
    { id: 'splitEditor', label: 'View: Split Editor Right', description: 'Split the editor to the right', action: onSplitEditor },
    { id: 'commandPalette', label: 'View: Command Palette', description: 'Open the command palette', action: () => {} },
    { id: 'openSettings', label: 'Preferences: Open Settings', description: 'Open IDE settings', action: () => {} },
    { id: 'toggleMinimap', label: 'View: Toggle Minimap', description: 'Show or hide the minimap', action: () => {} },
    { id: 'reloadWindow', label: 'Developer: Reload Window', description: 'Reload the IDE window', action: () => window.location.reload() },
  ];

  const rawQuery = query.startsWith('>') ? query.slice(1).trim() : query.trim();
  const filtered = rawQuery
    ? commands.filter(c => c.label.toLowerCase().includes(rawQuery.toLowerCase()))
    : commands;

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  useEffect(() => {
    setSelected(0);
  }, [query]);

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelected(s => Math.min(s + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelected(s => Math.max(s - 1, 0));
    } else if (e.key === 'Enter') {
      if (filtered[selected]) {
        filtered[selected].action();
        onClose();
      }
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.5)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-start',
        paddingTop: '10vh',
        zIndex: 10000,
      }}
      onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{
        width: 560,
        background: '#383838',
        border: '1px solid #454545',
        boxShadow: '0 8px 32px rgba(0,0,0,0.7)',
        maxHeight: '60vh',
        display: 'flex',
        flexDirection: 'column',
      }}>
        <input
          ref={inputRef}
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={handleKey}
          style={{
            padding: '8px 12px',
            background: '#383838',
            color: '#D4D4D4',
            fontSize: 14,
            borderBottom: '1px solid #454545',
            fontFamily: '-apple-system, "Segoe UI", sans-serif',
          }}
          placeholder="> Type a command..."
        />
        <div style={{ overflowY: 'auto' }}>
          {filtered.length === 0 && (
            <div style={{ padding: '8px 12px', color: '#858585', fontSize: 13 }}>No commands found</div>
          )}
          {filtered.map((cmd, i) => (
            <div
              key={cmd.id}
              onMouseEnter={() => setSelected(i)}
              onMouseDown={() => { cmd.action(); onClose(); }}
              style={{
                padding: '6px 12px',
                background: i === selected ? '#094771' : 'transparent',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span style={{ color: '#D4D4D4', fontSize: 13 }}>{cmd.label}</span>
              {cmd.description && (
                <span style={{ color: '#858585', fontSize: 11, marginLeft: 12, whiteSpace: 'nowrap' }}>{cmd.description}</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
