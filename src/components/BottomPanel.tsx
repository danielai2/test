import { useEffect, useRef, useState } from 'react';
import { X, Trash2, ChevronUp } from 'lucide-react';
import { useStore, type PanelTab } from '../store';

interface Line {
  text: string;
  cls?: string;
}

const PROMPT = 'daniel@machine:~/my-app$';

function Terminal() {
  const [history, setHistory] = useState<Line[]>([
    { text: 'Welcome to Daniel IDE integrated terminal.', cls: 'muted' },
    { text: "Type 'help' to see available commands.", cls: 'muted' },
    { text: '' },
  ]);
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView();
  }, [history]);

  const run = (cmd: string) => {
    const trimmed = cmd.trim();
    const out: Line[] = [{ text: `${PROMPT} ${cmd}` }];

    switch (trimmed) {
      case '':
        break;
      case 'help':
        out.push({ text: 'Available: ls, pwd, cat, npm run dev, npm run build, clear, echo, whoami' });
        break;
      case 'ls':
        out.push({ text: 'node_modules  public  src  package.json  tsconfig.json  vite.config.ts', cls: 'blue' });
        break;
      case 'pwd':
        out.push({ text: '/home/daniel/my-app' });
        break;
      case 'whoami':
        out.push({ text: 'daniel' });
        break;
      case 'npm run dev':
        out.push(
          { text: '' },
          { text: '> my-app@1.0.0 dev' },
          { text: '> vite', cls: 'muted' },
          { text: '' },
          { text: '  VITE v5.4.11  ready in 312 ms', cls: 'green' },
          { text: '' },
          { text: '  ➜  Local:   http://localhost:5173/', cls: 'cyan' },
          { text: '  ➜  Network: use --host to expose', cls: 'muted' },
          { text: '  ➜  press h + enter to show help', cls: 'muted' }
        );
        break;
      case 'npm run build':
        out.push(
          { text: 'vite v5.4.11 building for production...' },
          { text: '✓ 34 modules transformed.', cls: 'green' },
          { text: 'dist/index.html                 0.46 kB', cls: 'muted' },
          { text: 'dist/assets/index-a1b2c3.css    8.21 kB', cls: 'muted' },
          { text: 'dist/assets/index-d4e5f6.js   143.77 kB', cls: 'muted' },
          { text: '✓ built in 1.24s', cls: 'green' }
        );
        break;
      case 'clear':
        setHistory([{ text: '' }]);
        return;
      default:
        if (trimmed.startsWith('echo ')) {
          out.push({ text: trimmed.slice(5) });
        } else if (trimmed.startsWith('cat ')) {
          out.push({ text: `cat: ${trimmed.slice(4)}: showing first lines...`, cls: 'muted' });
        } else {
          out.push({ text: `command not found: ${trimmed}`, cls: 'red' });
        }
    }
    out.push({ text: '' });
    setHistory((h) => [...h, ...out]);
  };

  const colorFor = (cls?: string) => {
    switch (cls) {
      case 'muted':
        return 'var(--text-muted)';
      case 'green':
        return '#23d18b';
      case 'red':
        return 'var(--error)';
      case 'blue':
        return '#3b8eea';
      case 'cyan':
        return '#29b8db';
      default:
        return 'var(--text-primary)';
    }
  };

  return (
    <div
      className="h-full overflow-y-auto px-3 py-1 font-mono text-[13px] leading-[18px]"
      onClick={() => inputRef.current?.focus()}
    >
      {history.map((l, i) => (
        <div key={i} style={{ color: colorFor(l.cls), whiteSpace: 'pre-wrap' }}>
          {l.text || '\u00A0'}
        </div>
      ))}
      <div className="flex items-center">
        <span style={{ color: '#23d18b' }}>{PROMPT}&nbsp;</span>
        <input
          ref={inputRef}
          autoFocus
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              run(input);
              setInput('');
            }
          }}
          className="flex-1 bg-transparent outline-none font-mono"
          style={{ color: 'var(--text-primary)' }}
        />
      </div>
      <div ref={endRef} />
    </div>
  );
}

