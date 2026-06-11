export interface FileNode {
  name: string;
  type: 'file' | 'folder';
  path: string;
  language?: string;
  children?: FileNode[];
}

export interface FileContent {
  content: string;
  language: string;
}

export const fileTree: FileNode = {
  name: 'my-app',
  type: 'folder',
  path: 'my-app',
  children: [
    {
      name: 'src',
      type: 'folder',
      path: 'my-app/src',
      children: [
        { name: 'index.tsx', type: 'file', path: 'my-app/src/index.tsx', language: 'tsx' },
        { name: 'App.tsx', type: 'file', path: 'my-app/src/App.tsx', language: 'tsx' },
        { name: 'styles.css', type: 'file', path: 'my-app/src/styles.css', language: 'css' },
      ],
    },
    {
      name: 'public',
      type: 'folder',
      path: 'my-app/public',
      children: [
        { name: 'index.html', type: 'file', path: 'my-app/public/index.html', language: 'html' },
        { name: 'favicon.ico', type: 'file', path: 'my-app/public/favicon.ico', language: 'binary' },
      ],
    },
    { name: 'package.json', type: 'file', path: 'my-app/package.json', language: 'json' },
    { name: 'tsconfig.json', type: 'file', path: 'my-app/tsconfig.json', language: 'json' },
    { name: 'README.md', type: 'file', path: 'my-app/README.md', language: 'md' },
  ],
};

export const fileContents: Record<string, FileContent> = {
  'my-app/src/index.tsx': {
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
    <App />
  </React.StrictMode>
);`,
  },
  'my-app/src/App.tsx': {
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

export default App;`,
  },
  'my-app/src/styles.css': {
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

h1 {
  font-size: 2rem;
  font-weight: 700;
  color: #111827;
  margin-bottom: 1rem;
}

button {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 0.375rem;
  cursor: pointer;
  font-size: 1rem;
}

button:hover {
  background: #2563eb;
}`,
  },
  'my-app/package.json': {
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
    "vite": "^5.0.0",
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0"
  }
}`,
  },
  'my-app/tsconfig.json': {
    language: 'json',
    content: `{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}`,
  },
  'my-app/public/index.html': {
    language: 'html',
    content: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>My App</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/index.tsx"></script>
  </body>
</html>`,
  },
  'my-app/README.md': {
    language: 'md',
    content: `# My App

A React + TypeScript application built with Vite.

## Getting Started

\`\`\`bash
npm install
npm run dev
\`\`\`

## Scripts

- \`npm run dev\` — Start development server
- \`npm run build\` — Build for production
- \`npm run preview\` — Preview production build

## Tech Stack

- React 18
- TypeScript 5
- Vite 5

## License

MIT`,
  },
  'my-app/public/favicon.ico': {
    language: 'binary',
    content: `[Binary file — cannot display]`,
  },
};

export function getLanguageLabel(lang: string): string {
  const map: Record<string, string> = {
    tsx: 'TypeScript React',
    ts: 'TypeScript',
    jsx: 'JavaScript React',
    js: 'JavaScript',
    css: 'CSS',
    html: 'HTML',
    json: 'JSON',
    md: 'Markdown',
    binary: 'Binary',
  };
  return map[lang] ?? lang.toUpperCase();
}
