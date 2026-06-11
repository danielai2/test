export type Language = 'tsx' | 'css' | 'json' | 'ts';

export interface FileNode {
  id: string;
  name: string;
  path: string;
  language: Language;
  content: string;
}

export interface FolderNode {
  type: 'folder';
  name: string;
  children: TreeNode[];
}

export interface FileLeaf {
  type: 'file';
  fileId: string;
}

export type TreeNode = FolderNode | FileLeaf;

export const files: Record<string, FileNode> = {
  'index.tsx': {
    id: 'index.tsx',
    name: 'index.tsx',
    path: 'my-app/src/index.tsx',
    language: 'tsx',
    content: `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  <React.StrictMode>
    <App title="Daniel IDE" />
  </React.StrictMode>
);
`,
  },
  'App.tsx': {
    id: 'App.tsx',
    name: 'App.tsx',
    path: 'my-app/src/App.tsx',
    language: 'tsx',
    content: `import React, { useState } from 'react';

interface Props {
  title: string;
}

const App: React.FC<Props> = ({ title }) => {
  const [count, setCount] = useState(0);

  return (
    <div className="container">
      <h1>{title}</h1>
      <button onClick={() => setCount(c => c + 1)}>
        Count: {count}
      </button>
    </div>
  );
};

export default App;
`,
  },
  'styles.css': {
    id: 'styles.css',
    name: 'styles.css',
    path: 'my-app/src/styles.css',
    language: 'css',
    content: `/* Global styles */
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: -apple-system, sans-serif;
  background: #ffffff;
  color: #333333;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}
`,
  },
  'package.json': {
    id: 'package.json',
    name: 'package.json',
    path: 'my-app/package.json',
    language: 'json',
    content: `{
  "name": "my-app",
  "version": "1.0.0",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "typescript": "^5.0.0",
    "vite": "^5.0.0"
  }
}
`,
  },
};

export const fileTree: TreeNode[] = [
  {
    type: 'folder',
    name: 'my-app',
    children: [
      {
        type: 'folder',
        name: 'src',
        children: [
          { type: 'file', fileId: 'App.tsx' },
          { type: 'file', fileId: 'index.tsx' },
          { type: 'file', fileId: 'styles.css' },
        ],
      },
      {
        type: 'folder',
        name: 'public',
        children: [],
      },
      { type: 'file', fileId: 'package.json' },
    ],
  },
];
