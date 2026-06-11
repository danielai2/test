import type { Language } from '../data/files';

export type TokClass =
  | 'keyword'
  | 'string'
  | 'comment'
  | 'function'
  | 'type'
  | 'number'
  | 'property'
  | 'punct'
  | 'plain';

export interface Token {
  text: string;
  cls: TokClass;
}

const TS_KEYWORDS = new Set([
  'import',
  'from',
  'export',
  'default',
  'const',
  'let',
  'var',
  'function',
  'return',
  'interface',
  'type',
  'extends',
  'implements',
  'new',
  'class',
  'public',
  'private',
  'protected',
  'readonly',
  'static',
  'async',
  'await',
  'if',
  'else',
  'for',
  'while',
  'do',
  'switch',
  'case',
  'break',
  'continue',
  'this',
  'typeof',
  'instanceof',
  'in',
  'of',
  'as',
  'void',
  'null',
  'undefined',
  'true',
  'false',
  'enum',
  'namespace',
  'yield',
  'try',
  'catch',
  'finally',
  'throw',
]);

const IDENT_RE = /[A-Za-z_$][A-Za-z0-9_$]*/y;
const NUM_RE = /0[xX][0-9a-fA-F]+|\d+\.?\d*(?:[eE][+-]?\d+)?/y;
const WS_RE = /\s+/y;

interface State {
  inBlockComment: boolean;
}

function tokenizeTs(line: string, state: State): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const n = line.length;

  while (i < n) {
    if (state.inBlockComment) {
      const end = line.indexOf('*/', i);
      if (end === -1) {
        tokens.push({ text: line.slice(i), cls: 'comment' });
        i = n;
      } else {
        tokens.push({ text: line.slice(i, end + 2), cls: 'comment' });
        i = end + 2;
        state.inBlockComment = false;
      }
      continue;
    }

    const ch = line[i];

    // whitespace
    WS_RE.lastIndex = i;
    const ws = WS_RE.exec(line);
    if (ws && ws.index === i) {
      tokens.push({ text: ws[0], cls: 'plain' });
      i = WS_RE.lastIndex;
      continue;
    }

    // line comment
    if (ch === '/' && line[i + 1] === '/') {
      tokens.push({ text: line.slice(i), cls: 'comment' });
      break;
    }

    // block comment
    if (ch === '/' && line[i + 1] === '*') {
      const end = line.indexOf('*/', i + 2);
      if (end === -1) {
        tokens.push({ text: line.slice(i), cls: 'comment' });
        state.inBlockComment = true;
        i = n;
      } else {
        tokens.push({ text: line.slice(i, end + 2), cls: 'comment' });
        i = end + 2;
      }
      continue;
    }

    // strings
    if (ch === '"' || ch === "'" || ch === '`') {
      let j = i + 1;
      while (j < n && line[j] !== ch) {
        if (line[j] === '\\') j++;
        j++;
      }
      tokens.push({ text: line.slice(i, Math.min(j + 1, n)), cls: 'string' });
      i = j + 1;
      continue;
    }

    // numbers
    NUM_RE.lastIndex = i;
    const num = NUM_RE.exec(line);
    if (num && num.index === i) {
      tokens.push({ text: num[0], cls: 'number' });
      i = NUM_RE.lastIndex;
      continue;
    }

    // identifiers
    IDENT_RE.lastIndex = i;
    const id = IDENT_RE.exec(line);
    if (id && id.index === i) {
      const word = id[0];
      let cls: TokClass;
      // peek next non-space char
      let k = IDENT_RE.lastIndex;
      while (k < n && line[k] === ' ') k++;
      const next = line[k];
      const prevTok = lastNonSpace(tokens);

      if (TS_KEYWORDS.has(word)) {
        cls = 'keyword';
      } else if (next === '(') {
        cls = 'function';
      } else if (/^[A-Z]/.test(word)) {
        cls = 'type';
      } else if (next === ':' && prevTok !== ')') {
        cls = 'property';
      } else {
        cls = 'plain';
      }
      tokens.push({ text: word, cls });
      i = IDENT_RE.lastIndex;
      continue;
    }

    // punctuation / operators
    tokens.push({ text: ch, cls: 'punct' });
    i++;
  }

  return tokens;
}

function lastNonSpace(tokens: Token[]): string {
  for (let i = tokens.length - 1; i >= 0; i--) {
    const t = tokens[i].text.trim();
    if (t) return t[t.length - 1];
  }
  return '';
}

