import { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  File,
  Folder,
  FolderOpen,
  MoreHorizontal,
} from 'lucide-react';
import type { FileNode, SidebarView } from '../types';

interface SidebarProps {
  view: SidebarView;
  fileTree: FileNode[];
  onFileClick: (path: string) => void;
  onContextMenu: (e: React.MouseEvent, node: FileNode) => void;
}

function FileTreeItem({
  node,
  depth,
  onFileClick,
  onContextMenu,
}: {
  node: FileNode;
  depth: number;
  onFileClick: (path: string) => void;
  onContextMenu: (e: React.MouseEvent, node: FileNode) => void;
}) {
  const [expanded, setExpanded] = useState(true);

  if (node.type === 'folder') {
    return (
      <div>
        <button
          type="button"
          className="flex w-full items-center gap-0.5 py-0.5 text-xs text-ide-text hover:bg-white/5"
          style={{ paddingLeft: depth * 12 + 4 }}
          onClick={() => setExpanded(!expanded)}
          onContextMenu={(e) => onContextMenu(e, node)}
        >
          {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          {expanded ? <FolderOpen size={14} className="text-ide-type shrink-0" /> : <Folder size={14} className="text-ide-type shrink-0" />}
          <span className="truncate">{node.name}</span>
        </button>
        {expanded && node.children?.map((child) => (
          <FileTreeItem
            key={child.path}
            node={child}
            depth={depth + 1}
            onFileClick={onFileClick}
            onContextMenu={onContextMenu}
          />
        ))}
      </div>
    );
  }

  return (
    <button
      type="button"
      className="flex w-full items-center gap-1.5 py-0.5 text-xs text-ide-text hover:bg-white/5"
      style={{ paddingLeft: depth * 12 + 20 }}
      onClick={() => onFileClick(node.path)}
      onContextMenu={(e) => onContextMenu(e, node)}
    >
      <File size={14} className="text-ide-muted shrink-0" />
      <span className="truncate">{node.name}</span>
    </button>
  );
}

function ExplorerView({ fileTree, onFileClick, onContextMenu }: Omit<SidebarProps, 'view'>) {
  return (
    <div className="flex-1 overflow-auto py-1">
      {fileTree.map((node) => (
        <FileTreeItem
          key={node.path}
          node={node}
          depth={0}
          onFileClick={onFileClick}
          onContextMenu={onContextMenu}
        />
      ))}
    </div>
  );
}

function SearchView() {
  const [query, setQuery] = useState('useState');
  const results = [
    { file: 'App.tsx', line: 9, text: 'const [count, setCount] = useState(0);' },
    { file: 'App.tsx', line: 1, text: "import React, { useState } from 'react';" },
  ];

  return (
    <div className="flex flex-col h-full p-2 gap-2">
      <input
        type="text"
        placeholder="Search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full bg-ide-editor border border-ide-border px-2 py-1 text-xs text-ide-text outline-none focus:border-ide-accent"
      />
      <input
        type="text"
        placeholder="Replace"
        className="w-full bg-ide-editor border border-ide-border px-2 py-1 text-xs text-ide-text outline-none focus:border-ide-accent"
      />
      <div className="flex gap-2 text-ide-muted">
        {['Aa', 'ab', '.*'].map((t) => (
          <button key={t} type="button" className="text-[10px] px-1.5 py-0.5 border border-ide-border hover:bg-white/5">
            {t}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-auto">
        <div className="text-[10px] text-ide-muted mb-1">{results.length} results</div>
        {results.map((r, i) => (
          <button
            key={i}
            type="button"
            className="block w-full text-left p-1.5 hover:bg-white/5"
          >
            <div className="text-xs text-ide-text">{r.file}:{r.line}</div>
            <div className="text-[11px] text-ide-muted truncate font-mono">{r.text}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

function SourceControlView() {
  const changes = [
    { file: 'src/App.tsx', status: 'M' },
    { file: 'src/styles.css', status: 'M' },
    { file: 'src/utils.ts', status: 'U' },
  ];

  return (
    <div className="flex flex-col h-full p-2 gap-2">
      <div className="flex gap-1">
        <button type="button" className="flex-1 text-[10px] py-1 bg-ide-accent/20 text-ide-text hover:bg-ide-accent/30">
          Stage All
        </button>
        <button type="button" className="flex-1 text-[10px] py-1 bg-white/5 text-ide-text hover:bg-white/10">
          Unstage All
        </button>
      </div>
      <div className="text-[10px] uppercase text-ide-muted tracking-wide">Changes</div>
      <div className="flex-1 overflow-auto">
        {changes.map((c) => (
          <div key={c.file} className="flex items-center gap-2 py-1 text-xs hover:bg-white/5 px-1">
            <span className={c.status === 'U' ? 'text-ide-accent' : 'text-ide-warning'}>{c.status}</span>
            <span className="text-ide-text truncate">{c.file}</span>
          </div>
        ))}
      </div>
      <textarea
        placeholder="Message (Ctrl+Enter to commit)"
        className="w-full h-16 bg-ide-editor border border-ide-border p-2 text-xs text-ide-text resize-none outline-none"
      />
      <button type="button" className="w-full py-1.5 text-xs bg-ide-accent text-white hover:bg-ide-accent/80">
        Commit
      </button>
    </div>
  );
}

function PlaceholderView({ title }: { title: string }) {
  return (
    <div className="flex flex-1 items-center justify-center text-xs text-ide-muted p-4 text-center">
      {title} — coming soon
    </div>
  );
}

const VIEW_TITLES: Record<SidebarView, string> = {
  explorer: 'EXPLORER',
  search: 'SEARCH',
  scm: 'SOURCE CONTROL',
  run: 'RUN AND DEBUG',
  extensions: 'EXTENSIONS',
};

export function Sidebar({ view, fileTree, onFileClick, onContextMenu }: SidebarProps) {
  return (
    <div className="flex h-full flex-col bg-ide-sidebar">
      <div className="flex h-[35px] shrink-0 items-center justify-between px-3 text-[11px] font-semibold uppercase tracking-wide text-ide-muted">
        <span>{VIEW_TITLES[view]}</span>
        <button type="button" className="text-ide-muted hover:text-ide-text">
          <MoreHorizontal size={16} />
        </button>
      </div>
      {view === 'explorer' && (
        <ExplorerView fileTree={fileTree} onFileClick={onFileClick} onContextMenu={onContextMenu} />
      )}
      {view === 'search' && <SearchView />}
      {view === 'scm' && <SourceControlView />}
      {view === 'run' && <PlaceholderView title="Run and Debug" />}
      {view === 'extensions' && <PlaceholderView title="Extensions" />}
    </div>
  );
}
