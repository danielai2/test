import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, ChevronDown, X, Plus } from 'lucide-react';
import { useStore } from '../store';

interface Message {
  role: 'user' | 'assistant';
  text: string;
}

const MODELS = ['claude-3.5-sonnet', 'gpt-4o', 'claude-3-opus', 'o1-preview'];

export default function RightPanel() {
  const toggleRightPanel = useStore((s) => s.toggleRightPanel);
  const [model, setModel] = useState(MODELS[0]);
  const [modelOpen, setModelOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'user', text: 'How do I pass a title prop into the App component?' },
    {
      role: 'assistant',
      text: "In `index.tsx`, render `<App title=\"Daniel IDE\" />`. The `Props` interface in `App.tsx` already declares `title: string`, so it will type-check correctly.",
    },
    { role: 'user', text: 'Add a counter reset button.' },
    {
      role: 'assistant',
      text: 'Add a second button inside the container:\n\n```tsx\n<button onClick={() => setCount(0)}>\n  Reset\n</button>\n```',
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = () => {
    if (!input.trim()) return;
    const userText = input.trim();
    setMessages((m) => [...m, { role: 'user', text: userText }]);
    setInput('');
    setTimeout(() => {
      setMessages((m) => [
        ...m,
        {
          role: 'assistant',
          text: `I can help with that. Based on the open files in \`my-app\`, here's what I'd suggest for "${userText}". (This is a mock response from ${model}.)`,
        },
      ]);
    }, 400);
  };

  return (
    <div className="flex flex-col h-full" style={{ background: 'var(--bg-sidebar)' }}>
      <div
        className="flex items-center h-9 px-3 no-select"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <Sparkles size={15} style={{ color: '#6c38bc' }} />
        <span className="ml-1.5 text-[12px] font-semibold" style={{ color: 'var(--text-primary)' }}>
          Cursor AI
        </span>
        <div className="ml-auto flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
          <button title="New Chat">
            <Plus size={16} />
          </button>
          <button title="Close" onClick={toggleRightPanel}>
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
        {messages.map((m, i) => (
          <div key={i} className="flex flex-col">
            <span className="text-[11px] mb-1" style={{ color: 'var(--text-muted)' }}>
              {m.role === 'user' ? 'You' : 'Cursor AI'}
            </span>
            <div
              className="rounded-md px-3 py-2 text-[13px] leading-relaxed whitespace-pre-wrap"
              style={{
                background: m.role === 'user' ? 'var(--bg-tab-inactive)' : 'var(--bg-editor)',
                border: '1px solid var(--border)',
                color: 'var(--text-primary)',
              }}
            >
              {m.text}
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      <div className="p-2">
        <div
          className="rounded-md p-2"
          style={{ background: 'var(--bg-editor)', border: '1px solid var(--border)' }}
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            placeholder="Ask Cursor anything…"
            rows={2}
            className="w-full resize-none bg-transparent outline-none text-[13px]"
            style={{ color: 'var(--text-primary)' }}
          />
          <div className="flex items-center justify-between mt-1">
            <div className="relative">
              <button
                onClick={() => setModelOpen(!modelOpen)}
                className="flex items-center gap-1 text-[12px] px-1.5 py-0.5 rounded-sm"
                style={{ color: 'var(--text-muted)' }}
              >
                {model} <ChevronDown size={13} />
              </button>
              {modelOpen && (
                <div
                  className="absolute bottom-full mb-1 left-0 min-w-[170px] py-1 shadow-2xl rounded-sm z-30"
                  style={{ background: 'var(--dropdown-bg)', border: '1px solid var(--dropdown-border)' }}
                >
                  {MODELS.map((mo) => (
                    <button
                      key={mo}
                      className="block w-full px-3 py-1 text-left text-[12px]"
                      style={{ color: 'var(--text-primary)' }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--accent)')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                      onClick={() => {
                        setModel(mo);
                        setModelOpen(false);
                      }}
                    >
                      {mo}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              onClick={send}
              className="flex items-center justify-center h-6 w-6 rounded-sm text-white"
              style={{ background: '#6c38bc' }}
              title="Send"
            >
              <Send size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
