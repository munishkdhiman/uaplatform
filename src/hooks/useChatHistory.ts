import { useState, useEffect } from 'react';
import type { DisplayMessage } from '@/components/chat/ChatWidget/ChatWidget';

// Interface matching the internal component requirements
export interface ChatLog {
  cin: string;
  timestamp: number;
  messages: DisplayMessage[];
}

const STORAGE_KEY = 'ua_chat_histories';

export function useChatHistory() {
  const [histories, setHistories] = useState<Record<string, ChatLog>>({});

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setHistories(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to load chat history:', e);
    }
  }, []);

  const saveMessage = (cin: string, messages: DisplayMessage[]) => {
    setHistories(prev => {
      const updated = {
        ...prev,
        [cin]: {
          cin,
          timestamp: Date.now(),
          messages
        }
      };
      
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {
        console.error('Failed to save chat history:', e);
      }
      
      return updated;
    });
  };

  const getHistoryList = () => {
     return Object.values(histories).sort((a, b) => b.timestamp - a.timestamp);
  };

  return {
    histories,
    saveMessage,
    getHistoryList
  };
}
