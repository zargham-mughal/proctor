import { useEffect, useRef, useState } from 'react';

const GREETING = {
  role: 'assistant',
  text: "Hi! 👋 I'm the Proctor Assistant. Ask me how AI or automation could help your business.",
};

const SUGGESTIONS = ['What services do you offer?', 'How long does a project take?', 'Can you automate my invoices?'];

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([GREETING]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const listRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  async function send(text) {
    const content = text.trim();
    if (!content || loading) return;
    const next = [...messages, { role: 'user', text: content }];
    setMessages(next);
    setInput('');
    setLoading(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // The greeting is UI-only, so it isn't sent to the model.
        body: JSON.stringify({ messages: next.slice(1) }),
      });
      const data = await res.json().catch(() => ({}));
      const reply = res.ok ? data.reply : data.error || 'Something went wrong. Please try again.';
      setMessages((m) => [...m, { role: 'assistant', text: reply, error: !res.ok }]);
    } catch {
      setMessages((m) => [
        ...m,
        { role: 'assistant', text: "I couldn't connect right now. Please try again shortly.", error: true },
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  return (
    <div className="chatbot">
      {open && (
        <div className="chat-panel" role="dialog" aria-label="Proctor Assistant chat">
          <div className="chat-header">
            <div className="chat-title">
              <span className="logo-mark small">P</span>
              <div>
                <strong>Proctor Assistant</strong>
                <span className="chat-status">● Online</span>
              </div>
            </div>
            <button className="chat-close" aria-label="Close chat" onClick={() => setOpen(false)}>
              ✕
            </button>
          </div>

          <div className="chat-messages" ref={listRef}>
            {messages.map((m, i) => (
              <div key={i} className={`chat-msg ${m.role}${m.error ? ' error' : ''}`}>
                {m.text}
              </div>
            ))}
            {loading && (
              <div className="chat-msg assistant typing" aria-label="Assistant is typing">
                <span />
                <span />
                <span />
              </div>
            )}
            {messages.length === 1 && !loading && (
              <div className="chat-suggestions">
                {SUGGESTIONS.map((s) => (
                  <button key={s} onClick={() => send(s)}>
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form
            className="chat-input"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message…"
              maxLength={1000}
              aria-label="Message"
            />
            <button type="submit" disabled={!input.trim() || loading} aria-label="Send">
              ➤
            </button>
          </form>
        </div>
      )}

      <button className="chat-launcher" aria-label={open ? 'Close chat' : 'Open chat'} onClick={() => setOpen(!open)}>
        {open ? '✕' : '💬'}
      </button>
    </div>
  );
}
