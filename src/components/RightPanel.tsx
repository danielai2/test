import { useState } from 'react';
import { X, Send, ChevronDown } from 'lucide-react';

interface RightPanelProps {
  onClose: () => void;
}

const MOCK_CHAT = [
  {
    role: 'user' as const,
    text: 'How do I add state to this React component?',
  },
  {
    role: 'assistant' as const,
    text: 'You can use the `useState` hook. I see you already have it in App.tsx — add more state variables with `const [value, setValue] = useState(initialValue)`.',
  },
];

export function RightPanel({ onClose }: RightPanelProps) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState(MOCK_CHAT);

  const send = () => {
    if (!input.trim()) return;
    setMessages((m) => [
      ...m,
      { role: 'user', text: input },
      { role: 'assistant', text: 'This is a mock response from Cursor AI. In a real IDE, I would help you with your code!' },
    ]);
    setInput('');
  };

  return (
    <div className="flex h-full flex-col bg-ide-sidebar border-l border-ide-border">
      <div className="flex h-[35px] shrink-0 items-center justify-between border-b border-ide-border px-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-ide-text">Cursor AI</span>
          <button type="button" className="flex items-center gap-1 text-[10px] text-ide-muted hover:text-ide-text">
            claude-3.5-sonnet
            <ChevronDown size={12} />
          </button>
        </div>
        <button type="button" className="text-ide-muted hover:text-ide-text" onClick={onClose}>
          <X size={14} />
        </button>
      </div>

      <div className="flex-1 overflow-auto p-3 space-y-3">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`text-xs leading-relaxed p-2.5 ${
              msg.role === 'user'
                ? 'bg-ide-selection text-ide-text ml-4'
                : 'bg-ide-editor text-ide-text mr-4 border border-ide-border'
            }`}
          >
            {msg.text}
          </div>
        ))}
      </div>

      <div className="shrink-0 border-t border-ide-border p-2">
        <div className="flex items-end gap-2 bg-ide-editor border border-ide-border p-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Cursor anything…"
            rows={2}
            className="flex-1 bg-transparent text-xs text-ide-text resize-none outline-none"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
          />
          <button
            type="button"
            className="text-ide-muted hover:text-ide-accent p-1"
            onClick={send}
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
