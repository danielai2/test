import { useEffect, useState } from 'react';
import {
  ChevronRight,
  ChevronDown,
  FileCode,
  FileJson,
  FileType,
  Hash,
  CaseSensitive,
  WholeWord,
  Regex,
  Replace,
  Check,
  Plus,
  Minus,
  RefreshCw,
  GitCommitHorizontal,
} from 'lucide-react';
import { useStore } from '../store';
import { fileTree, type TreeNode } from '../data/files';

function FileIcon({ name }: { name: string }) {
  if (name.endsWith('.json')) return <FileJson size={16} color="#cbcb41" />;
  if (name.endsWith('.css')) return <Hash size={16} color="#42a5f5" />;
  if (name.endsWith('.tsx')) return <FileCode size={16} color="#42a5f5" />;
  if (name.endsWith('.ts')) return <FileType size={16} color="#42a5f5" />;
  return <FileCode size={16} color="#858585" />;
}

interface ContextMenu {
  x: number;
  y: number;
  target: string;
}

function SidebarHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between px-4 h-9 no-select">
      <span className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
        {title}
      </span>
      <div className="flex items-center gap-1.5">{children}</div>
    </div>
  );
}

function TreeItem({
  node,
  depth,
  onContext,
}: {
  node: TreeNode;
  depth: number;
  onContext: (e: React.MouseEvent, name: string) => void;
}) {
  const [open, setOpen] = useState(true);
  const openFile = useStore((s) => s.openFile);
  const activeTab = useStore((s) => s.activeTab);
  const files = useStore((s) => s.fileContents);

  if (node.type === 'folder') {
    return (
      <div>
        <div
          className="flex items-center h-[22px] cursor-pointer no-select"
          style={{ paddingLeft: depth * 8 + 8 }}
          onClick={() => setOpen(!open)}
          onContextMenu={(e) => onContext(e, node.name)}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--hover)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          {open ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          <span className="ml-0.5" style={{ color: 'var(--text-primary)' }}>
            {node.name}
          </span>
        </div>
        {open &&
          node.children.map((child, i) => (
            <TreeItem key={i} node={child} depth={depth + 1} onContext={onContext} />
          ))}
      </div>
    );
  }

  const file = files[node.fileId];
  if (!file) return null;
  const active = activeTab === node.fileId;

  return (
    <div
      className="flex items-center h-[22px] cursor-pointer no-select"
      style={{
        paddingLeft: depth * 8 + 22,
        background: active ? 'var(--line-highlight)' : 'transparent',
      }}
      onClick={() => openFile(node.fileId)}
      onContextMenu={(e) => onContext(e, file.name)}
      onMouseEnter={(e) => {
        if (!active) e.currentTarget.style.background = 'var(--hover)';
      }}
      onMouseLeave={(e) => {
        if (!active) e.currentTarget.style.background = 'transparent';
      }}
    >
      <FileIcon name={file.name} />
      <span className="ml-1.5" style={{ color: 'var(--text-primary)' }}>
        {file.name}
      </span>
    </div>
  );
}

