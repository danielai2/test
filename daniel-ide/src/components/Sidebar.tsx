import { useState, useRef, useEffect } from 'react';
import type { ActivityView } from './ActivityBar';
import { fileTree, type FileNode } from '../data/fileContents';

interface Props {
  view: ActivityView;
  onOpenFile: (path: string) => void;
}

// ---- Explorer ----

interface ContextMenu {
  x: number;
  y: number;
  path: string;
}

function FileTreeNode({
  node,
  depth,
  onOpen,
}: {
  node: FileNode;
  depth: number;
  onOpen: (path: string) => void;
}) {
  const [open, setOpen] = useState(depth === 0 || node.name === 'src');

  if (node.type === 'folder') {
    return (
      <div>
        <div
          onClick={() => setOpen(o => !o)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            padding: `2px 0 2px ${depth * 12 + 8}px`,
            cursor: 'pointer',
            color: '#D4D4D4',
            fontSize: 13,
          }}
          onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
        >
          <span style={{ color: '#C5C5C5', fontSize: 10, width: 12 }}>{open ? '▾' : '▸'}</span>
          <FolderIcon open={open} />
          <span>{node.name}</span>
        </div>
        {open && node.children?.map(child => (
          <FileTreeNode key={child.path} node={child} depth={depth + 1} onOpen={onOpen} />
        ))}
      </div>
    );
  }

  return (
    <div
      onClick={() => onOpen(node.path)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        padding: `2px 0 2px ${depth * 12 + 8 + 16}px`,
        cursor: 'pointer',
        color: '#D4D4D4',
        fontSize: 13,
      }}
      onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
    >
      <FileIcon name={node.name} />
      <span>{node.name}</span>
    </div>
  );
}

function FolderIcon({ open }: { open: boolean }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill={open ? '#DCAD6A' : '#C09553'} stroke="none">
      {open
        ? <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
        : <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
      }
    </svg>
  );
}

function FileIcon({ name }: { name: string }) {
  const ext = name.split('.').pop() || '';
  const colors: Record<string, string> = {
    tsx: '#007ACC', ts: '#007ACC', jsx: '#F7DF1E', js: '#F7DF1E',
    css: '#42A5F5', html: '#E34F26', json: '#CCA700', md: '#D4D4D4',
    ico: '#858585',
  };
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={colors[ext] || '#858585'} strokeWidth="1.5">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <polyline points="14 2 14 8 20 8"/>
    </svg>
  );
}

