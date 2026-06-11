import { useState, useRef, useEffect } from 'react';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

const initialMessages: ChatMessage[] = [
  { role: 'user', text: 'What does the App component do?' },
  {
    role: 'assistant',
    text: 'The `App` component is a React functional component that accepts a `title` prop. It maintains a `count` state (starting at 0) and renders a container div with a heading showing the title, and a button that increments the count when clicked.',
  },
  { role: 'user', text: 'How can I reset the counter?' },
  {
    role: 'assistant',
    text: 'You can add a reset button:\n\n```tsx\n<button onClick={() => setCount(0)}>\n  Reset\n</button>\n```\n\nOr add a `reset` function to the state logic.',
  },
];

const models = ['claude-3.5-sonnet', 'claude-3-opus', 'gpt-4o', 'gpt-4-turbo', 'gemini-1.5-pro'];

interface Props {
  onClose: () => void;
  isLight?: boolean;
}

export default function RightPanel({ onClose, isLight }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [input, setInput] = useState('');
  const [model, setModel] = useState(models[0]);
  const [showModelMenu, setShowModelMenu] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = () => {
    const text = input.trim();
    if (!text) return;
    const userMsg: ChatMessage = { role: 'user', text };
    const fakeReply: ChatMessage = {
      role: 'assistant',
      text: `I understand you're asking about "${text.slice(0, 40)}...". Based on your code, I can see the React component structure. Would you like me to suggest improvements or explain specific parts?`,
    };
    setMessages(m => [...m, userMsg, fakeReply]);
    setInput('');
  };

  const bg = isLight ? '#F3F3F3' : '#252526';
  const borderColor = isLight ? '#E0E0E0' : '#3C3C3C';
  const textColor = isLight ? '#333333' : '#D4D4D4';
  const userBubble = isLight ? '#007ACC' : '#094771';
  const aiBubble = isLight ? '#E8E8E8' : '#2A2D2E';

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      background: bg,
      borderLeft: `1px solid ${borderColor}`,
      height: '100%',
      color: textColor,
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        padding: '8px 12px',
        borderBottom: `1px solid ${borderColor}`,
        flexShrink: 0,
        gap: 8,
      }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#007ACC" strokeWidth="2">
          <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z"/>
          <path d="M8 12h8M12 8l4 4-4 4"/>
        </svg>
        <span style={{ fontWeight: 600, fontSize: 13, flex: 1 }}>Cursor AI</span>

        {/* Model selector */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowModelMenu(m => !m)}
            style={{
              fontSize: 11,
              color: '#858585',
              border: '1px solid #3C3C3C',
              padding: '2px 6px',
              background: '#2A2A2A',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            {model} <span>▾</span>
          </button>
          {showModelMenu && (
            <div style={{
              position: 'absolute',
              right: 0,
              top: '100%',
              background: '#252526',
              border: '1px solid #3C3C3C',
              minWidth: 180,
              zIndex: 999,
              boxShadow: '0 4px 16px rgba(0,0,0,0.5)',
            }}>
              {models.map(m => (
                <div
                  key={m}
                  onClick={() => { setModel(m); setShowModelMenu(false); }}
                  style={{
                    padding: '5px 12px',
                    fontSize: 12,
                    cursor: 'pointer',
                    color: m === model ? '#007ACC' : '#D4D4D4',
                    background: m === model ? '#094771' : 'transparent',
                  }}
                  onMouseEnter={e => { if (m !== model) e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}
                  onMouseLeave={e => { if (m !== model) e.currentTarget.style.background = 'transparent'; }}
                >
                  {m}
                </div>
              ))}
            </div>
          )}
        </div>

        <button onClick={onClose} style={{ color: '#858585', fontSize: 16 }}
          onMouseEnter={e => (e.currentTarget.style.color = textColor)}
          onMouseLeave={e => (e.currentTarget.style.color = '#858585')}
        >×</button>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflow: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {messages.map((msg, i) => (
          <div key={i} style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start',
          }}>
            <div style={{
              maxWidth: '90%',
              padding: '6px 10px',
              background: msg.role === 'user' ? userBubble : aiBubble,
              color: msg.role === 'user' ? '#fff' : textColor,
              fontSize: 12,
              lineHeight: 1.5,
              whiteSpace: 'pre-wrap',
              borderRadius: msg.role === 'user' ? '8px 8px 0 8px' : '8px 8px 8px 0',
            }}>
              {msg.text}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{
        padding: 8,
        borderTop: `1px solid ${borderColor}`,
        display: 'flex',
        gap: 6,
        flexShrink: 0,
      }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
          placeholder="Ask Cursor anything…"
          style={{
            flex: 1,
            padding: '6px 8px',
            background: isLight ? '#E8E8E8' : '#3C3C3C',
            border: `1px solid ${borderColor}`,
            color: textColor,
            fontSize: 12,
          }}
        />
        <button
          onClick={sendMessage}
          style={{
            background: '#007ACC',
            color: '#fff',
            padding: '6px 12px',
            fontSize: 12,
            cursor: 'pointer',
          }}
        >
          Send
        </button>
      </div>
    </div>
  );
}
