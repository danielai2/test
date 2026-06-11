import { useMemo, useState } from 'react';
import {
  Blocks,
  CaseSensitive,
  ChevronDown,
  ChevronRight,
  Ellipsis,
  File,
  FileCode2,
  FileJson2,
  FileText,
  FilePlus,
  FolderPlus,
  Play,
  Plus,
  Regex,
  RotateCcw,
  WholeWord,
  X,
} from 'lucide-react';
import type { FileNode, SidebarView } from '../types';
import { Dropdown, DropdownItem, DropdownSeparator } from './Dropdown';

// ---------------------------------------------------------------------------
// File icons
// ---------------------------------------------------------------------------

export function FileIcon({ name, size = 16 }: { name: string; size?: number }) {
  if (name.endsWith('.tsx') || name.endsWith('.ts') || name.endsWith('.jsx') || name.endsWith('.js')) {
    return <FileCode2 size={size} style={{ color: '#519aba', flexShrink: 0 }} />;
  }
  if (name.endsWith('.css')) {
    return <FileCode2 size={size} style={{ color: '#c586c0', flexShrink: 0 }} />;
  }
  if (name.endsWith('.json')) {
    return <FileJson2 size={size} style={{ color: '#cbcb41', flexShrink: 0 }} />;
  }
  if (name.endsWith('.html')) {
    return <FileCode2 size={size} style={{ color: '#e37933', flexShrink: 0 }} />;
  }
  if (name.endsWith('.md')) {
    return <FileText size={size} style={{ color: '#519aba', flexShrink: 0 }} />;
  }
  return <File size={size} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />;
}

// ---------------------------------------------------------------------------
// Explorer
// ---------------------------------------------------------------------------

interface ExplorerProps {
  tree: FileNode;
  activeFileId: string | null;
  onOpenFile: (id: string) => void;
  onCreateNode: (parentId: string, name: string, type: 'file' | 'folder') => void;
  onRenameNode: (id: string, name: string) => void;
  onDeleteNode: (id: string) => void;
}

interface TreeContextMenu {
  x: number;
  y: number;
  node: FileNode;
}

