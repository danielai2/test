import type { Language, Token, TokenType } from '../types';

// Hand-rolled regex tokenizers, one master pattern per language.
// Each tokenizer emits a flat token stream for the whole file, which is
// then split into lines so the editor can render line-by-line.

const TSX_KEYWORDS =
  'import|from|export|default|const|let|var|function|return|if|else|for|while|switch|case|break|continue|new|as|async|await|interface|type|enum|extends|implements|class|public|private|protected|readonly|static|typeof|keyof|in|of|null|undefined|true|false|this|void|delete|try|catch|finally|throw';

const TSX_RE = new RegExp(
  [
    '(\\/\\/.*)', // 1 line comment
    '(\\/\\*[\\s\\S]*?\\*\\/)', // 2 block comment
    '("(?:[^"\\\\]|\\\\.)*"|\'(?:[^\'\\\\]|\\\\.)*\'|`(?:[^`\\\\]|\\\\.)*`)', // 3 string
    '(\\b\\d+(?:\\.\\d+)?\\b)', // 4 number
    '(<\\/?[A-Za-z][\\w.]*)', // 5 jsx tag open
    `(\\b(?:${TSX_KEYWORDS})\\b)`, // 6 keyword
    '([A-Za-z_$][\\w$]*(?=\\s*\\())', // 7 function call
    '(\\b[A-Z][\\w$]*\\b)', // 8 type / class
    '([A-Za-z_$][\\w$]*)', // 9 identifier
  ].join('|'),
  'g'
);

const TSX_GROUP_TYPES: TokenType[] = [
  'comment',
  'comment',
  'string',
  'number',
  'tag',
  'keyword',
  'function',
  'type',
  'variable',
];

function tokenizeWithMaster(
  source: string,
  re: RegExp,
  classify: (groupIndex: number, text: string) => TokenType
): Token[] {
  const tokens: Token[] = [];
  let last = 0;
  re.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(source)) !== null) {
    if (m.index > last) {
      tokens.push({ text: source.slice(last, m.index), type: 'punct' });
    }
    let groupIndex = 0;
    for (let i = 1; i < m.length; i++) {
      if (m[i] !== undefined) {
        groupIndex = i;
        break;
      }
    }
    tokens.push({ text: m[0], type: classify(groupIndex, m[0]) });
    last = m.index + m[0].length;
    if (m[0].length === 0) re.lastIndex++;
  }
  if (last < source.length) {
    tokens.push({ text: source.slice(last), type: 'punct' });
  }
  return tokens;
}

function tokenizeTsx(source: string): Token[] {
  return tokenizeWithMaster(source, TSX_RE, (g, text) => {
    const base = TSX_GROUP_TYPES[g - 1] ?? 'text';
    if (base === 'tag') {
      const name = text.replace(/^<\/?/, '');
      return /^[A-Z]/.test(name) ? 'type' : 'keyword';
    }
    return base;
  });
}

const CSS_RE = new RegExp(
  [
    '(\\/\\*[\\s\\S]*?\\*\\/)', // 1 comment
    '("(?:[^"\\\\]|\\\\.)*"|\'(?:[^\'\\\\]|\\\\.)*\')', // 2 string
    '(#[0-9a-fA-F]{3,8}\\b)', // 3 hex color
    '(-?\\d+(?:\\.\\d+)?(?:px|rem|em|%|vh|vw|s|ms|fr|deg)?)', // 4 number / dimension
    '(@[a-zA-Z-]+)', // 5 at-rule
    '([.#]?-?[A-Za-z_][\\w-]*)', // 6 identifier / selector
    '([{}();:,>~*&])', // 7 punctuation
  ].join('|'),
  'g'
);

