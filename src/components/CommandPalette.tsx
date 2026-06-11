import { useEffect, useMemo, useRef, useState } from 'react';

export interface PaletteCommand {
  id: string;
  label: string;
  shortcut?: string;
}

export const PALETTE_COMMANDS: PaletteCommand[] = [
  { id: 'file.newFile', label: 'File: New File', shortcut: 'Ctrl+N' },
  { id: 'file.save', label: 'File: Save', shortcut: 'Ctrl+S' },
  { id: 'file.closeEditor', label: 'File: Close Editor', shortcut: 'Ctrl+W' },
  { id: 'view.toggleTerminal', label: 'View: Toggle Terminal', shortcut: 'Ctrl+`' },
  { id: 'view.toggleSidebar', label: 'View: Toggle Sidebar', shortcut: 'Ctrl+B' },
  { id: 'view.toggleChat', label: 'View: Toggle AI Chat', shortcut: 'Ctrl+L' },
  { id: 'view.splitRight', label: 'View: Split Editor Right', shortcut: 'Ctrl+\\' },
  { id: 'view.closeSplit', label: 'View: Close Split Editor' },
  { id: 'theme.dark', label: 'Theme: Dark+ (default dark)' },
  { id: 'theme.light', label: 'Theme: Light+ (default light)' },
  { id: 'format.document', label: 'Format Document', shortcut: 'Shift+Alt+F' },
  { id: 'go.toLine', label: 'Go to Line/Column...', shortcut: 'Ctrl+G' },
  { id: 'view.problems', label: 'View: Toggle Problems', shortcut: 'Ctrl+Shift+M' },
  { id: 'terminal.clear', label: 'Terminal: Clear' },
  { id: 'run.startDebugging', label: 'Debug: Start Debugging', shortcut: 'F5' },
];

// Subsequence fuzzy match; lower score = better. Returns null when no match.
function fuzzyScore(query: string, target: string): number | null {
  const q = query.toLowerCase();
  const t = target.toLowerCase();
  if (q.length === 0) return 0;
  const substringIndex = t.indexOf(q);
  if (substringIndex !== -1) return substringIndex;
  let ti = 0;
  let gaps = 0;
  for (const ch of q) {
    const found = t.indexOf(ch, ti);
    if (found === -1) return null;
    gaps += found - ti;
    ti = found + 1;
  }
  return 1000 + gaps;
}

export type PaletteMode = 'commands' | 'goto';

interface CommandPaletteProps {
  mode: PaletteMode;
  onExecute: (commandId: string) => void;
  onGoToLine: (line: number) => void;
  onClose: () => void;
}

export function CommandPalette({ mode, onExecute, onGoToLine, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    setQuery('');
    setSelected(0);
  }, [mode]);

  const filtered = useMemo(() => {
    if (mode === 'goto') return [];
    return PALETTE_COMMANDS.map((cmd) => ({ cmd, score: fuzzyScore(query, cmd.label) }))
      .filter((x): x is { cmd: PaletteCommand; score: number } => x.score !== null)
      .sort((a, b) => a.score - b.score)
      .map((x) => x.cmd);
  }, [query, mode]);

  useEffect(() => {
    setSelected(0);
  }, [query]);

  useEffect(() => {
    const el = listRef.current?.children[selected] as HTMLElement | undefined;
    el?.scrollIntoView({ block: 'nearest' });
  }, [selected]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (mode === 'commands') {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelected((s) => Math.min(s + 1, filtered.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelected((s) => Math.max(s - 1, 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const cmd = filtered[selected];
        if (cmd) onExecute(cmd.id);
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const line = parseInt(query, 10);
      if (!Number.isNaN(line) && line > 0) onGoToLine(line);
      else onClose();
    }
  };

  return (
    <div className="palette-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="palette">
        <div className="palette-input-row">
          <span className="palette-prefix">{mode === 'commands' ? '>' : ':'}</span>
          <input
            ref={inputRef}
            className="palette-input"
            placeholder={
              mode === 'commands'
                ? 'Type a command name…'
                : 'Type a line number to go to (press Enter)'
            }
            value={query}
            spellCheck={false}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
        {mode === 'commands' && (
          <div className="palette-list" ref={listRef}>
            {filtered.length === 0 && <div className="palette-empty">No matching commands</div>}
            {filtered.map((cmd, i) => (
              <button
                key={cmd.id}
                className={`palette-item ${i === selected ? 'selected' : ''}`}
                onMouseEnter={() => setSelected(i)}
                onClick={() => onExecute(cmd.id)}
              >
                <span className="palette-item-label">{cmd.label}</span>
                {cmd.shortcut && <span className="palette-item-shortcut">{cmd.shortcut}</span>}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
