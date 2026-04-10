'use client';
import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import styles from './ChatWidget.module.css';
import type { CompanyContext } from '@/app/api/ai/chat/route';

export interface DisplayMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  isTyping?: boolean;
}

export function ChatWidget() {
  const router = useRouter();
  const pathname = usePathname();
  const [companyContext, setCompanyContext] = useState<CompanyContext | undefined>(undefined);

  // Hide floating widget entirely on the dedicated /chat route
  const isChatRoute = pathname === '/chat';

  useEffect(() => {
    const cinMatch = pathname.match(/\/company\/([A-Z0-9]+)/);
    if (cinMatch) {
      setCompanyContext({ cin: cinMatch[1] });
    } else {
      setCompanyContext(undefined);
    }
  }, [pathname]);

  const navToChatInbox = () => {
     if (companyContext?.cin) {
         router.push(`/chat?cin=${companyContext.cin}`);
     } else {
         router.push('/chat');
     }
  };

  if (isChatRoute || pathname.startsWith('/admin')) return null;

  const placeholder = companyContext?.cin
    ? `Ask about ${companyContext.cin} — IPO... ✦`
    : 'Open AI Assistant ✦';

  return (
      <div className={styles.chatBar} id="chat-bar" onClick={navToChatInbox} style={{ cursor: 'pointer' }}>
        <div className={styles.chatBarInner}>
          <button className={styles.chatBarSparkle} aria-label="Toggle AI chat" onClick={navToChatInbox}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 3v18M3 12h18M5.636 5.636l12.728 12.728M18.364 5.636 5.636 18.364" />
            </svg>
          </button>
          
          <div style={{ flex: 1, paddingLeft: '12px', color: 'var(--color-slate)', fontSize: '0.9rem', fontWeight: 500 }}>
             {placeholder}
          </div>
          
          <button className={styles.chatBarSend} aria-label="Open" onClick={navToChatInbox}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
               <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      </div>
  );
}
