type Lang = 'tsx' | 'ts' | 'css' | 'json' | 'text';

function detectLang(path: string): Lang {
  if (path.endsWith('.tsx') || path.endsWith('.jsx')) return 'tsx';
  if (path.endsWith('.ts')) return 'ts';
  if (path.endsWith('.css')) return 'css';
  if (path.endsWith('.json')) return 'json';
  return 'text';
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function span(cls: string, text: string): string {
  return `<span class="${cls}">${escapeHtml(text)}</span>`;
}

function highlightTsx(line: string): string {
  if (/^\s*\/\//.test(line)) {
    return span('text-ide-comment italic', line);
  }
  if (/^\s*\/\*/.test(line) || /^\s*\*/.test(line)) {
    return span('text-ide-comment italic', line);
  }

  let result = '';
  let i = 0;
  const len = line.length;

  while (i < len) {
    const rest = line.slice(i);

    if (rest.startsWith('//')) {
      result += span('text-ide-comment italic', rest);
      break;
    }

    const strMatch = rest.match(/^(['"`])(?:\\.|(?!\1)[^\\])*\1/);
    if (strMatch) {
      result += span('text-ide-string', strMatch[0]);
      i += strMatch[0].length;
      continue;
    }

    const wordMatch = rest.match(/^[a-zA-Z_$][\w$]*/);
    if (wordMatch) {
      const word = wordMatch[0];
      const keywords = new Set([
        'import', 'from', 'export', 'default', 'const', 'let', 'var',
        'function', 'return', 'if', 'else', 'for', 'while', 'interface',
        'type', 'class', 'extends', 'implements', 'new', 'this', 'as',
        'void', 'null', 'undefined', 'true', 'false', 'async', 'await',
      ]);
      const types = new Set(['React', 'FC', 'Props', 'HTMLElement', 'string', 'number', 'boolean']);

      if (keywords.has(word)) {
        result += span('text-ide-keyword', word);
      } else if (types.has(word)) {
        result += span('text-ide-type', word);
      } else if (i + word.length < len && line[i + word.length] === '(') {
        result += span('text-ide-function', word);
      } else {
        result += escapeHtml(word);
      }
      i += word.length;
      continue;
    }

    const numMatch = rest.match(/^\d+/);
    if (numMatch) {
      result += span('text-ide-number', numMatch[0]);
      i += numMatch[0].length;
      continue;
    }

    result += escapeHtml(rest[0]);
    i += 1;
  }

  return result;
}

function highlightCss(line: string): string {
  if (/^\s*\/\*/.test(line) || /^\s*\*/.test(line)) {
    return span('text-ide-comment italic', line);
  }

  let result = '';
  let i = 0;
  const len = line.length;

  while (i < len) {
    const rest = line.slice(i);

    if (rest.startsWith('/*')) {
      const end = rest.indexOf('*/');
      const chunk = end === -1 ? rest : rest.slice(0, end + 2);
      result += span('text-ide-comment italic', chunk);
      i += chunk.length;
      continue;
    }

    const selMatch = rest.match(/^[\w.#\[\]:-]+(?=\s*\{)/);
    if (selMatch && i === 0) {
      result += span('text-ide-type', selMatch[0]);
      i += selMatch[0].length;
      continue;
    }

    const propMatch = rest.match(/^[\w-]+(?=\s*:)/);
    if (propMatch) {
      result += span('text-ide-function', propMatch[0]);
      i += propMatch[0].length;
      continue;
    }

    const strMatch = rest.match(/^(['"])(?:\\.|(?!\1)[^\\])*\1/);
    if (strMatch) {
      result += span('text-ide-string', strMatch[0]);
      i += strMatch[0].length;
      continue;
    }

    const numMatch = rest.match(/^#?[\d.]+(?:px|rem|em|%)?/);
    if (numMatch && /^#?\d/.test(numMatch[0])) {
      result += span('text-ide-number', numMatch[0]);
      i += numMatch[0].length;
      continue;
    }

    result += escapeHtml(rest[0]);
    i += 1;
  }

  return result;
}

function highlightJson(line: string): string {
  let result = '';
  let i = 0;
  const len = line.length;

  while (i < len) {
    const rest = line.slice(i);

    const strMatch = rest.match(/^"(?:\\.|[^"\\])*"/);
    if (strMatch) {
      const after = line.slice(i + strMatch[0].length).trimStart();
      const cls = after.startsWith(':') ? 'text-ide-type' : 'text-ide-string';
      result += span(cls, strMatch[0]);
      i += strMatch[0].length;
      continue;
    }

    const numMatch = rest.match(/^-?\d+(?:\.\d+)?/);
    if (numMatch) {
      result += span('text-ide-number', numMatch[0]);
      i += numMatch[0].length;
      continue;
    }

    const kwMatch = rest.match(/^(true|false|null)/);
    if (kwMatch) {
      result += span('text-ide-keyword', kwMatch[0]);
      i += kwMatch[0].length;
      continue;
    }

    result += escapeHtml(rest[0]);
    i += 1;
  }

  return result;
}

export function highlightLine(line: string, path: string): string {
  const lang = detectLang(path);
  switch (lang) {
    case 'tsx':
    case 'ts':
      return highlightTsx(line);
    case 'css':
      return highlightCss(line);
    case 'json':
      return highlightJson(line);
    default:
      return escapeHtml(line);
  }
}

export function getMinimapColor(line: string, path: string): string {
  const lang = detectLang(path);
  if (/^\s*(\/\/|\/\*|\*)/.test(line)) return '#6A9955';
  if (lang === 'css' && /^[\w.#\[\]:-]+/.test(line.trim())) return '#4EC9B0';
  if (/['"`]/.test(line)) return '#CE9178';
  if (/\b(import|export|const|return|function|interface)\b/.test(line)) return '#569CD6';
  if (line.trim()) return '#858585';
  return '#2a2a2a';
}