function tokenizeCss(source: string): Token[] {
  let depth = 0;
  let inValue = false;
  return tokenizeWithMaster(source, CSS_RE, (g, text) => {
    switch (g) {
      case 1:
        return 'comment';
      case 2:
        return 'string';
      case 3:
        return 'string';
      case 4:
        return 'number';
      case 5:
        return 'keyword';
      case 6:
        if (depth === 0) return 'selector';
        if (inValue) return text.startsWith('-') || /^[a-z-]+$/.test(text) ? 'string' : 'variable';
        return 'property';
      case 7:
        if (text === '{') {
          depth++;
          inValue = false;
        } else if (text === '}') {
          depth = Math.max(0, depth - 1);
          inValue = false;
        } else if (text === ':') {
          if (depth > 0) inValue = true;
          else return 'selector'; // pseudo-class like :hover
        } else if (text === ';') {
          inValue = false;
        } else if (depth === 0 && (text === '*' || text === '&' || text === '>' || text === '~')) {
          return 'selector';
        }
        return 'punct';
      default:
        return 'text';
    }
  });
}

const JSON_RE = new RegExp(
  [
    '("(?:[^"\\\\]|\\\\.)*")(?=\\s*:)', // 1 key
    '("(?:[^"\\\\]|\\\\.)*")', // 2 string value
    '(-?\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?)', // 3 number
    '(\\btrue\\b|\\bfalse\\b|\\bnull\\b)', // 4 literal
  ].join('|'),
  'g'
);

function tokenizeJson(source: string): Token[] {
  return tokenizeWithMaster(source, JSON_RE, (g) => {
    switch (g) {
      case 1:
        return 'property';
      case 2:
        return 'string';
      case 3:
        return 'number';
      case 4:
        return 'keyword';
      default:
        return 'text';
    }
  });
}

const HTML_RE = new RegExp(
  [
    '(<!--[\\s\\S]*?-->)', // 1 comment
    '(<!doctype\\s+html>|<!DOCTYPE\\s+html>)', // 2 doctype
    '(<\\/?[a-zA-Z][\\w-]*)', // 3 tag
    '("(?:[^"\\\\]|\\\\.)*")', // 4 string
    '([a-zA-Z-]+(?==))', // 5 attribute
  ].join('|'),
  'g'
);

function tokenizeHtml(source: string): Token[] {
  return tokenizeWithMaster(source, HTML_RE, (g) => {
    switch (g) {
      case 1:
        return 'comment';
      case 2:
        return 'keyword';
      case 3:
        return 'keyword';
      case 4:
        return 'string';
      case 5:
        return 'attribute';
      default:
        return 'text';
    }
  });
}

const MD_RE = new RegExp(
  [
    '(^#{1,6}[^\\n]*$)', // 1 heading
    '(`[^`\\n]+`)', // 2 inline code
    '(\\*\\*[^*\\n]+\\*\\*)', // 3 bold
    '(^[-*]\\s)', // 4 list bullet
    '(\\[[^\\]\\n]*\\]\\([^)\\n]*\\))', // 5 link
  ].join('|'),
  'gm'
);

function tokenizeMarkdown(source: string): Token[] {
  return tokenizeWithMaster(source, MD_RE, (g) => {
    switch (g) {
      case 1:
        return 'keyword';
      case 2:
        return 'string';
      case 3:
        return 'type';
      case 4:
        return 'keyword';
      case 5:
        return 'function';
      default:
        return 'text';
    }
  });
}

function splitTokensIntoLines(tokens: Token[]): Token[][] {
  const lines: Token[][] = [[]];
  for (const token of tokens) {
    const parts = token.text.split('\n');
    for (let i = 0; i < parts.length; i++) {
      if (i > 0) lines.push([]);
      if (parts[i].length > 0) {
        lines[lines.length - 1].push({ text: parts[i], type: token.type });
      }
    }
  }
  return lines;
}

export function tokenize(source: string, language: Language): Token[][] {
  let tokens: Token[];
  switch (language) {
    case 'tsx':
      tokens = tokenizeTsx(source);
      break;
    case 'css':
      tokens = tokenizeCss(source);
      break;
    case 'json':
      tokens = tokenizeJson(source);
      break;
    case 'html':
      tokens = tokenizeHtml(source);
      break;
    case 'markdown':
      tokens = tokenizeMarkdown(source);
      break;
    default:
      tokens = source.length > 0 ? [{ text: source, type: 'text' }] : [];
  }
  return splitTokensIntoLines(tokens);
}
