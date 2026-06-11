import { useState, useRef, useEffect } from 'react';
import { X, AlertCircle, AlertTriangle } from 'lucide-react';
import type { BottomPanelTab } from '../types';

interface BottomPanelProps {
  activeTab: BottomPanelTab;
  height: number;
  onTabChange: (tab: BottomPanelTab) => void;
  onClose: () => void;
}

const TABS: { id: BottomPanelTab; label: string }[] = [
  { id: 'terminal', label: 'TERMINAL' },
  { id: 'problems', label: 'PROBLEMS' },
  { id: 'output', label: 'OUTPUT' },
  { id: 'debug', label: 'DEBUG CONSOLE' },
];

const PROBLEMS = [
  { type: 'error' as const, file: 'App.tsx', line: 9, col: 20, message: "Property 'title' is missing in type '{}'" },
  { type: 'error' as const, file: 'index.tsx', line: 4, col: 17, message: "Cannot find module './App'" },
  { type: 'warning' as const, file: 'styles.css', line: 12, col: 3, message: 'Unknown property: box-sizng' },
];

function TerminalView() {
  const [history, setHistory] = useState<string[]>([
    'user@machine:~/my-app$ ',
  ]);
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollTo(0, bottomRef.current.scrollHeight);
  }, [history]);

  const runCommand = (cmd: string) => {
    const trimmed = cmd.trim();
    let output = '';

    switch (trimmed) {
      case 'ls':
        output = 'src  public  package.json  node_modules';
        break;
      case 'pwd':
        output = '/home/user/my-app';
        break;
      case 'npm run dev':
        output = [
          '',
          '> my-app@1.0.0 dev',
          '> vite',
          '',
          '  VITE v5.0.0  ready in 342 ms',
          '',
          '  ➜  Local:   http://localhost:5173/',
          '  ➜  Network: use --host to expose',
        ].join('\n');
        break;
      case 'clear':
        setHistory(['user@machine:~/my-app$ ']);
        setInput('');
        return;
      case '':
        break;
      default:
        output = `bash: ${trimmed}: command not found`;
    }

    setHistory((h) => [
      ...h.slice(0, -1),
      h[h.length - 1] + cmd,
      ...(output ? [output] : []),
      'user@machine:~/my-app$ ',
    ]);
    setInput('');
  };

  return (
    <div className="flex flex-col h-full font-mono text-[13px]">
      <div ref={bottomRef} className="flex-1 overflow-auto p-2 text-ide-text whitespace-pre-wrap">
        {history.map((line, i) => (
          <div key={i}>{line}</div>
        ))}
      </div>
      <form
        className="flex items-center px-2 pb-1"
        onSubmit={(e) => {
          e.preventDefault();
          runCommand(input);
        }}
      >
        <span className="text-ide-muted shrink-0">user@machine:~/my-app$ </span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 bg-transparent text-ide-text outline-none font-mono text-[13px]"
          autoFocus
        />
      </form>
    </div>
  );
}

function ProblemsView() {
  return (
    <div className="overflow-auto h-full p-1">
      {PROBLEMS.map((p, i) => (
        <div
          key={i}
          className="flex items-start gap-2 px-2 py-1 text-xs hover:bg-white/5 cursor-pointer"
        >
          {p.type === 'error' ? (
            <AlertCircle size={14} className="text-ide-error shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle size={14} className="text-ide-warning shrink-0 mt-0.5" />
          )}
          <span className="text-ide-text">{p.message}</span>
          <span className="text-ide-muted ml-auto shrink-0">
            {p.file} [{p.line}, {p.col}]
          </span>
        </div>
      ))}
    </div>
  );
}

function OutputView() {
  return (
    <div className="p-2 text-xs text-ide-muted font-mono h-full overflow-auto">
      [Info] Daniel IDE — Output channel ready{'\n'}
      [Info] No tasks running
    </div>
  );
}

export function BottomPanel({ activeTab, height, onTabChange, onClose }: BottomPanelProps) {
  return (
    <div className="flex flex-col bg-ide-editor border-t border-ide-border" style={{ height }}>
      <div className="flex h-[35px] shrink-0 items-center justify-between bg-ide-tabs-inactive border-b border-ide-border">
        <div className="flex h-full">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`px-3 text-[11px] tracking-wide ${
                activeTab === tab.id
                  ? 'text-ide-text border-t-2 border-t-ide-accent bg-ide-editor'
                  : 'text-ide-muted hover:text-ide-text'
              }`}
              onClick={() => onTabChange(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="px-3 text-ide-muted hover:text-ide-text"
          onClick={onClose}
        >
          <X size={14} />
        </button>
      </div>
      <div className="flex-1 min-h-0 overflow-hidden">
        {activeTab === 'terminal' && <TerminalView />}
        {activeTab === 'problems' && <ProblemsView />}
        {activeTab === 'output' && <OutputView />}
        {activeTab === 'debug' && (
          <div className="p-2 text-xs text-ide-muted">Debug console ready.</div>
        )}
      </div>
    </div>
  );
}