function tokenizeCss(line: string, state: State): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const n = line.length;

  while (i < n) {
    if (state.inBlockComment) {
      const end = line.indexOf('*/', i);
      if (end === -1) {
        tokens.push({ text: line.slice(i), cls: 'comment' });
        i = n;
      } else {
        tokens.push({ text: line.slice(i, end + 2), cls: 'comment' });
        i = end + 2;
        state.inBlockComment = false;
      }
      continue;
    }

    const ch = line[i];

    WS_RE.lastIndex = i;
    const ws = WS_RE.exec(line);
    if (ws && ws.index === i) {
      tokens.push({ text: ws[0], cls: 'plain' });
      i = WS_RE.lastIndex;
      continue;
    }

    if (ch === '/' && line[i + 1] === '*') {
      const end = line.indexOf('*/', i + 2);
      if (end === -1) {
        tokens.push({ text: line.slice(i), cls: 'comment' });
        state.inBlockComment = true;
        i = n;
      } else {
        tokens.push({ text: line.slice(i, end + 2), cls: 'comment' });
        i = end + 2;
      }
      continue;
    }

    if (ch === '"' || ch === "'") {
      let j = i + 1;
      while (j < n && line[j] !== ch) j++;
      tokens.push({ text: line.slice(i, Math.min(j + 1, n)), cls: 'string' });
      i = j + 1;
      continue;
    }

    if (ch === '#') {
      // hex color or id selector
      let j = i + 1;
      while (j < n && /[A-Za-z0-9_-]/.test(line[j])) j++;
      tokens.push({ text: line.slice(i, j), cls: 'number' });
      i = j;
      continue;
    }

    NUM_RE.lastIndex = i;
    const num = NUM_RE.exec(line);
    if (num && num.index === i) {
      let j = NUM_RE.lastIndex;
      while (j < n && /[a-z%]/.test(line[j])) j++;
      tokens.push({ text: line.slice(i, j), cls: 'number' });
      i = j;
      continue;
    }

    IDENT_RE.lastIndex = i;
    const id = IDENT_RE.exec(line);
    if (id && id.index === i) {
      const word = id[0];
      let k = IDENT_RE.lastIndex;
      while (k < n && line[k] === ' ') k++;
      const next = line[k];
      let cls: TokClass;
      if (next === ':') cls = 'property';
      else if (next === '(') cls = 'function';
      else cls = 'keyword';
      tokens.push({ text: word, cls });
      i = IDENT_RE.lastIndex;
      continue;
    }

    if (ch === '.' || ch === '*' || ch === '&') {
      // selector
      let j = i + 1;
      while (j < n && /[A-Za-z0-9_-]/.test(line[j])) j++;
      tokens.push({ text: line.slice(i, j), cls: 'type' });
      i = j;
      continue;
    }

    tokens.push({ text: ch, cls: 'punct' });
    i++;
  }

  return tokens;
}

function tokenizeJson(line: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const n = line.length;

  while (i < n) {
    const ch = line[i];

    WS_RE.lastIndex = i;
    const ws = WS_RE.exec(line);
    if (ws && ws.index === i) {
      tokens.push({ text: ws[0], cls: 'plain' });
      i = WS_RE.lastIndex;
      continue;
    }

    if (ch === '"') {
      let j = i + 1;
      while (j < n && line[j] !== '"') {
        if (line[j] === '\\') j++;
        j++;
      }
      const str = line.slice(i, Math.min(j + 1, n));
      // is it a key? peek next non-space
      let k = j + 1;
      while (k < n && line[k] === ' ') k++;
      const cls: TokClass = line[k] === ':' ? 'property' : 'string';
      tokens.push({ text: str, cls });
      i = j + 1;
      continue;
    }

    NUM_RE.lastIndex = i;
    const num = NUM_RE.exec(line);
    if (num && num.index === i) {
      tokens.push({ text: num[0], cls: 'number' });
      i = NUM_RE.lastIndex;
      continue;
    }

    IDENT_RE.lastIndex = i;
    const id = IDENT_RE.exec(line);
    if (id && id.index === i) {
      const word = id[0];
      const cls: TokClass =
        word === 'true' || word === 'false' || word === 'null' ? 'keyword' : 'plain';
      tokens.push({ text: word, cls });
      i = IDENT_RE.lastIndex;
      continue;
    }

    tokens.push({ text: ch, cls: 'punct' });
    i++;
  }

  return tokens;
}

export function highlight(content: string, language: Language): Token[][] {
  const lines = content.replace(/\n$/, '').split('\n');
  const state: State = { inBlockComment: false };

  return lines.map((line) => {
    switch (language) {
      case 'ts':
      case 'tsx':
        return tokenizeTs(line, state);
      case 'css':
        return tokenizeCss(line, state);
      case 'json':
        return tokenizeJson(line);
      default:
        return [{ text: line, cls: 'plain' as TokClass }];
    }
  });
}

const COLOR_MAP: Record<TokClass, string> = {
  keyword: '#569cd6',
  string: '#ce9178',
  comment: '#6a9955',
  function: '#dcdcaa',
  type: '#4ec9b0',
  number: '#b5cea8',
  property: '#9cdcfe',
  punct: '#d4d4d4',
  plain: '#d4d4d4',
};

export function tokenColor(cls: TokClass): string {
  return COLOR_MAP[cls];
}
