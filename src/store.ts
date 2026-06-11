import { create } from 'zustand';
import { files as initialFiles, type FileNode, type Language } from './data/files';

export type ActivityView = 'explorer' | 'search' | 'scm' | 'run' | 'extensions';
export type PanelTab = 'terminal' | 'problems' | 'output' | 'debug';
export type Theme = 'dark' | 'light';

interface IdeState {
  theme: Theme;

  activeView: ActivityView;
  sidebarOpen: boolean;
  sidebarWidth: number;

  panelOpen: boolean;
  panelHeight: number;
  panelTab: PanelTab;

  rightPanelOpen: boolean;

  fileContents: Record<string, FileNode>;
  openTabs: string[];
  activeTab: string | null;
  modified: Set<string>;
  splitView: boolean;

  activeLine: number;
  activeCol: number;

  commandPaletteOpen: boolean;
  toast: string | null;
  untitledCounter: number;

  // actions
  setActiveView: (v: ActivityView) => void;
  toggleSidebar: () => void;
  setSidebarWidth: (w: number) => void;

  togglePanel: (open?: boolean) => void;
  setPanelHeight: (h: number) => void;
  setPanelTab: (t: PanelTab) => void;

  toggleRightPanel: () => void;

  openFile: (id: string) => void;
  closeTab: (id: string) => void;
  setActiveTab: (id: string) => void;
  newFile: () => void;
  markModified: (id: string, value: boolean) => void;
  saveActive: () => void;

  setCursor: (line: number, col: number) => void;

  toggleCommandPalette: (open?: boolean) => void;
  toggleSplit: () => void;
  toggleTheme: () => void;
  setTheme: (t: Theme) => void;
  showToast: (msg: string) => void;
  clearToast: () => void;
}

export const useStore = create<IdeState>((set) => ({
  theme: 'dark',

  activeView: 'explorer',
  sidebarOpen: true,
  sidebarWidth: 240,

  panelOpen: true,
  panelHeight: 220,
  panelTab: 'terminal',

  rightPanelOpen: true,

  fileContents: { ...initialFiles },
  openTabs: ['index.tsx', 'App.tsx'],
  activeTab: 'index.tsx',
  modified: new Set<string>(['App.tsx']),
  splitView: false,

  activeLine: 1,
  activeCol: 1,

  commandPaletteOpen: false,
  toast: null,
  untitledCounter: 0,

  setActiveView: (v) =>
    set((s) => {
      if (s.activeView === v && s.sidebarOpen) {
        return { sidebarOpen: false };
      }
      return { activeView: v, sidebarOpen: true };
    }),

  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSidebarWidth: (w) => set({ sidebarWidth: Math.max(170, Math.min(500, w)) }),

  togglePanel: (open) =>
    set((s) => ({ panelOpen: open === undefined ? !s.panelOpen : open })),
  setPanelHeight: (h) => set({ panelHeight: Math.max(100, Math.min(560, h)) }),
  setPanelTab: (t) => set({ panelTab: t, panelOpen: true }),

  toggleRightPanel: () => set((s) => ({ rightPanelOpen: !s.rightPanelOpen })),

  openFile: (id) =>
    set((s) => {
      const openTabs = s.openTabs.includes(id) ? s.openTabs : [...s.openTabs, id];
      return { openTabs, activeTab: id, activeLine: 1, activeCol: 1 };
    }),

  closeTab: (id) =>
    set((s) => {
      const idx = s.openTabs.indexOf(id);
      const openTabs = s.openTabs.filter((t) => t !== id);
      let activeTab = s.activeTab;
      if (s.activeTab === id) {
        activeTab = openTabs[idx - 1] ?? openTabs[idx] ?? openTabs[openTabs.length - 1] ?? null;
      }
      const modified = new Set(s.modified);
      modified.delete(id);
      return { openTabs, activeTab, modified };
    }),

  setActiveTab: (id) => set({ activeTab: id, activeLine: 1, activeCol: 1 }),

  newFile: () =>
    set((s) => {
      const counter = s.untitledCounter + 1;
      const id = `Untitled-${counter}`;
      const file: FileNode = {
        id,
        name: id,
        path: id,
        language: 'ts' as Language,
        content: '',
      };
      return {
        fileContents: { ...s.fileContents, [id]: file },
        openTabs: [...s.openTabs, id],
        activeTab: id,
        untitledCounter: counter,
        modified: new Set(s.modified).add(id),
        activeLine: 1,
        activeCol: 1,
      };
    }),

  markModified: (id, value) =>
    set((s) => {
      const modified = new Set(s.modified);
      if (value) modified.add(id);
      else modified.delete(id);
      return { modified };
    }),

  saveActive: () =>
    set((s) => {
      if (!s.activeTab) return {};
      const modified = new Set(s.modified);
      modified.delete(s.activeTab);
      const name = s.fileContents[s.activeTab]?.name ?? s.activeTab;
      return { modified, toast: `Saved ${name}` };
    }),

  setCursor: (line, col) => set({ activeLine: line, activeCol: col }),

  toggleCommandPalette: (open) =>
    set((s) => ({
      commandPaletteOpen: open === undefined ? !s.commandPaletteOpen : open,
    })),

  toggleSplit: () => set((s) => ({ splitView: !s.splitView })),

  toggleTheme: () =>
    set((s) => {
      const theme = s.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', theme);
      return { theme };
    }),

  setTheme: (t) => {
    document.documentElement.setAttribute('data-theme', t);
    set({ theme: t });
  },

  showToast: (msg) => set({ toast: msg }),
  clearToast: () => set({ toast: null }),
}));
