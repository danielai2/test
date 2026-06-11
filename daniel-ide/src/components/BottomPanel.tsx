import React, { useState, useRef, useEffect } from 'react';

interface Props {
  onClose: () => void;
  isLight?: boolean;
}

type PanelTab = 'TERMINAL' | 'PROBLEMS' | 'OUTPUT' | 'DEBUG CONSOLE';

interface TerminalLine {
  type: 'input' | 'output' | 'prompt';
  text: string;
}

const fakeResponses: Record<string, string[]> = {
  ls: ['node_modules/  package.json  src/  public/  tsconfig.json  README.md'],
  pwd: ['/home/user/my-app'],
  'npm run dev': [
    '> my-app@1.0.0 dev',
    '> vite',
    '',
    '  VITE v5.0.0  ready in 312 ms',
    '',
    '  ➜  Local:   http://localhost:5173/',
    '  ➜  Network: http://192.168.1.100:5173/',
    '  ➜  press h + enter to show help',
  ],
  'npm install': [
    'added 42 packages in 3s',
    '',
    '42 packages are looking for funding',
    '  run `npm fund` for details',
  ],
  'git status': [
    'On branch main',
    'Changes not staged for commit:',
    '  (use "git add <file>..." to update what will be committed)',
    '',
    '\tmodified:   src/App.tsx',
    '\tmodified:   src/styles.css',
    '',
    'Untracked files:',
    '  src/utils/helper.ts',
  ],
  'git log --oneline': [
    'a3f2c1d (HEAD -> main) feat: add counter component',
    'b8e9d2a style: update global styles',
    '2c4f1b3 init: project setup',
  ],
  clear: [],
  help: [
    'Available commands: ls, pwd, npm run dev, npm install, git status, git log --oneline, clear',
  ],
};

function TerminalTab() {
  const [lines, setLines] = useState<TerminalLine[]>([
    { type: 'output', text: 'Welcome to Daniel IDE Terminal' },
    { type: 'output', text: 'Type "help" for available commands.' },
  ]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  const handleKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const cmd = input.trim();
      const newLines: TerminalLine[] = [
        ...lines,
        { type: 'input', text: cmd },
      ];
      if (cmd === 'clear') {
        setLines([]);
      } else if (fakeResponses[cmd]) {
        const resp = fakeResponses[cmd];
        setLines([...newLines, ...resp.map(t => ({ type: 'output' as const, text: t }))]);
      } else if (cmd === '') {
        setLines(newLines);
      } else {
        setLines([...newLines, { type: 'output', text: `bash: ${cmd}: command not found` }]);
      }
      if (cmd) setHistory(h => [cmd, ...h]);
      setHistIdx(-1);
      setInput('');
    } else if (e.key === 'ArrowUp') {
      const idx = histIdx + 1;
      if (idx < history.length) {
        setHistIdx(idx);
        setInput(history[idx]);
      }
      e.preventDefault();
    } else if (e.key === 'ArrowDown') {
      const idx = histIdx - 1;
      if (idx < 0) {
        setHistIdx(-1);
        setInput('');
      } else {
        setHistIdx(idx);
        setInput(history[idx]);
      }
      e.preventDefault();
    }
  };

  return (
    <div
      style={{ flex: 1, overflow: 'auto', padding: 8, cursor: 'text' }}
      onClick={() => inputRef.current?.focus()}
    >
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, lineHeight: '18px' }}>
        {lines.map((l, i) => (
          <div key={i} style={{ color: l.type === 'input' ? '#D4D4D4' : l.text.includes('error') || l.text.includes('not found') ? '#F14C4C' : '#9CDCFE' }}>
            {l.type === 'input' && <span style={{ color: '#73C991' }}>user@machine:~/my-app$ </span>}
            <span>{l.text}</span>
          </div>
        ))}
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <span style={{ color: '#73C991', fontFamily: "'JetBrains Mono', monospace", fontSize: 12 }}>user@machine:~/my-app$ </span>
          <input
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            style={{
              flex: 1,
              background: 'transparent',
              color: '#D4D4D4',
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 12,
              caretColor: '#AEAFAD',
            }}
            autoFocus
            spellCheck={false}
          />
        </div>
        <div ref={bottomRef} />
      </div>
    </div>
  );
}

