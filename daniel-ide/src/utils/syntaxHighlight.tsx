import React from 'react';

type Token = { type: string; value: string };

function tokenize(code: string, language: string): Token[] {
  if (language === 'json') return tokenizeJson(code);
  if (language === 'css') return tokenizeCss(code);
  if (language === 'html') return tokenizeHtml(code);
  if (language === 'md') return tokenizeMd(code);
  return tokenizeTsx(code);
}

function tokenizeTsx(code: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  const keywords = new Set([
    'import','from','export','default','const','let','var','function','return',
    'if','else','for','while','do','switch','case','break','continue','new','typeof',
    'instanceof','in','of','try','catch','finally','throw','class','extends','super',
    'interface','type','enum','namespace','declare','abstract','implements','as','is',
    'keyof','readonly','public','private','protected','static','async','await','yield',
    'React','useState','useEffect','useRef','useCallback','useMemo','JSX',
  ]);

  while (i < code.length) {
    // Single-line comment
    if (code[i] === '/' && code[i + 1] === '/') {
      let j = i;
      while (j < code.length && code[j] !== '\n') j++;
      tokens.push({ type: 'comment', value: code.slice(i, j) });
      i = j;
      continue;
    }
    // Multi-line comment
    if (code[i] === '/' && code[i + 1] === '*') {
      let j = i + 2;
      while (j < code.length && !(code[j] === '*' && code[j + 1] === '/')) j++;
      j += 2;
      tokens.push({ type: 'comment', value: code.slice(i, j) });
      i = j;
      continue;
    }
    // Template literal
    if (code[i] === '`') {
      let j = i + 1;
      while (j < code.length && code[j] !== '`') {
        if (code[j] === '\\') j++;
        j++;
      }
      j++;
      tokens.push({ type: 'string', value: code.slice(i, j) });
      i = j;
      continue;
    }
    // String
    if (code[i] === '"' || code[i] === "'") {
      const q = code[i];
      let j = i + 1;
      while (j < code.length && code[j] !== q && code[j] !== '\n') {
        if (code[j] === '\\') j++;
        j++;
      }
      j++;
      tokens.push({ type: 'string', value: code.slice(i, j) });
      i = j;
      continue;
    }
    // Number
    if (/[0-9]/.test(code[i]) || (code[i] === '.' && /[0-9]/.test(code[i + 1] || ''))) {
      let j = i;
      while (j < code.length && /[0-9._xXa-fA-F]/.test(code[j])) j++;
      tokens.push({ type: 'number', value: code.slice(i, j) });
      i = j;
      continue;
    }
    // JSX tag
    if (code[i] === '<' && /[A-Za-z/]/.test(code[i + 1] || '')) {
      // Peek ahead - collect the tag token
      tokens.push({ type: 'jsx', value: '<' });
      i++;
      continue;
    }
    // Identifier / keyword
    if (/[A-Za-z_$]/.test(code[i])) {
      let j = i;
      while (j < code.length && /[A-Za-z0-9_$]/.test(code[j])) j++;
      const word = code.slice(i, j);
      // Check if next non-space char is '('
      let k = j;
      while (k < code.length && code[k] === ' ') k++;
      if (code[k] === '(' && !keywords.has(word)) {
        tokens.push({ type: 'function', value: word });
      } else if (keywords.has(word)) {
        tokens.push({ type: 'keyword', value: word });
      } else if (/^[A-Z]/.test(word)) {
        tokens.push({ type: 'type', value: word });
      } else {
        tokens.push({ type: 'plain', value: word });
      }
      i = j;
      continue;
    }
    // Operator / punctuation
    if (/[=!<>+\-*/%&|^~?:,;.[\]{}()]/.test(code[i])) {
      tokens.push({ type: 'operator', value: code[i] });
      i++;
      continue;
    }
    // Whitespace / newline
    tokens.push({ type: 'plain', value: code[i] });
    i++;
  }

  return tokens;
}

function tokenizeJson(code: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < code.length) {
    if (code[i] === '"') {
      let j = i + 1;
      while (j < code.length && code[j] !== '"') {
        if (code[j] === '\\') j++;
        j++;
      }
      j++;
      const raw = code.slice(i, j);
      // Key vs value: check if followed by ':'
      let k = j;
      while (k < code.length && code[k] === ' ') k++;
      tokens.push({ type: code[k] === ':' ? 'function' : 'string', value: raw });
      i = j;
      continue;
    }
    if (/[0-9\-]/.test(code[i])) {
      let j = i;
      while (j < code.length && /[0-9.\-e+]/.test(code[j])) j++;
      tokens.push({ type: 'number', value: code.slice(i, j) });
      i = j;
      continue;
    }
    if (code.slice(i, i + 4) === 'true' || code.slice(i, i + 5) === 'false' || code.slice(i, i + 4) === 'null') {
      const end = code[i] === 'f' ? i + 5 : i + 4;
      tokens.push({ type: 'keyword', value: code.slice(i, end) });
      i = end;
      continue;
    }
    tokens.push({ type: 'punct', value: code[i] });
    i++;
  }
  return tokens;
}

