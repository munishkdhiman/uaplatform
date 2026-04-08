'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import styles from './ChatWidget.module.css';
import type { ChatMessage, CompanyContext } from '@/app/api/ai/chat/route';

const FREE_MSG_LIMIT = 50;

const SUGGESTED_QUESTIONS = [
  'What is paid-up capital?',
  'How do I read a balance sheet?',
  'What is a director network?',
  'What makes a company premium unlisted?',
];

interface DisplayMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  isTyping?: boolean;
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<DisplayMessage[]>([
    {
      role: 'assistant',
      content: 'Hi! I\'m your UA Platform AI assistant. Ask me anything about unlisted companies, financials, or any company you\'re viewing. 💼',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [userMsgCount, setUserMsgCount] = useState(0);
  const [error, setError] = useState('');
  const pathname = usePathname();
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const barInputRef = useRef<HTMLInputElement>(null);

  const [companyContext, setCompanyContext] = useState<CompanyContext | undefined>(undefined);

  useEffect(() => {
    const cinMatch = pathname.match(/\/company\/([A-Z0-9]+)/);
    if (cinMatch) {
      setCompanyContext({ cin: cinMatch[1] });
    } else {
      setCompanyContext(undefined);
    }
  }, [pathname]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 200);
  }, [open]);

  const isAtLimit = userMsgCount >= FREE_MSG_LIMIT;
  const creditsRemaining = FREE_MSG_LIMIT - userMsgCount;

  const sendMessage = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    if (isAtLimit) {
      setError('You\'ve used all your free credits. Buy more to continue.');
      return;
    }

    setError('');
    setInput('');
    setOpen(true);
    const userMsg: DisplayMessage = { role: 'user', content: trimmed };
    setMessages((prev) => [...prev, userMsg, { role: 'assistant', content: '…', isTyping: true }]);
    setLoading(true);
    setUserMsgCount((c) => c + 1);

    const history: ChatMessage[] = messages
      .filter((m) => m.role !== 'system' && !m.isTyping)
      .map((m) => ({
        role: m.role === 'user' ? 'user' : 'model',
        content: m.content,
      }));
    history.push({ role: 'user', content: trimmed });

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history, context: companyContext }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessages((prev) => [
          ...prev.slice(0, -1),
          { role: 'assistant', content: `⚠ ${data.error ?? 'Something went wrong.'}` },
        ]);
      } else {
        setMessages((prev) => [
          ...prev.slice(0, -1),
          { role: 'assistant', content: data.content },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev.slice(0, -1),
        { role: 'assistant', content: '⚠ Network error. Please try again.' },
      ]);
    } finally {
      setLoading(false);
    }
  }, [messages, loading, isAtLimit, companyContext]);

  function handleBarKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      sendMessage(input);
    }
  }

  function handlePanelKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      sendMessage(input);
    }
  }

  const placeholder = companyContext?.cin
    ? `Ask about ${companyContext.cin} — IPO readiness, financials, news...`
    : 'Select a company to start asking...';

  return (
    <>
      {/* Slide-up Chat Panel */}
      <div className={`${styles.panel} ${open ? styles.panelOpen : ''}`} id="chat-panel">
        {/* Header */}
        <div className={styles.panelHeader}>
          <div className={styles.headerLeft}>
            <div className={styles.avatarDot}>✦</div>
            <div>
              <div className={styles.headerTitle}>UA AI Assistant</div>
              <div className={styles.headerSub}>
                {companyContext?.cin ? `Viewing: ${companyContext.cin}` : 'General Mode · gemini-flash'}
              </div>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={() => setOpen(false)} aria-label="Close chat">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Messages */}
        <div className={styles.messages} id="chat-messages">
          {messages.map((msg, i) => (
            <div key={i} className={`${styles.msg} ${msg.role === 'user' ? styles.msgUser : styles.msgAssistant}`}>
              {msg.isTyping ? (
                <div className={styles.typingDots}>
                  <span /><span /><span />
                </div>
              ) : (
                <div className={styles.msgContent}>{msg.content}</div>
              )}
            </div>
          ))}

          {messages.length === 1 && (
            <div className={styles.suggestions}>
              {SUGGESTED_QUESTIONS.map((q) => (
                <button key={q} className={styles.suggestion} onClick={() => sendMessage(q)}>
                  {q}
                </button>
              ))}
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Error / limit */}
        {(error || isAtLimit) && (
          <div className={styles.limitBanner}>
            {isAtLimit ? '🔒 All free credits used. Buy more to continue.' : error}
          </div>
        )}

        {/* Panel Input */}
        <div className={styles.panelInput}>
          <input
            ref={inputRef}
            className={styles.panelInputField}
            placeholder={isAtLimit ? 'Buy more credits to continue…' : placeholder}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handlePanelKeyDown}
            disabled={loading || isAtLimit}
            id="chat-input-panel"
          />
          <button
            className={styles.sendBtn}
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || loading || isAtLimit}
            id="chat-send-panel"
            aria-label="Send message"
          >
            {loading ? (
              <div className={styles.sendSpinner} />
            ) : (
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M2.01 21 23 12 2.01 3 2 10l15 2-15 2z" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Bottom Chat Bar (always visible) */}
      <div className={styles.chatBar} id="chat-bar">
        <div className={styles.chatBarInner}>
          <button className={styles.chatBarSparkle} onClick={() => setOpen(!open)} aria-label="Toggle AI chat">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 3v18M3 12h18M5.636 5.636l12.728 12.728M18.364 5.636 5.636 18.364" />
            </svg>
          </button>
          <input
            ref={barInputRef}
            className={styles.chatBarInput}
            placeholder={placeholder}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleBarKeyDown}
            onFocus={() => !open && setOpen(true)}
            id="chat-bar-input"
          />
          <button
            className={styles.chatBarSend}
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || loading}
            id="chat-bar-send"
            aria-label="Send"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M2.01 21 23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
          </button>
          <div className={styles.chatBarCredits}>
            {creditsRemaining} free credits · <a href="/subscriptions" className={styles.buyMore}>Buy more</a>
          </div>
        </div>
      </div>
    </>
  );
}
