import type { FileNode } from '../types';

export const FILE_CONTENTS: Record<string, string> = {
  'my-app/src/index.tsx': `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);`,
  'my-app/src/App.tsx': `import React, { useState } from 'react';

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

export default App;`,
  'my-app/src/styles.css': `/* Global styles */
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
}`,
  'my-app/package.json': `{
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
}`,
};

export const FILE_TREE: FileNode[] = [
  {
    name: 'my-app',
    type: 'folder',
    path: 'my-app',
    children: [
      {
        name: 'src',
        type: 'folder',
        path: 'my-app/src',
        children: [
          { name: 'index.tsx', type: 'file', path: 'my-app/src/index.tsx' },
          { name: 'App.tsx', type: 'file', path: 'my-app/src/App.tsx' },
          { name: 'styles.css', type: 'file', path: 'my-app/src/styles.css' },
        ],
      },
      {
        name: 'public',
        type: 'folder',
        path: 'my-app/public',
        children: [],
      },
      { name: 'package.json', type: 'file', path: 'my-app/package.json' },
    ],
  },
];

export function getLanguageFromPath(path: string): string {
  if (path.endsWith('.tsx')) return 'TypeScript React';
  if (path.endsWith('.ts')) return 'TypeScript';
  if (path.endsWith('.css')) return 'CSS';
  if (path.endsWith('.json')) return 'JSON';
  if (path.endsWith('.js') || path.endsWith('.jsx')) return 'JavaScript';
  return 'Plain Text';
}

export function getFileName(path: string): string {
  return path.split('/').pop() ?? path;
}