function ExplorerView({
  tree,
  activeFileId,
  onOpenFile,
  onCreateNode,
  onRenameNode,
  onDeleteNode,
}: ExplorerProps) {
  const [expanded, setExpanded] = useState<Set<string>>(
    () => new Set([tree.id, ...(tree.children ?? []).filter((c) => c.type === 'folder').map((c) => c.id)])
  );
  const [contextMenu, setContextMenu] = useState<TreeContextMenu | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [pendingNew, setPendingNew] = useState<{ parentId: string; type: 'file' | 'folder' } | null>(null);
  const [draft, setDraft] = useState('');

  const toggleFolder = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const beginNew = (parentId: string, type: 'file' | 'folder') => {
    setExpanded((prev) => new Set(prev).add(parentId));
    setPendingNew({ parentId, type });
    setDraft('');
    setContextMenu(null);
  };

  const commitNew = () => {
    if (pendingNew && draft.trim()) {
      onCreateNode(pendingNew.parentId, draft.trim(), pendingNew.type);
    }
    setPendingNew(null);
    setDraft('');
  };

  const commitRename = () => {
    if (renamingId && draft.trim()) {
      onRenameNode(renamingId, draft.trim());
    }
    setRenamingId(null);
    setDraft('');
  };

  const renderNode = (node: FileNode, depth: number): JSX.Element => {
    const isFolder = node.type === 'folder';
    const isExpanded = expanded.has(node.id);
    const indent = { paddingLeft: 8 + depth * 12 };

    if (renamingId === node.id) {
      return (
        <div key={node.id} className="tree-row tree-edit" style={indent}>
          {isFolder ? (
            isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />
          ) : (
            <FileIcon name={node.name} />
          )}
          <input
            autoFocus
            className="tree-input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitRename();
              if (e.key === 'Escape') {
                setRenamingId(null);
                setDraft('');
              }
            }}
          />
        </div>
      );
    }

    return (
      <div key={node.id}>
        <div
          className={`tree-row ${!isFolder && activeFileId === node.id ? 'active' : ''}`}
          style={indent}
          onClick={() => (isFolder ? toggleFolder(node.id) : onOpenFile(node.id))}
          onContextMenu={(e) => {
            e.preventDefault();
            setContextMenu({ x: e.clientX, y: e.clientY, node });
          }}
        >
          {isFolder ? (
            <>
              {isExpanded ? (
                <ChevronDown size={16} className="tree-chevron" />
              ) : (
                <ChevronRight size={16} className="tree-chevron" />
              )}
              <span className="tree-name">{node.name}</span>
            </>
          ) : (
            <>
              <FileIcon name={node.name} />
              <span className="tree-name">{node.name}</span>
            </>
          )}
        </div>
        {isFolder && isExpanded && (
          <div>
            {pendingNew?.parentId === node.id && (
              <div className="tree-row tree-edit" style={{ paddingLeft: 8 + (depth + 1) * 12 }}>
                {pendingNew.type === 'folder' ? (
                  <ChevronRight size={16} />
                ) : (
                  <FileIcon name={draft || 'file'} />
                )}
                <input
                  autoFocus
                  className="tree-input"
                  placeholder={pendingNew.type === 'file' ? 'filename' : 'folder name'}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onBlur={commitNew}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitNew();
                    if (e.key === 'Escape') {
                      setPendingNew(null);
                      setDraft('');
                    }
                  }}
                />
              </div>
            )}
            {(node.children ?? []).map((child) => renderNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="sidebar-view">
      <div className="sidebar-pane-title">EXPLORER</div>
      <div className="sidebar-section-header">
        <ChevronDown size={16} />
        <span className="sidebar-section-title">{tree.name.toUpperCase()}</span>
        <span className="sidebar-section-actions">
          <button title="New File…" onClick={() => beginNew(tree.id, 'file')}>
            <FilePlus size={15} />
          </button>
          <button title="New Folder…" onClick={() => beginNew(tree.id, 'folder')}>
            <FolderPlus size={15} />
          </button>
          <button title="Refresh Explorer">
            <RotateCcw size={14} />
          </button>
          <button title="More Actions…">
            <Ellipsis size={15} />
          </button>
        </span>
      </div>
      <div className="tree" onContextMenu={(e) => e.preventDefault()}>
        {renderNode(tree, 0)}
      </div>

      {contextMenu && (
        <Dropdown x={contextMenu.x} y={contextMenu.y} onClose={() => setContextMenu(null)} minWidth={180}>
          <DropdownItem
            label="New File…"
            onSelect={() =>
              beginNew(contextMenu.node.type === 'folder' ? contextMenu.node.id : parentIdOf(contextMenu.node.id), 'file')
            }
          />
          <DropdownItem
            label="New Folder…"
            onSelect={() =>
              beginNew(contextMenu.node.type === 'folder' ? contextMenu.node.id : parentIdOf(contextMenu.node.id), 'folder')
            }
          />
          <DropdownSeparator />
          <DropdownItem
            label="Rename…"
            shortcut="F2"
            disabled={contextMenu.node.id === tree.id}
            onSelect={() => {
              setDraft(contextMenu.node.name);
              setRenamingId(contextMenu.node.id);
              setContextMenu(null);
            }}
          />
          <DropdownItem
            label="Delete"
            shortcut="Del"
            disabled={contextMenu.node.id === tree.id}
            onSelect={() => {
              onDeleteNode(contextMenu.node.id);
              setContextMenu(null);
            }}
          />
        </Dropdown>
      )}
    </div>
  );
}

function parentIdOf(id: string): string {
  const idx = id.lastIndexOf('/');
  return idx === -1 ? id : id.slice(0, idx);
}

// ---------------------------------------------------------------------------
// Search
// ---------------------------------------------------------------------------

interface SearchProps {
  contents: Record<string, string>;
  fileNames: Record<string, string>;
  onGoToLine: (fileId: string, line: number) => void;
}

interface SearchHit {
  fileId: string;
  line: number;
  text: string;
}

function SearchView({ contents, fileNames, onGoToLine }: SearchProps) {
  const [query, setQuery] = useState('');
  const [replace, setReplace] = useState('');
  const [matchCase, setMatchCase] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);
  const [useRegex, setUseRegex] = useState(false);

  const results = useMemo(() => {
    if (!query) return new Map<string, SearchHit[]>();
    let re: RegExp;
    try {
      const source = useRegex ? query : query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const pattern = wholeWord ? `\\b(?:${source})\\b` : source;
      re = new RegExp(pattern, matchCase ? '' : 'i');
    } catch {
      return new Map<string, SearchHit[]>();
    }
    const map = new Map<string, SearchHit[]>();
    for (const [fileId, content] of Object.entries(contents)) {
      const hits: SearchHit[] = [];
      content.split('\n').forEach((lineText, i) => {
        if (re.test(lineText)) {
          hits.push({ fileId, line: i + 1, text: lineText.trim() });
        }
      });
      if (hits.length > 0) map.set(fileId, hits);
    }
    return map;
  }, [query, matchCase, wholeWord, useRegex, contents]);

  const totalHits = [...results.values()].reduce((n, hits) => n + hits.length, 0);

  return (
    <div className="sidebar-view">
      <div className="sidebar-pane-title">SEARCH</div>
      <div className="search-form">
        <input
          className="sidebar-input"
          placeholder="Search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="search-toggles">
          <button
            className={matchCase ? 'on' : ''}
            title="Match Case"
            onClick={() => setMatchCase((v) => !v)}
          >
            <CaseSensitive size={15} />
          </button>
          <button
            className={wholeWord ? 'on' : ''}
            title="Match Whole Word"
            onClick={() => setWholeWord((v) => !v)}
          >
            <WholeWord size={15} />
          </button>
          <button
            className={useRegex ? 'on' : ''}
            title="Use Regular Expression"
            onClick={() => setUseRegex((v) => !v)}
          >
            <Regex size={15} />
          </button>
        </div>
        <input
          className="sidebar-input"
          placeholder="Replace"
          value={replace}
          onChange={(e) => setReplace(e.target.value)}
        />
      </div>
      <div className="search-results">
        {query && (
          <div className="search-summary">
            {totalHits} result{totalHits === 1 ? '' : 's'} in {results.size} file
            {results.size === 1 ? '' : 's'}
          </div>
        )}
        {[...results.entries()].map(([fileId, hits]) => (
          <div key={fileId} className="search-file">
            <div className="search-file-header">
              <ChevronDown size={14} />
              <FileIcon name={fileNames[fileId] ?? fileId} size={14} />
              <span className="search-file-name">{fileNames[fileId] ?? fileId}</span>
              <span className="search-file-count">{hits.length}</span>
            </div>
            {hits.map((hit) => (
              <button
                key={`${hit.fileId}:${hit.line}`}
                className="search-hit"
                onClick={() => onGoToLine(hit.fileId, hit.line)}
              >
                <span className="search-hit-text">{hit.text}</span>
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Source Control
// ---------------------------------------------------------------------------

interface ScmFile {
  fileId: string;
  name: string;
  status: 'M' | 'U';
}

interface ScmProps {
  onOpenFile: (id: string) => void;
  onToast: (message: string) => void;
}

function SourceControlView({ onOpenFile, onToast }: ScmProps) {
  const [message, setMessage] = useState('');
  const [staged, setStaged] = useState<ScmFile[]>([]);
  const [changes, setChanges] = useState<ScmFile[]>([
    { fileId: 'my-app/src/App.tsx', name: 'App.tsx', status: 'M' },
    { fileId: 'my-app/src/styles.css', name: 'styles.css', status: 'M' },
    { fileId: 'my-app/public/index.html', name: 'index.html', status: 'U' },
  ]);

  const stage = (file: ScmFile) => {
    setChanges((prev) => prev.filter((f) => f.fileId !== file.fileId));
    setStaged((prev) => [...prev, file]);
  };
  const unstage = (file: ScmFile) => {
    setStaged((prev) => prev.filter((f) => f.fileId !== file.fileId));
    setChanges((prev) => [...prev, file]);
  };

  const commit = () => {
    if (!message.trim()) {
      onToast('Please provide a commit message');
      return;
    }
    if (staged.length === 0) {
      onToast('No staged changes to commit');
      return;
    }
    onToast(`Committed ${staged.length} file${staged.length === 1 ? '' : 's'}: "${message.trim()}"`);
    setStaged([]);
    setMessage('');
  };

  const renderRow = (file: ScmFile, isStaged: boolean) => (
    <div key={file.fileId} className="scm-row" onClick={() => onOpenFile(file.fileId)}>
      <FileIcon name={file.name} size={14} />
      <span className="scm-name">{file.name}</span>
      <button
        className="scm-action"
        title={isStaged ? 'Unstage Changes' : 'Stage Changes'}
        onClick={(e) => {
          e.stopPropagation();
          isStaged ? unstage(file) : stage(file);
        }}
      >
        {isStaged ? <X size={13} /> : <Plus size={13} />}
      </button>
      <span className={`scm-badge scm-${file.status}`}>{file.status}</span>
    </div>
  );

  return (
    <div className="sidebar-view">
      <div className="sidebar-pane-title">SOURCE CONTROL</div>
      <div className="scm-commit">
        <input
          className="sidebar-input"
          placeholder='Message (Ctrl+Enter to commit on "main")'
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && e.ctrlKey) commit();
          }}
        />
        <button className="scm-commit-button" onClick={commit}>
          Commit
        </button>
      </div>
      {staged.length > 0 && (
        <>
          <div className="scm-section">
            STAGED CHANGES <span className="scm-count">{staged.length}</span>
          </div>
          {staged.map((f) => renderRow(f, true))}
        </>
      )}
      <div className="scm-section">
        CHANGES <span className="scm-count">{changes.length}</span>
      </div>
      {changes.map((f) => renderRow(f, false))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Run & Debug
// ---------------------------------------------------------------------------

function DebugView({ onCommand }: { onCommand: (cmd: string) => void }) {
  return (
    <div className="sidebar-view">
      <div className="sidebar-pane-title">RUN AND DEBUG</div>
      <div className="debug-body">
        <button className="debug-run-button" onClick={() => onCommand('run.startDebugging')}>
          <Play size={14} fill="currentColor" />
          Run and Debug
        </button>
        <p className="debug-hint">
          To customize Run and Debug, <a onClick={() => onCommand('misc.settings')}>create a launch.json file</a>.
        </p>
        <div className="scm-section">WATCH</div>
        <div className="debug-watch-row">
          <span className="debug-watch-name">count</span>
          <span className="debug-watch-value">0</span>
        </div>
        <div className="debug-watch-row">
          <span className="debug-watch-name">props.title</span>
          <span className="debug-watch-value">"Hello, Daniel IDE"</span>
        </div>
        <div className="scm-section">BREAKPOINTS</div>
        <div className="debug-breakpoint-row">
          <span className="debug-breakpoint-dot" />
          App.tsx <span className="debug-breakpoint-line">:9</span>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Extensions
// ---------------------------------------------------------------------------

const EXTENSIONS = [
  { name: 'Prettier — Code formatter', publisher: 'Prettier', installs: '38.2M', installed: true },
  { name: 'ESLint', publisher: 'Microsoft', installs: '31.7M', installed: true },
  { name: 'GitLens — Git supercharged', publisher: 'GitKraken', installs: '28.4M', installed: false },
  { name: 'One Dark Pro', publisher: 'binaryify', installs: '9.1M', installed: true },
  { name: 'Tailwind CSS IntelliSense', publisher: 'Tailwind Labs', installs: '7.8M', installed: false },
];

function ExtensionsView({ onToast }: { onToast: (message: string) => void }) {
  const [query, setQuery] = useState('');
  const list = EXTENSIONS.filter((e) => e.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="sidebar-view">
      <div className="sidebar-pane-title">EXTENSIONS</div>
      <div className="search-form">
        <input
          className="sidebar-input"
          placeholder="Search Extensions in Marketplace"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <div className="extensions-list">
        {list.map((ext) => (
          <div key={ext.name} className="extension-row">
            <div className="extension-icon">
              <Blocks size={26} strokeWidth={1.2} />
            </div>
            <div className="extension-info">
              <div className="extension-name">{ext.name}</div>
              <div className="extension-meta">
                {ext.publisher} · {ext.installs} installs
              </div>
            </div>
            {ext.installed ? (
              <span className="extension-installed">Installed</span>
            ) : (
              <button className="extension-install" onClick={() => onToast(`Installing '${ext.name}'…`)}>
                Install
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sidebar shell
// ---------------------------------------------------------------------------

interface SidebarProps {
  view: SidebarView;
  tree: FileNode;
  contents: Record<string, string>;
  fileNames: Record<string, string>;
  activeFileId: string | null;
  onOpenFile: (id: string) => void;
  onGoToLine: (fileId: string, line: number) => void;
  onCreateNode: (parentId: string, name: string, type: 'file' | 'folder') => void;
  onRenameNode: (id: string, name: string) => void;
  onDeleteNode: (id: string) => void;
  onCommand: (command: string) => void;
  onToast: (message: string) => void;
}

export function Sidebar(props: SidebarProps) {
  switch (props.view) {
    case 'explorer':
      return (
        <ExplorerView
          tree={props.tree}
          activeFileId={props.activeFileId}
          onOpenFile={props.onOpenFile}
          onCreateNode={props.onCreateNode}
          onRenameNode={props.onRenameNode}
          onDeleteNode={props.onDeleteNode}
        />
      );
    case 'search':
      return <SearchView contents={props.contents} fileNames={props.fileNames} onGoToLine={props.onGoToLine} />;
    case 'scm':
      return <SourceControlView onOpenFile={props.onOpenFile} onToast={props.onToast} />;
    case 'debug':
      return <DebugView onCommand={props.onCommand} />;
    case 'extensions':
      return <ExtensionsView onToast={props.onToast} />;
    default:
      return null;
  }
}
