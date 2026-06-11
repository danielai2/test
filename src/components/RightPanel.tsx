import { useEffect, useRef, useState } from 'react';
import { ChevronDown, SendHorizontal, Sparkles, X } from 'lucide-react';
import type { ChatMessage } from '../types';
import { Dropdown, DropdownItem } from './Dropdown';

const MODELS = ['claude-3.5-sonnet', 'claude-3-opus', 'gpt-4o', 'o1-mini', 'cursor-small'];

const CANNED_REPLIES = [
  "Looking at `App.tsx`, you could memoize the click handler with `useCallback` to avoid re-creating it on every render. Want me to apply that?",
  'The CSS in `styles.css` resets margins globally. If you only need it for the container, scope the selector to `.container *` instead.',
  "I'd suggest extracting the counter button into its own `<CounterButton>` component — it keeps `App.tsx` focused on layout. I can draft it for you.",
  'That error usually means the variable name has a typo. Check line 14 of `App.tsx` — `titel` should be `title`.',
];

const INITIAL_MESSAGES: ChatMessage[] = [
  { role: 'user', text: 'Why is my counter not updating when I click the button?' },
  {
    role: 'assistant',
    text: "Your `setCount` call uses the functional form `setCount(c => c + 1)`, which is correct. The issue is that `count` is read from a stale closure in your `console.log` — the state itself updates fine. Try logging inside a `useEffect` with `[count]` as a dependency.",
  },
  { role: 'user', text: 'Got it. Can you make the button styles look more modern?' },
  {
    role: 'assistant',
    text: 'Sure — in `styles.css` I would add a subtle transition, a hover lift, and a focus ring:\n\nbutton {\n  transition: background 0.15s ease;\n  box-shadow: 0 1px 2px rgba(0,0,0,0.2);\n}\n\nWant me to apply this change?',
  },
];

interface RightPanelProps {
  onClose: () => void;
}

export function RightPanel({ onClose }: RightPanelProps) {
  const [model, setModel] = useState(MODELS[0]);
  const [modelMenu, setModelMenu] = useState<{ x: number; y: number } | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const replyIndex = useRef(0);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }, [messages, thinking]);

  const send = () => {
    const text = input.trim();
    if (!text || thinking) return;
    setMessages((prev) => [...prev, { role: 'user', text }]);
    setInput('');
    setThinking(true);
    const reply = CANNED_REPLIES[replyIndex.current % CANNED_REPLIES.length];
    replyIndex.current += 1;
    window.setTimeout(() => {
      setMessages((prev) => [...prev, { role: 'assistant', text: reply }]);
      setThinking(false);
    }, 900);
  };

  return (
    <div className="right-panel">
      <div className="right-panel-header">
        <span className="right-panel-title">
          <Sparkles size={14} />
          Cursor AI
        </span>
        <button
          className="model-selector"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setModelMenu({ x: rect.left, y: rect.bottom + 2 });
          }}
        >
          {model} <ChevronDown size={12} />
        </button>
        <button className="right-panel-close" title="Close AI Chat" onClick={onClose}>
          <X size={15} />
        </button>
      </div>

      <div className="chat-history">
        {messages.map((message, i) => (
          <div key={i} className={`chat-bubble ${message.role}`}>
            <div className="chat-role">{message.role === 'user' ? 'You' : 'Cursor'}</div>
            <div className="chat-text">{message.text}</div>
          </div>
        ))}
        {thinking && (
          <div className="chat-bubble assistant">
            <div className="chat-role">Cursor</div>
            <div className="chat-text chat-thinking">
              <span />
              <span />
              <span />
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="chat-input-row">
        <textarea
          className="chat-input"
          placeholder="Ask Cursor anything…"
          rows={2}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
        />
        <button className="chat-send" title="Send (Enter)" onClick={send} disabled={!input.trim() || thinking}>
          <SendHorizontal size={15} />
        </button>
      </div>

      {modelMenu && (
        <Dropdown x={modelMenu.x} y={modelMenu.y} onClose={() => setModelMenu(null)} minWidth={190}>
          {MODELS.map((m) => (
            <DropdownItem
              key={m}
              label={m === model ? `✓ ${m}` : m}
              onSelect={() => {
                setModel(m);
                setModelMenu(null);
              }}
            />
          ))}
        </Dropdown>
      )}
    </div>
  );
}
