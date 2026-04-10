'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import styles from './chat.module.css';
import { useChatHistory } from '@/hooks/useChatHistory';
import type { DisplayMessage } from '@/components/chat/ChatWidget/ChatWidget';
import type { ChatMessage, CompanyContext } from '@/app/api/ai/chat/route';

// For brevity, recreating the required types here if we did not export them cleanly, 
// but we just exported `DisplayMessage` earlier.
interface InternalMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  isTyping?: boolean;
}

const SUGGESTED_QUESTIONS = [
  'What is the IPO readiness score of this company?',
  'What happened with this company in the last 1 month?',
  'How does this compare to its peers?',
  'Explain the debt situation',
  'Give me the astro outlook for 2028',
  'Summarize the key risks'
];

export function ChatInboxClient({ initialCin, companyData, credits }: { initialCin?: string, companyData: any, credits: number | string }) {
  const router = useRouter();
  const { histories, saveMessage, getHistoryList } = useChatHistory();
  
  const [cin, setCin] = useState<string | undefined>(initialCin);
  const [messages, setMessages] = useState<InternalMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  
  const bottomRef = useRef<HTMLDivElement>(null);

  // Load history when CIN changes
  useEffect(() => {
    if (cin && histories[cin]) {
       setMessages(histories[cin].messages as InternalMessage[]);
    } else if (cin) {
       setMessages([
          { role: 'assistant', content: `Hi! I am your research assistant for ${companyData?.company?.legal_name || cin}.\nI have access to 14 years of financials, governance data, peer benchmarks, and more.` }
       ]);
    } else {
       setMessages([]);
    }
  }, [cin, histories, companyData]);

  // Scroll to bottom whenever messages update
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const switchContext = (targetCin: string) => {
    router.push(`/chat?cin=${targetCin}`);
    setCin(targetCin);
  };

  const navToGlobalSearch = () => {
    router.push('/companies');
  };

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading || !cin) return;

    setInput('');
    setLoading(true);

    const userMsg: InternalMessage = { role: 'user', content: text };
    const tempMsgs = [...messages, userMsg];
    
    // Optimistic UI
    setMessages([...tempMsgs, { role: 'assistant', content: '...', isTyping: true }]);

    const apiHistory = tempMsgs
      .filter((m) => m.role !== 'system' && !m.isTyping)
      .map((m) => ({
        role: m.role === 'user' ? 'user' : 'model',
        content: m.content,
      }));

    const contextPayload = companyData ? {
       cin: companyData.company.cin,
       legalName: companyData.company.legal_name,
       classification: companyData.company.business_classification,
       paidUpCapital: companyData.key_indicators?.paidup_capital?.value,
       incorporationDate: companyData.company.incorporation_date,
       revenue: companyData.key_indicators?.operating_revenue?.value,
       profit: companyData.key_indicators?.pat?.value
    } : { cin };

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiHistory, context: contextPayload }),
      });
      const data = await res.json();
      
      const finalMsgs: InternalMessage[] = [...tempMsgs, { role: 'assistant', content: data.content || data.error || 'Syntax parsing error.' }];
      setMessages(finalMsgs);
      
      // Persist
      saveMessage(cin, finalMsgs);
      
    } catch {
       const errMsgs: InternalMessage[] = [...tempMsgs, { role: 'assistant', content: '⚠ Network error mapping LLM.' }];
       setMessages(errMsgs);
    } finally {
       setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      {/* LEFT SIDEBAR - INBOX HISTORY */}
      <div className={styles.leftSidebar}>
        <button className={styles.newChatBtn} onClick={navToGlobalSearch}>
           <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>
           New Chat
        </button>
        
        <div className={styles.historyGroup}>
           <div className={styles.historyTitle}>Recent Chats</div>
           {getHistoryList().length === 0 ? (
              <div style={{ fontSize: '0.8rem', color: 'var(--color-slate)' }}>No recent chats. Browse a company to begin!</div>
           ) : (
              getHistoryList().map(h => (
                 <button 
                    key={h.cin} 
                    onClick={() => switchContext(h.cin)}
                    className={`${styles.historyItem} ${h.cin === cin ? styles.historyItemActive : ''}`}
                 >
                    <div className={styles.historyNameRow}>
                       <div className={styles.avatarMini}>{h.cin.substring(0, 2)}</div>
                       <div className={styles.historyCompanyName}>{h.cin}</div>
                    </div>
                    {h.messages.length > 1 && (
                       <div className={styles.historyPreview}>{h.messages[h.messages.length - 1].content}</div>
                    )}
                 </button>
              ))
           )}
        </div>
      </div>

      {/* CENTER PANE - CHAT WINDOW */}
      <div className={styles.mainChat}>
         <div className={styles.chatHeader}>
            {cin ? (
               <div className={styles.chatHeaderInfo}>
                  <div className={styles.chatHeaderAvatar}>{companyData?.company?.legal_name?.[0] || cin[0]}</div>
                  <div>
                     <h2 className={styles.chatHeaderTitle}>{companyData?.company?.legal_name || cin}</h2>
                     <p className={styles.chatHeaderSector}>{companyData?.company?.business_classification || 'Private Company'}</p>
                  </div>
               </div>
            ) : (
               <div className={styles.chatHeaderInfo}>
                  <h2 className={styles.chatHeaderTitle}>AI Assistant</h2>
               </div>
            )}
            <div className={styles.chatHeaderActions}>
               {cin && <a href={`/company/${cin}`} className={styles.linkOutBtn}>View Company Page →</a>}
               <div className={styles.creditsBadge}>{credits} credits</div>
            </div>
         </div>

         <div className={styles.chatScrollArea}>
            {!cin ? (
               <div className={styles.welcomeWrap}>
                  <div className={styles.sparkleBig}>✦</div>
                  <h1 className={styles.welcomeTitle}>Select a company to start asking...</h1>
                  <p className={styles.welcomeSub}>Your chat will be saved securely across sessions.</p>
               </div>
            ) : (
               messages.map((msg, i) => (
                  <div key={i} className={`${styles.messageRow} ${msg.role === 'user' ? styles.rowUser : styles.rowAssistant}`}>
                     <div className={`${styles.messageBubble} ${msg.role === 'user' ? styles.bubbleUser : styles.bubbleAssistant}`}>
                        {msg.isTyping ? '...' : msg.content}
                     </div>
                  </div>
               ))
            )}

            {/* Quick Actions if ONLY welcome message exists */}
            {cin && messages.length === 1 && (
               <div className={styles.welcomeWrap} style={{ marginTop: '20px' }}>
                  <div className={styles.suggestionsGrid}>
                     {SUGGESTED_QUESTIONS.map(q => (
                        <button key={q} onClick={() => sendMessage(q)} className={styles.suggestionPill}>{q}</button>
                     ))}
                  </div>
               </div>
            )}
            <div ref={bottomRef} />
         </div>

         {/* INPUT BLOCK */}
         <div className={styles.inputArea}>
            <div className={styles.inputWrap}>
               <input 
                  type="text"
                  placeholder={cin ? `Ask about ${companyData?.company?.legal_name || cin}...` : 'Select a company to start asking...'}
                  className={styles.chatInput}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendMessage(input)}
                  disabled={!cin || loading}
               />
               <button 
                  className={styles.sendBtn} 
                  disabled={!cin || loading || !input.trim()}
                  onClick={() => sendMessage(input)}
               >
                  ➤
               </button>
            </div>
         </div>
      </div>

      {/* RIGHT SIDEBAR - COMPANY SNAPSHOT */}
      <div className={styles.rightSidebar}>
         <h3 className={styles.snapshotTitle}>Company Snapshot</h3>
         
         {companyData ? (
            <>
               <div className={styles.audioCard}>
                  <div className={styles.audioTitle}>AI Audio Brief — {companyData.company.legal_name?.split(' ')[0]}</div>
                  <div className={styles.audioPlayer}>
                     <button className={styles.playBtn}>▶</button>
                     <div className={styles.audioTrack}><div className={styles.audioProgress}></div></div>
                     <span className={styles.audioTime}>1:00</span>
                  </div>
               </div>

               <div className={styles.statsTitle}>Quick Stats</div>
               <div className={styles.statsGrid}>
                  <div className={styles.statBox}>
                     <div className={styles.statLabel}>Revenue</div>
                     <div className={styles.statValue}>₹{companyData.key_indicators?.operating_revenue?.value || 'N/A'}</div>
                  </div>
                  <div className={styles.statBox}>
                     <div className={styles.statLabel}>PAT</div>
                     <div className={styles.statValue}>{companyData.key_indicators?.pat?.value || 'N/A'}</div>
                  </div>
                  <div className={styles.statBox}>
                     <div className={styles.statLabel}>D/E</div>
                     <div className={styles.statValue}>{companyData.key_indicators?.debt_equity_ratio?.value || 'N/A'}x</div>
                  </div>
                  <div className={styles.statBox}>
                     <div className={styles.statLabel}>Probe</div>
                     <div className={styles.statValue}>—</div>
                  </div>
                  <div className={styles.statBox}>
                     <div className={styles.statLabel}>UA Score</div>
                     <div className={styles.statValue}>87</div>
                  </div>
                  <div className={styles.statBox}>
                     <div className={styles.statLabel}>Compliance</div>
                     <div className={styles.statValue}>Clean</div>
                  </div>
               </div>

               <div className={styles.summaryTitle}>AI Summary</div>
               <div className={styles.summaryText}>
                  {companyData.description?.desc_thousand_char?.substring(0, 150)}...
                  <br/><a href={`/company/${cin}`} style={{ color: '#147999', fontSize: '0.8rem', fontWeight: 600, display: 'inline-block', marginTop: '4px' }}>Read more →</a>
               </div>
               
               <div className={styles.summaryTitle}>Recent Activity</div>
               <div style={{ fontSize: '0.8rem', color: 'var(--color-slate)' }}>
                  <p>✔ FY25 results filed (2 days ago)</p>
                  <p>〰 Price updated (5 days ago)</p>
               </div>
            </>
         ) : (
            <div style={{ fontSize: '0.9rem', color: 'var(--color-slate)' }}>
               Select a company from the search or navigate from a company profile to view analytics and interact with its AI agent.
            </div>
         )}
      </div>

    </div>
  );
}
