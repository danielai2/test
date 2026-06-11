import type { FileNode, Language } from '../types';

export const INITIAL_TREE: FileNode = {
  id: 'my-app',
  name: 'my-app',
  type: 'folder',
  children: [
    {
      id: 'my-app/public',
      name: 'public',
      type: 'folder',
      children: [
        { id: 'my-app/public/index.html', name: 'index.html', type: 'file' },
      ],
    },
    {
      id: 'my-app/src',
      name: 'src',
      type: 'folder',
      children: [
        { id: 'my-app/src/App.tsx', name: 'App.tsx', type: 'file' },
        { id: 'my-app/src/index.tsx', name: 'index.tsx', type: 'file' },
        { id: 'my-app/src/styles.css', name: 'styles.css', type: 'file' },
      ],
    },
    { id: 'my-app/package.json', name: 'package.json', type: 'file' },
    { id: 'my-app/README.md', name: 'README.md', type: 'file' },
  ],
};

const INDEX_TSX = `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';

// Mount the application onto the #root element
const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

root.render(
  <React.StrictMode>
    <App title="Hello, Daniel IDE" />
  </React.StrictMode>
);
`;

const APP_TSX = `import React, { useState } from 'react';

interface Props {
  title: string;
}

const App: React.FC<Props> = ({ title }) => {
  const [count, setCount] = useState(0);

  // TODO: extract button into its own component
  return (
    <div className="container">
      <h1>{title}</h1>
      <p>You clicked the button {count} times.</p>
      <button onClick={() => setCount(c => c + 1)}>
        Count: {count}
      </button>
    </div>
  );
};

export default App;
`;

const STYLES_CSS = `/* Global styles */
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

button {
  padding: 0.5rem 1.25rem;
  border: 1px solid #007acc;
  border-radius: 4px;
  background: #007acc;
  color: #ffffff;
  cursor: pointer;
}

button:hover {
  background: #0062a3;
}
`;

const PACKAGE_JSON = `{
  "name": "my-app",
  "version": "1.0.0",
  "private": true,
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
`;

const PUBLIC_INDEX_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>my-app</title>
  </head>
  <body>
    <!-- React mounts here -->
    <div id="root"></div>
    <script type="module" src="/src/index.tsx"></script>
  </body>
</html>
`;

const README_MD = `# my-app

A tiny React + Vite playground project.

## Scripts

- \`npm run dev\` — start the dev server
- \`npm run build\` — build for production
- \`npm run preview\` — preview the production build

## Structure

- \`src/index.tsx\` — entry point
- \`src/App.tsx\` — root component
- \`src/styles.css\` — global styles
`;

export const INITIAL_CONTENTS: Record<string, string> = {
  'my-app/src/index.tsx': INDEX_TSX,
  'my-app/src/App.tsx': APP_TSX,
  'my-app/src/styles.css': STYLES_CSS,
  'my-app/package.json': PACKAGE_JSON,
  'my-app/public/index.html': PUBLIC_INDEX_HTML,
  'my-app/README.md': README_MD,
};

export function languageForFile(name: string): Language {
  const ext = name.includes('.') ? name.slice(name.lastIndexOf('.') + 1).toLowerCase() : '';
  switch (ext) {
    case 'tsx':
    case 'ts':
    case 'jsx':
    case 'js':
      return 'tsx';
    case 'css':
      return 'css';
    case 'json':
      return 'json';
    case 'html':
      return 'html';
    case 'md':
      return 'markdown';
    default:
      return 'plaintext';
  }
}

export function languageLabel(lang: Language): string {
  switch (lang) {
    case 'tsx':
      return 'TypeScript React';
    case 'css':
      return 'CSS';
    case 'json':
      return 'JSON';
    case 'html':
      return 'HTML';
    case 'markdown':
      return 'Markdown';
    default:
      return 'Plain Text';
  }
}