function ExplorerView({ onOpen }: { onOpen: (path: string) => void }) {
  const [contextMenu, setContextMenu] = useState<ContextMenu | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function close() { setContextMenu(null); }
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  return (
    <div
      ref={ref}
      style={{ flex: 1, overflow: 'auto' }}
      onContextMenu={e => {
        e.preventDefault();
        setContextMenu({ x: e.clientX, y: e.clientY, path: '' });
      }}
    >
      <div style={{ padding: '8px 0 4px 12px', fontSize: 11, fontWeight: 700, color: '#BBBBBB', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
        Explorer
      </div>
      <FileTreeNode node={fileTree} depth={0} onOpen={onOpen} />

      {contextMenu && (
        <div
          style={{
            position: 'fixed',
            top: contextMenu.y,
            left: contextMenu.x,
            background: '#252526',
            border: '1px solid #3C3C3C',
            zIndex: 9999,
            minWidth: 160,
            boxShadow: '0 4px 16px rgba(0,0,0,0.5)',
          }}
          onMouseDown={e => e.stopPropagation()}
        >
          {['New File', 'New Folder', 'Rename', 'Delete'].map(item => (
            <div
              key={item}
              style={{ padding: '5px 16px', cursor: 'pointer', fontSize: 13, color: '#D4D4D4' }}
              onMouseEnter={e => (e.currentTarget.style.background = '#094771')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              onMouseDown={() => setContextMenu(null)}
            >
              {item}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ---- Search ----
function SearchView() {
  const [query, setQuery] = useState('');
  const [replace, setReplace] = useState('');
  const [matchCase, setMatchCase] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);
  const [useRegex, setUseRegex] = useState(false);

  const mockResults = query
    ? [
        { file: 'src/App.tsx', line: 7, col: 18, preview: `const App: React.FC<Props> = ({ title }) => {` },
        { file: 'src/index.tsx', line: 3, col: 9, preview: `import App from './App';` },
        { file: 'src/styles.css', line: 1, col: 1, preview: `/* Global styles */` },
      ]
    : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
      <div style={{ padding: '8px 0 4px 12px', fontSize: 11, fontWeight: 700, color: '#BBBBBB', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
        Search
      </div>
      <div style={{ padding: '0 8px 8px' }}>
        <div style={{ background: '#3C3C3C', border: '1px solid #3C3C3C', marginBottom: 4 }}>
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search"
            style={{ width: '100%', padding: '4px 8px', background: 'transparent', color: '#D4D4D4', fontSize: 13 }}
          />
        </div>
        <div style={{ background: '#3C3C3C', border: '1px solid #3C3C3C', marginBottom: 6 }}>
          <input
            value={replace}
            onChange={e => setReplace(e.target.value)}
            placeholder="Replace"
            style={{ width: '100%', padding: '4px 8px', background: 'transparent', color: '#D4D4D4', fontSize: 13 }}
          />
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          {[
            { label: 'Aa', title: 'Match Case', val: matchCase, set: setMatchCase },
            { label: 'ab', title: 'Whole Word', val: wholeWord, set: setWholeWord },
            { label: '.*', title: 'Use Regex', val: useRegex, set: setUseRegex },
          ].map(b => (
            <button key={b.label} title={b.title} onClick={() => b.set(v => !v)}
              style={{
                padding: '2px 6px', fontSize: 12, border: '1px solid',
                borderColor: b.val ? '#007ACC' : '#3C3C3C',
                background: b.val ? '#094771' : 'transparent',
                color: b.val ? '#fff' : '#858585',
              }}
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>
      <div style={{ flex: 1, overflow: 'auto' }}>
        {mockResults.map((r, i) => (
          <div key={i} style={{ fontSize: 12, color: '#D4D4D4', padding: '2px 12px' }}>
            <div style={{ color: '#9CDCFE', fontSize: 11 }}>{r.file}:{r.line}:{r.col}</div>
            <div style={{ color: '#858585', fontFamily: "'JetBrains Mono', monospace", fontSize: 11 }}>{r.preview}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---- Source Control ----
function SCMView() {
  const [msg, setMsg] = useState('');
  const [staged, setStaged] = useState<string[]>([]);
  const changes = [
    { file: 'src/App.tsx', status: 'M' },
    { file: 'src/styles.css', status: 'M' },
    { file: 'src/utils/helper.ts', status: 'U' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
      <div style={{ padding: '8px 0 4px 12px', fontSize: 11, fontWeight: 700, color: '#BBBBBB', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
        Source Control
      </div>
      <div style={{ padding: '0 8px 8px' }}>
        <div style={{ background: '#3C3C3C', border: '1px solid #3C3C3C', marginBottom: 6 }}>
          <input
            value={msg}
            onChange={e => setMsg(e.target.value)}
            placeholder="Message (Ctrl+Enter to commit)"
            style={{ width: '100%', padding: '5px 8px', background: 'transparent', color: '#D4D4D4', fontSize: 13 }}
          />
        </div>
        <button style={{ width: '100%', background: '#0E639C', color: '#fff', padding: '4px', fontSize: 13, cursor: 'pointer' }}>
          ✓ Commit
        </button>
      </div>
      <div style={{ padding: '4px 12px', fontSize: 11, color: '#BBBBBB', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
        Changes ({changes.length})
      </div>
      <div style={{ flex: 1, overflow: 'auto' }}>
        {changes.map(c => (
          <div
            key={c.file}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '3px 12px', cursor: 'pointer', color: '#D4D4D4', fontSize: 12 }}
            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>{c.file}</span>
            <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
              <span style={{ color: c.status === 'M' ? '#CCA700' : '#73C991', fontSize: 11, fontWeight: 700 }}>{c.status}</span>
              <button
                onClick={() => setStaged(s => s.includes(c.file) ? s.filter(x => x !== c.file) : [...s, c.file])}
                style={{ fontSize: 10, color: '#858585', padding: '0 4px' }}
              >
                {staged.includes(c.file) ? '−' : '+'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---- Extensions ----
function ExtensionsView() {
  const exts = [
    { name: 'ESLint', author: 'Microsoft', installed: true },
    { name: 'Prettier', author: 'Prettier', installed: true },
    { name: 'GitLens', author: 'GitKraken', installed: false },
    { name: 'Tailwind CSS IntelliSense', author: 'Tailwind Labs', installed: true },
    { name: 'Auto Import', author: 'steoates', installed: false },
  ];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
      <div style={{ padding: '8px 0 4px 12px', fontSize: 11, fontWeight: 700, color: '#BBBBBB', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
        Extensions
      </div>
      <div style={{ padding: '0 8px 8px' }}>
        <input placeholder="Search Extensions…" style={{ width: '100%', padding: '4px 8px', background: '#3C3C3C', border: '1px solid #3C3C3C', color: '#D4D4D4', fontSize: 13 }} />
      </div>
      <div style={{ flex: 1, overflow: 'auto' }}>
        {exts.map(e => (
          <div key={e.name} style={{ padding: '6px 12px', borderBottom: '1px solid #2A2A2A' }}
            onMouseEnter={ev => (ev.currentTarget.style.background = 'rgba(255,255,255,0.04)')}
            onMouseLeave={ev => (ev.currentTarget.style.background = 'transparent')}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#D4D4D4', fontSize: 13 }}>{e.name}</span>
              <span style={{ fontSize: 11, color: e.installed ? '#73C991' : '#007ACC' }}>{e.installed ? 'Installed' : 'Install'}</span>
            </div>
            <div style={{ color: '#858585', fontSize: 11 }}>{e.author}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---- Debug ----
function DebugView() {
  return (
    <div style={{ padding: 12, color: '#858585', fontSize: 13 }}>
      <div style={{ padding: '8px 0 8px 0', fontSize: 11, fontWeight: 700, color: '#BBBBBB', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
        Run & Debug
      </div>
      <p style={{ marginBottom: 12 }}>To customize Run and Debug, open a folder and create a launch.json file.</p>
      <button style={{ background: '#0E639C', color: '#fff', padding: '5px 12px', fontSize: 13, cursor: 'pointer', display: 'block', marginBottom: 8 }}>
        ▶ Run and Debug
      </button>
      <div style={{ marginTop: 16, fontSize: 12, color: '#858585' }}>
        <div style={{ fontWeight: 600, color: '#D4D4D4', marginBottom: 4 }}>BREAKPOINTS</div>
        <div style={{ color: '#858585' }}>No breakpoints set.</div>
      </div>
    </div>
  );
}

export default function Sidebar({ view, onOpenFile }: Props) {
  if (!view) return null;

  return (
    <div style={{
      width: '100%',
      height: '100%',
      background: '#252526',
      borderRight: '1px solid #3C3C3C',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    }}>
      {view === 'explorer' && <ExplorerView onOpen={onOpenFile} />}
      {view === 'search' && <SearchView />}
      {view === 'scm' && <SCMView />}
      {view === 'debug' && <DebugView />}
      {view === 'extensions' && <ExtensionsView />}
    </div>
  );
}