function ProblemsTab() {
  const problems = [
    { type: 'error', file: 'src/App.tsx', line: 15, col: 12, msg: "Type 'number' is not assignable to type 'string'." },
    { type: 'error', file: 'src/utils/helper.ts', line: 3, col: 1, msg: "Cannot find module './types'. Did you mean './type'?" },
    { type: 'warning', file: 'src/styles.css', line: 22, col: 5, msg: "Unknown property 'gap' in CSS (vendor prefix missing?)." },
  ];
  return (
    <div style={{ flex: 1, overflow: 'auto', padding: 4 }}>
      {problems.map((p, i) => (
        <div key={i} style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 8,
          padding: '4px 8px',
          fontSize: 12,
          cursor: 'pointer',
          color: '#D4D4D4',
        }}
        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
        >
          <span style={{ fontSize: 14 }}>{p.type === 'error' ? '🔴' : '⚠️'}</span>
          <div>
            <span style={{ color: p.type === 'error' ? '#F14C4C' : '#CCA700' }}>{p.msg}</span>
            <span style={{ color: '#858585', marginLeft: 8 }}>
              {p.file} [{p.line},{p.col}]
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

function OutputTab() {
  return (
    <div style={{ flex: 1, overflow: 'auto', padding: 8 }}>
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: '#9CDCFE', lineHeight: '18px' }}>
        <div>[Extension Host] Starting extension host...</div>
        <div>[Extension Host] Extension host started</div>
        <div style={{ color: '#73C991' }}>[TypeScript] Language server started</div>
        <div>[ESLint] ESLint server running</div>
        <div style={{ color: '#CCA700' }}>[Prettier] Prettier not configured, using defaults</div>
        <div>[Git] Scanning workspace for git repositories...</div>
        <div style={{ color: '#73C991' }}>[Git] Found repository: /home/user/my-app</div>
      </div>
    </div>
  );
}

function DebugConsoleTab() {
  return (
    <div style={{ flex: 1, overflow: 'auto', padding: 8 }}>
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, lineHeight: '18px' }}>
        <div style={{ color: '#858585' }}>No active debug session.</div>
        <div style={{ color: '#858585' }}>Start a debug session to see output here.</div>
      </div>
    </div>
  );
}

export default function BottomPanel({ onClose, isLight }: Props) {
  const [activeTab, setActiveTab] = useState<PanelTab>('TERMINAL');
  const tabs: PanelTab[] = ['TERMINAL', 'PROBLEMS', 'OUTPUT', 'DEBUG CONSOLE'];

  const bg = isLight ? '#F3F3F3' : '#1E1E1E';
  const tabBg = isLight ? '#EBEBEB' : '#252526';
  const borderColor = isLight ? '#E0E0E0' : '#3C3C3C';

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      background: bg,
      borderTop: `1px solid ${borderColor}`,
      height: '100%',
    }}>
      {/* Panel tab bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        height: 30,
        background: tabBg,
        borderBottom: `1px solid ${borderColor}`,
        flexShrink: 0,
        paddingLeft: 4,
      }}>
        {tabs.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '0 12px',
              height: 30,
              fontSize: 11,
              color: activeTab === tab ? (isLight ? '#333' : '#D4D4D4') : '#858585',
              borderBottom: activeTab === tab ? '1px solid #007ACC' : '1px solid transparent',
              fontWeight: activeTab === tab ? 600 : 400,
              letterSpacing: '0.05em',
            }}
          >
            {tab}
          </button>
        ))}
        <div style={{ flex: 1 }} />
        <button
          onClick={onClose}
          style={{ padding: '0 10px', color: '#858585', fontSize: 16, height: 30 }}
          title="Close Panel"
          onMouseEnter={e => (e.currentTarget.style.color = '#D4D4D4')}
          onMouseLeave={e => (e.currentTarget.style.color = '#858585')}
        >
          ×
        </button>
      </div>

      {/* Panel content */}
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        {activeTab === 'TERMINAL' && <TerminalTab />}
        {activeTab === 'PROBLEMS' && <ProblemsTab />}
        {activeTab === 'OUTPUT' && <OutputTab />}
        {activeTab === 'DEBUG CONSOLE' && <DebugConsoleTab />}
      </div>
    </div>
  );
}