function Problems() {
  const openFile = useStore((s) => s.openFile);
  const items = [
    {
      sev: 'error',
      file: 'App.tsx',
      fileId: 'App.tsx',
      line: 7,
      col: 14,
      msg: "Property 'title' is missing in type but required in type 'Props'.",
    },
    {
      sev: 'error',
      file: 'index.tsx',
      fileId: 'index.tsx',
      line: 11,
      col: 5,
      msg: "Cannot find name 'rootElement'. Did you mean 'root'?",
    },
    {
      sev: 'warning',
      file: 'styles.css',
      fileId: 'styles.css',
      line: 16,
      col: 3,
      msg: "Also define the standard property 'box-sizing' for compatibility.",
    },
  ];
  return (
    <div className="h-full overflow-y-auto py-1 text-[13px]">
      {items.map((it, i) => (
        <div
          key={i}
          className="flex items-start gap-2 px-4 py-0.5 cursor-pointer"
          onClick={() => openFile(it.fileId)}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--hover)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <span
            className="mt-0.5 inline-block h-2.5 w-2.5 rounded-full shrink-0"
            style={{ background: it.sev === 'error' ? 'var(--error)' : 'var(--warning)' }}
          />
          <span style={{ color: 'var(--text-primary)' }}>{it.msg}</span>
          <span className="ml-1" style={{ color: 'var(--text-muted)' }}>
            {it.file} [Ln {it.line}, Col {it.col}]
          </span>
        </div>
      ))}
    </div>
  );
}

function Output() {
  return (
    <div className="h-full overflow-y-auto px-4 py-1 font-mono text-[13px]" style={{ color: 'var(--text-muted)' }}>
      <div>[Info  - 19:48:02] Extension host started</div>
      <div>[Info  - 19:48:03] TypeScript language server ready</div>
      <div>[Info  - 19:48:03] ESLint server running</div>
      <div>[Info  - 19:48:05] Prettier loaded config from .prettierrc</div>
    </div>
  );
}

function DebugConsole() {
  return (
    <div className="h-full overflow-y-auto px-4 py-1 font-mono text-[13px]" style={{ color: 'var(--text-muted)' }}>
      <div>Debug session not started. Press F5 to begin.</div>
    </div>
  );
}

const tabs: { id: PanelTab; label: string }[] = [
  { id: 'terminal', label: 'TERMINAL' },
  { id: 'problems', label: 'PROBLEMS' },
  { id: 'output', label: 'OUTPUT' },
  { id: 'debug', label: 'DEBUG CONSOLE' },
];

export default function BottomPanel() {
  const panelTab = useStore((s) => s.panelTab);
  const setPanelTab = useStore((s) => s.setPanelTab);
  const togglePanel = useStore((s) => s.togglePanel);

  return (
    <div className="flex flex-col h-full" style={{ background: 'var(--bg-panel)' }}>
      <div
        className="flex items-center h-9 px-2 no-select"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <div className="flex items-center gap-4 flex-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setPanelTab(t.id)}
              className="text-[11px] font-semibold tracking-wide py-2 relative"
              style={{ color: panelTab === t.id ? 'var(--text-primary)' : 'var(--text-muted)' }}
            >
              {t.label}
              {t.id === 'problems' && (
                <span
                  className="ml-1.5 px-1 rounded-full text-[10px]"
                  style={{ background: 'var(--error)', color: '#fff' }}
                >
                  2
                </span>
              )}
              {panelTab === t.id && (
                <span className="absolute left-0 -bottom-[1px] h-0.5 w-full" style={{ background: 'var(--accent)' }} />
              )}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
          <button title="Clear" onClick={() => useStore.getState().showToast('Cleared')}>
            <Trash2 size={15} />
          </button>
          <button title="Hide Panel" onClick={() => togglePanel(false)}>
            <ChevronUp size={16} />
          </button>
          <button title="Close Panel" onClick={() => togglePanel(false)}>
            <X size={16} />
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-hidden">
        {panelTab === 'terminal' && <Terminal />}
        {panelTab === 'problems' && <Problems />}
        {panelTab === 'output' && <Output />}
        {panelTab === 'debug' && <DebugConsole />}
      </div>
    </div>
  );
}
