export type Theme = 'dark' | 'light';

export type SidebarView = 'explorer' | 'search' | 'scm' | 'debug' | 'extensions';

export type PanelTab = 'terminal' | 'problems' | 'output' | 'debug';

export type Language = 'tsx' | 'css' | 'json' | 'html' | 'markdown' | 'plaintext';

export interface FileNode {
  id: string;
  name: string;
  type: 'file' | 'folder';
  children?: FileNode[];
}

export interface CursorPos {
  line: number;
  col: number;
}

export interface EditorGroupState {
  tabs: string[];
  active: string | null;
}

export interface TerminalEntry {
  kind: 'input' | 'output';
  text: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

export interface Problem {
  severity: 'error' | 'warning';
  message: string;
  fileId: string;
  fileName: string;
  line: number;
  col: number;
  code: string;
}

export interface ToastItem {
  id: number;
  message: string;
}

export interface RevealRequest {
  fileId: string;
  line: number;
  nonce: number;
}

export interface MenuItemSpec {
  label: string;
  shortcut?: string;
  command?: string;
  disabled?: boolean;
}

export type MenuEntry = MenuItemSpec | 'separator';

export interface MenuSpec {
  label: string;
  items: MenuEntry[];
}

export type TokenType =
  | 'keyword'
  | 'string'
  | 'comment'
  | 'function'
  | 'type'
  | 'number'
  | 'variable'
  | 'tag'
  | 'attribute'
  | 'property'
  | 'selector'
  | 'punct'
  | 'text';

export interface Token {
  text: string;
  type: TokenType;
}
