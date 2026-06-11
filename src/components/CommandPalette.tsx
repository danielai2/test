import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '../store';

interface Command {
  id: string;
  label: string;
  run: () => void;
}

export default function CommandPalette() {
  const open = useStore((s) => s.commandPaletteOpen);
  const toggle = useStore((s) => s.toggleCommandPalette);
  const newFile = useStore((s) => s.newFile);
  const togglePanel = useStore((s) => s.togglePanel);
  const toggleSidebar = useStore((s) => s.toggleSidebar);
  const toggleSplit = useStore((s) => s.toggleSplit);
  const setTheme = useStore((s) => s.setTheme);
  const saveActive = useStore((s) => s.saveActive);
  const showToast = useStore((s) => s.showToast);
  const setPanelTab = useStore((s) => s.setPanelTab);

  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const commands: Command[] = useMemo(
    () => [
      { id: 'new', label: 'File: New File', run: newFile },
      { id: 'save', label: 'File: Save', run: saveActive },
      { id: 'term', label: 'View: Toggle Terminal', run: () => { setPanelTab('terminal'); togglePanel(); } },
      { id: 'sidebar', label: 'View: Toggle Sidebar', run: toggleSidebar },
      { id: 'split', label: 'View: Split Editor Right', run: toggleSplit },
      { id: 'dark', label: 'Theme: Dark+', run: () => setTheme('dark') },
      { id: 'light', label: 'Theme: Light', run: () => setTheme('light') },
      { id: 'format', label: 'Format Document', run: () => showToast('Formatted with Prettier') },
      { id: 'goto', label: 'Go to Line...', run: () => showToast('Go to Line…') },
      { id: 'problems', label: 'View: Toggle Problems', run: () => { setPanelTab('problems'); togglePanel(true); } },
    ],
    [newFile, saveActive, setPanelTab, togglePanel, toggleSidebar, toggleSplit, setTheme, showToast]
  );

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return commands;
    return commands.filter((c) => {
      let qi = 0;
      const label = c.label.toLowerCase();
      for (let i = 0; i < label.length && qi < q.length; i++) {
        if (label[i] === q[qi]) qi++;
      }
      return qi === q.length;
    });
  }, [query, commands]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelected(0);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  useEffect(() => {
    setSelected(0);
  }, [query]);

  if (!open) return null;

  const execute = (cmd?: Command) => {
    const c = cmd ?? filtered[selected];
    if (c) {
      c.run();
      toggle(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-center pt-[80px]"
      style={{ background: 'rgba(0,0,0,0.25)' }}
      onClick={() => toggle(false)}
    >
      <div
        className="w-[560px] max-w-[90vw] h-fit shadow-2xl rounded-md overflow-hidden"
        style={{ background: '#383838', border: '1px solid #454545' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-2">
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelected((s) => Math.min(s + 1, filtered.length - 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelected((s) => Math.max(s - 1, 0));
              } else if (e.key === 'Enter') {
                e.preventDefault();
                execute();
              } else if (e.key === 'Escape') {
                toggle(false);
              }
            }}
            placeholder="Type a command"
            className="w-full px-2 py-1.5 outline-none text-[14px] rounded-sm"
            style={{
              background: '#1e1e1e',
              border: '1px solid #007acc',
              color: '#d4d4d4',
            }}
          />
        </div>
        <div className="max-h-[320px] overflow-y-auto pb-2">
          {filtered.length === 0 && (
            <div className="px-4 py-3 text-[13px]" style={{ color: '#858585' }}>
              No matching commands
            </div>
          )}
          {filtered.map((c, i) => (
            <button
              key={c.id}
              className="flex w-full items-center px-4 py-1.5 text-left text-[13px]"
              style={{
                background: i === selected ? '#04395e' : 'transparent',
                color: '#d4d4d4',
              }}
              onMouseEnter={() => setSelected(i)}
              onClick={() => execute(c)}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
