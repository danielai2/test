export type SidebarView = 'explorer' | 'search' | 'scm' | 'run' | 'extensions';
export type BottomPanelTab = 'terminal' | 'problems' | 'output' | 'debug';
export type Theme = 'dark' | 'light';

export interface FileNode {
  name: string;
  type: 'file' | 'folder';
  path: string;
  children?: FileNode[];
}

export interface OpenTab {
  path: string;
  modified: boolean;
}

export interface ContextMenuState {
  x: number;
  y: number;
  path: string;
  type: 'file' | 'folder';
}

export interface Command {
  id: string;
  label: string;
  action: () => void;
}