function tokenizeCss(code: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < code.length) {
    if (code[i] === '/' && code[i + 1] === '*') {
      let j = i + 2;
      while (j < code.length && !(code[j] === '*' && code[j + 1] === '/')) j++;
      j += 2;
      tokens.push({ type: 'comment', value: code.slice(i, j) });
      i = j;
      continue;
    }
    if (code[i] === '"' || code[i] === "'") {
      const q = code[i];
      let j = i + 1;
      while (j < code.length && code[j] !== q) j++;
      j++;
      tokens.push({ type: 'string', value: code.slice(i, j) });
      i = j;
      continue;
    }
    if (code[i] === '#' && /[0-9a-fA-F]/.test(code[i + 1] || '')) {
      let j = i;
      while (j < code.length && /[#0-9a-fA-F]/.test(code[j])) j++;
      tokens.push({ type: 'number', value: code.slice(i, j) });
      i = j;
      continue;
    }
    if (/[0-9]/.test(code[i])) {
      let j = i;
      while (j < code.length && /[0-9.%pxemrv]/.test(code[j])) j++;
      tokens.push({ type: 'number', value: code.slice(i, j) });
      i = j;
      continue;
    }
    if (code[i] === ':') {
      tokens.push({ type: 'keyword', value: ':' });
      i++;
      continue;
    }
    if (/[.#]/.test(code[i]) && /[a-zA-Z_-]/.test(code[i + 1] || '')) {
      let j = i;
      while (j < code.length && /[a-zA-Z0-9_\-#.]/.test(code[j])) j++;
      tokens.push({ type: 'function', value: code.slice(i, j) });
      i = j;
      continue;
    }
    if (/[a-zA-Z_-]/.test(code[i])) {
      let j = i;
      while (j < code.length && /[a-zA-Z0-9_\-]/.test(code[j])) j++;
      tokens.push({ type: 'plain', value: code.slice(i, j) });
      i = j;
      continue;
    }
    tokens.push({ type: 'punct', value: code[i] });
    i++;
  }
  return tokens;
}

function tokenizeHtml(code: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < code.length) {
    if (code.slice(i, i + 4) === '<!--') {
      let j = i;
      while (j < code.length && code.slice(j, j + 3) !== '-->') j++;
      j += 3;
      tokens.push({ type: 'comment', value: code.slice(i, j) });
      i = j;
      continue;
    }
    if (code[i] === '<') {
      let j = i;
      while (j < code.length && code[j] !== '>') j++;
      j++;
      const tag = code.slice(i, j);
      tokens.push({ type: 'type', value: tag });
      i = j;
      continue;
    }
    if (code[i] === '"') {
      let j = i + 1;
      while (j < code.length && code[j] !== '"') j++;
      j++;
      tokens.push({ type: 'string', value: code.slice(i, j) });
      i = j;
      continue;
    }
    tokens.push({ type: 'plain', value: code[i] });
    i++;
  }
  return tokens;
}

function tokenizeMd(code: string): Token[] {
  const tokens: Token[] = [];
  const lines = code.split('\n');
  lines.forEach((line, idx) => {
    if (line.startsWith('#')) {
      tokens.push({ type: 'keyword', value: line });
    } else if (line.startsWith('```') || line.startsWith('- ') || line.startsWith('* ')) {
      tokens.push({ type: 'function', value: line });
    } else if (line.startsWith('`') && line.endsWith('`')) {
      tokens.push({ type: 'string', value: line });
    } else {
      tokens.push({ type: 'plain', value: line });
    }
    if (idx < lines.length - 1) tokens.push({ type: 'plain', value: '\n' });
  });
  return tokens;
}

const typeToClass: Record<string, string> = {
  keyword: 'syn-keyword',
  string: 'syn-string',
  comment: 'syn-comment',
  function: 'syn-function',
  type: 'syn-type',
  number: 'syn-number',
  operator: 'syn-operator',
  jsx: 'syn-jsx',
  prop: 'syn-prop',
  attr: 'syn-attr',
  punct: 'syn-punct',
  plain: 'syn-plain',
};

export function highlightLine(line: string, language: string): React.ReactNode[] {
  const tokens = tokenize(line, language);
  return tokens.map((tok, i) => {
    const cls = typeToClass[tok.type] || 'syn-plain';
    return <span key={i} className={cls}>{tok.value}</span>;
  });
}

export function splitLines(content: string): string[] {
  return content.split('\n');
}
