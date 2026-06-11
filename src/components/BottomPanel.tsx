import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, ChevronDown, Plus, Trash2, X, XCircle } from 'lucide-react';
import type { PanelTab, Problem, TerminalEntry } from '../types';

export const PROBLEMS: Problem[] = [
  {
    severity: 'error',
    message: "Cannot find name 'titel'. Did you mean 'title'?",
    fileId: 'my-app/src/App.tsx',
    fileName: 'App.tsx',
    line: 14,
    col: 12,
    code: 'ts(2552)',
  },
  {
    severity: 'error',
    message: "Property 'colour' does not exist on type 'CSSProperties'.",
    fileId: 'my-app/src/index.tsx',
    fileName: 'index.tsx',
    line: 9,
    col: 24,
    code: 'ts(2339)',
  },
  {
    severity: 'warning',
    message: "'count' is declared but its value is never read.",
    fileId: 'my-app/src/App.tsx',
    fileName: 'App.tsx',
    line: 8,
    col: 10,
    code: 'ts(6133)',
  },
];

const OUTPUT_LINES = [
  '[19:42:01] Starting compilation in watch mode...',
  '[19:42:02] Found 0 errors. Watching for file changes.',
  "[19:42:14] File change detected: src/App.tsx",
  '[19:42:14] Starting incremental compilation...',
  '[19:42:15] Found 2 errors, 1 warning. Watching for file changes.',
];

const DEBUG_LINES = [
  'Debugger attached to chrome on ws://127.0.0.1:9229/4f1a',
  '> console.log("App mounted")',
  'App mounted',
  '> count',
  '0',
];

interface TerminalProps {
  entries: TerminalEntry[];
  onCommand: (command: string) => void;
}

function Terminal({ entries, onCommand }: TerminalProps) {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [entries]);

  const submit = () => {
    const cmd = input;
    setInput('');
    setHistoryIndex(-1);
    if (cmd.trim()) setHistory((prev) => [...prev, cmd]);
    onCommand(cmd);
  };

  return (
    <div className="terminal" onClick={() => inputRef.current?.focus()}>
      <div className="terminal-scroll">
        <div className="terminal-banner">
          Daniel IDE integrated terminal — type <span className="tok-string">help</span> for available commands
        </div>
        {entries.map((entry, i) =>
          entry.kind === 'input' ? (
            <div key={i} className="terminal-line">
              <span className="terminal-prompt">user@machine:~/my-app$</span> {entry.text}
            </div>
          ) : (
            <div key={i} className="terminal-line terminal-output">
              {entry.text}
            </div>
          )
        )}
        <div className="terminal-line terminal-input-row">
          <span className="terminal-prompt">user@machine:~/my-app$</span>
          <input
            ref={inputRef}
            className="terminal-input"
            value={input}
            autoFocus
            spellCheck={false}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                submit();
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                if (history.length > 0) {
                  const next = historyIndex === -1 ? history.length - 1 : Math.max(0, historyIndex - 1);
                  setHistoryIndex(next);
                  setInput(history[next]);
                }
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                if (historyIndex !== -1) {
                  const next = historyIndex + 1;
                  if (next >= history.length) {
                    setHistoryIndex(-1);
                    setInput('');
                  } else {
                    setHistoryIndex(next);
                    setInput(history[next]);
                  }
                }
              }
            }}
          />
        </div>
        <div ref={endRef} />
      </div>
    </div>
  );
}

interface BottomPanelProps {
  activeTab: PanelTab;
  terminalEntries: TerminalEntry[];
  onTabChange: (tab: PanelTab) => void;
  onClose: () => void;
  onTerminalCommand: (command: string) => void;
  onProblemClick: (problem: Problem) => void;
  onToast: (message: string) => void;
}

const TABS: { id: PanelTab; label: string }[] = [
  { id: 'problems', label: 'PROBLEMS' },
  { id: 'output', label: 'OUTPUT' },
  { id: 'debug', label: 'DEBUG CONSOLE' },
  { id: 'terminal', label: 'TERMINAL' },
];

export function BottomPanel({
  activeTab,
  terminalEntries,
  onTabChange,
  onClose,
  onTerminalCommand,
  onProblemClick,
  onToast,
}: BottomPanelProps) {
  const errorCount = PROBLEMS.filter((p) => p.severity === 'error').length;
  const warningCount = PROBLEMS.filter((p) => p.severity === 'warning').length;

  return (
    <div className="bottom-panel">
      <div className="panel-tabbar">
        <div className="panel-tabs">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              className={`panel-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => onTabChange(tab.id)}
            >
              {tab.label}
              {tab.id === 'problems' && (
                <span className="panel-tab-badge">{errorCount + warningCount}</span>
              )}
            </button>
          ))}
        </div>
        <div className="panel-actions">
          {activeTab === 'terminal' && (
            <>
              <span className="panel-shell-label">
                bash <ChevronDown size={12} />
              </span>
              <button title="New Terminal" onClick={() => onToast('New terminal session created')}>
                <Plus size={15} />
              </button>
              <button title="Kill Terminal" onClick={() => onTerminalCommand('clear')}>
                <Trash2 size={14} />
              </button>
            </>
          )}
          <button title="Close Panel" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="panel-content">
        {activeTab === 'terminal' && (
          <Terminal entries={terminalEntries} onCommand={onTerminalCommand} />
        )}
        {activeTab === 'problems' && (
          <div className="problems">
            {PROBLEMS.map((problem, i) => (
              <button key={i} className="problem-row" onClick={() => onProblemClick(problem)}>
                {problem.severity === 'error' ? (
                  <XCircle size={15} className="problem-icon error" />
                ) : (
                  <AlertTriangle size={15} className="problem-icon warning" />
                )}
                <span className="problem-message">{problem.message}</span>
                <span className="problem-code">{problem.code}</span>
                <span className="problem-location">
                  {problem.fileName} [{problem.line}, {problem.col}]
                </span>
              </button>
            ))}
          </div>
        )}
        {activeTab === 'output' && (
          <div className="output-log">
            {OUTPUT_LINES.map((line, i) => (
              <div key={i} className="terminal-line terminal-output">
                {line}
              </div>
            ))}
          </div>
        )}
        {activeTab === 'debug' && (
          <div className="output-log">
            {DEBUG_LINES.map((line, i) => (
              <div key={i} className={`terminal-line ${line.startsWith('>') ? '' : 'terminal-output'}`}>
                {line}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