function ExplorerView() {
  const [menu, setMenu] = useState<ContextMenu | null>(null);
  const newFile = useStore((s) => s.newFile);
  const showToast = useStore((s) => s.showToast);

  useEffect(() => {
    const close = () => setMenu(null);
    if (menu) {
      document.addEventListener('click', close);
      return () => document.removeEventListener('click', close);
    }
  }, [menu]);

  const onContext = (e: React.MouseEvent, name: string) => {
    e.preventDefault();
    e.stopPropagation();
    setMenu({ x: e.clientX, y: e.clientY, target: name });
  };

  const menuItems = [
    { label: 'New File', action: () => newFile() },
    { label: 'New Folder', action: () => showToast('New Folder') },
    { label: 'Rename', action: () => showToast(`Rename ${menu?.target}`) },
    { label: 'Delete', action: () => showToast(`Delete ${menu?.target}`) },
  ];

  return (
    <div className="flex flex-col h-full">
      <SidebarHeader title="Explorer" />
      <div
        className="flex items-center justify-between px-2 h-[22px] cursor-pointer no-select"
        onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--hover)')}
        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
      >
        <span className="text-[11px] font-bold uppercase" style={{ color: 'var(--text-primary)' }}>
          my-app
        </span>
        <div className="flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
          <Plus size={15} className="cursor-pointer" onClick={() => newFile()} />
          <RefreshCw size={13} className="cursor-pointer" onClick={() => showToast('Refreshed')} />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto overflow-x-hidden pb-2 text-[13px]">
        {fileTree.map((node, i) => (
          <TreeItem key={i} node={node} depth={0} onContext={onContext} />
        ))}
      </div>

      {menu && (
        <div
          className="fixed z-50 min-w-[180px] py-1 shadow-2xl rounded-sm"
          style={{
            left: menu.x,
            top: menu.y,
            background: 'var(--dropdown-bg)',
            border: '1px solid var(--dropdown-border)',
          }}
        >
          {menuItems.map((item, i) => (
            <button
              key={i}
              className="block w-full px-3 py-1 text-left text-[13px]"
              style={{ color: 'var(--text-primary)' }}
              onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--accent)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              onClick={item.action}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function SearchView() {
  const [query, setQuery] = useState('count');
  const [showReplace, setShowReplace] = useState(false);
  const toggles = [
    { icon: CaseSensitive, label: 'Match Case' },
    { icon: WholeWord, label: 'Match Whole Word' },
    { icon: Regex, label: 'Use Regular Expression' },
  ];
  const [active, setActive] = useState<boolean[]>([false, false, false]);

  const results = [
    { file: 'App.tsx', matches: ['  const [count, setCount] = useState(0);', '        Count: {count}'] },
    { file: 'index.tsx', matches: [] },
  ].filter((r) => query && r.matches.length);

  return (
    <div className="flex flex-col h-full">
      <SidebarHeader title="Search" />
      <div className="px-3 flex gap-1 items-start">
        <button
          className="mt-1.5"
          style={{ color: 'var(--text-muted)' }}
          onClick={() => setShowReplace(!showReplace)}
          title="Toggle Replace"
        >
          {showReplace ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        </button>
        <div className="flex-1 flex flex-col gap-1.5">
          <div
            className="flex items-center px-2 py-1 rounded-sm"
            style={{ background: 'var(--bg-editor)', border: '1px solid var(--border)' }}
          >
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              className="flex-1 bg-transparent outline-none text-[13px]"
              style={{ color: 'var(--text-primary)' }}
            />
            {toggles.map(({ icon: Icon, label }, i) => (
              <button
                key={i}
                title={label}
                className="ml-0.5 p-0.5 rounded-sm"
                style={{
                  color: active[i] ? '#ffffff' : 'var(--text-muted)',
                  background: active[i] ? 'var(--accent)' : 'transparent',
                }}
                onClick={() =>
                  setActive((a) => a.map((v, idx) => (idx === i ? !v : v)))
                }
              >
                <Icon size={14} />
              </button>
            ))}
          </div>
          {showReplace && (
            <div
              className="flex items-center px-2 py-1 rounded-sm"
              style={{ background: 'var(--bg-editor)', border: '1px solid var(--border)' }}
            >
              <input
                placeholder="Replace"
                className="flex-1 bg-transparent outline-none text-[13px]"
                style={{ color: 'var(--text-primary)' }}
              />
              <Replace size={14} style={{ color: 'var(--text-muted)' }} />
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto mt-2 text-[13px]">
        {results.map((r) => (
          <div key={r.file}>
            <div className="flex items-center gap-1.5 px-3 py-0.5">
              <ChevronDown size={16} style={{ color: 'var(--text-muted)' }} />
              <FileIcon name={r.file} />
              <span style={{ color: 'var(--text-primary)' }}>{r.file}</span>
              <span
                className="ml-auto text-[11px] px-1.5 rounded-full"
                style={{ background: 'var(--accent)', color: '#fff' }}
              >
                {r.matches.length}
              </span>
            </div>
            {r.matches.map((m, i) => (
              <div
                key={i}
                className="pl-10 pr-3 py-0.5 truncate cursor-pointer"
                style={{ color: 'var(--text-muted)' }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--hover)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                {m.trim()}
              </div>
            ))}
          </div>
        ))}
        {!results.length && (
          <p className="px-4 py-2" style={{ color: 'var(--text-muted)' }}>
            No results found.
          </p>
        )}
      </div>
    </div>
  );
}

function SourceControlView() {
  const showToast = useStore((s) => s.showToast);
  const [message, setMessage] = useState('');
  const [staged, setStaged] = useState<string[]>([]);
  const changes = [
    { file: 'App.tsx', path: 'src', badge: 'M', color: 'var(--warning)' },
    { file: 'styles.css', path: 'src', badge: 'M', color: 'var(--warning)' },
    { file: 'README.md', path: '', badge: 'U', color: 'var(--syn-type)' },
  ];
  const unstaged = changes.filter((c) => !staged.includes(c.file));
  const stagedList = changes.filter((c) => staged.includes(c.file));

  const Row = ({
    c,
    isStaged,
  }: {
    c: (typeof changes)[number];
    isStaged: boolean;
  }) => (
    <div
      className="group flex items-center h-[22px] px-3 cursor-pointer"
      onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--hover)')}
      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
    >
      <FileIcon name={c.file} />
      <span className="ml-1.5" style={{ color: 'var(--text-primary)' }}>
        {c.file}
      </span>
      {c.path && (
        <span className="ml-1.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
          {c.path}
        </span>
      )}
      <button
        className="ml-auto opacity-0 group-hover:opacity-100"
        title={isStaged ? 'Unstage' : 'Stage'}
        style={{ color: 'var(--text-muted)' }}
        onClick={() =>
          setStaged((s) =>
            isStaged ? s.filter((f) => f !== c.file) : [...s, c.file]
          )
        }
      >
        {isStaged ? <Minus size={15} /> : <Plus size={15} />}
      </button>
      <span className="ml-1.5 font-bold w-3 text-center" style={{ color: c.color }}>
        {c.badge}
      </span>
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      <SidebarHeader title="Source Control" />
      <div className="px-3">
        <input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Message (Ctrl+Enter to commit on 'main')"
          className="w-full px-2 py-1.5 rounded-sm outline-none text-[13px]"
          style={{
            background: 'var(--bg-editor)',
            border: '1px solid var(--border)',
            color: 'var(--text-primary)',
          }}
        />
        <button
          className="mt-1.5 w-full flex items-center justify-center gap-1.5 py-1 rounded-sm text-[13px] text-white disabled:opacity-50"
          style={{ background: 'var(--accent)' }}
          disabled={!message || !stagedList.length}
          onClick={() => {
            showToast(`Committed ${stagedList.length} file(s)`);
            setStaged([]);
            setMessage('');
          }}
        >
          <GitCommitHorizontal size={15} /> Commit
        </button>
      </div>

      <div className="flex-1 overflow-y-auto mt-3 text-[13px]">
        {stagedList.length > 0 && (
          <>
            <div className="px-3 py-0.5 text-[11px] font-semibold uppercase flex items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
              <Check size={14} /> Staged Changes
              <span className="ml-auto">{stagedList.length}</span>
            </div>
            {stagedList.map((c) => (
              <Row key={c.file} c={c} isStaged />
            ))}
          </>
        )}
        <div className="px-3 py-0.5 mt-1 text-[11px] font-semibold uppercase flex items-center" style={{ color: 'var(--text-muted)' }}>
          Changes
          <span className="ml-auto">{unstaged.length}</span>
        </div>
        {unstaged.map((c) => (
          <Row key={c.file} c={c} isStaged={false} />
        ))}
      </div>
    </div>
  );
}

function PlaceholderView({ title, message }: { title: string; message: string }) {
  return (
    <div className="flex flex-col h-full">
      <SidebarHeader title={title} />
      <p className="px-4 py-3 text-[13px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
        {message}
      </p>
    </div>
  );
}

export default function Sidebar() {
  const activeView = useStore((s) => s.activeView);

  return (
    <div className="h-full w-full overflow-hidden" style={{ background: 'var(--bg-sidebar)' }}>
      {activeView === 'explorer' && <ExplorerView />}
      {activeView === 'search' && <SearchView />}
      {activeView === 'scm' && <SourceControlView />}
      {activeView === 'run' && (
        <PlaceholderView
          title="Run and Debug"
          message="To customize Run and Debug create a launch.json file. Press F5 to start a debugging session."
        />
      )}
      {activeView === 'extensions' && (
        <PlaceholderView
          title="Extensions"
          message="Search the Marketplace for extensions. Recommended: Prettier, ESLint, GitLens, Tailwind CSS IntelliSense."
        />
      )}
    </div>
  );
}
