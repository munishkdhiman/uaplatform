'use client';

import React from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function PromptsAdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  if (status === 'unauthenticated' || (session && session.user.role !== 'admin')) {
    if (typeof window !== 'undefined') router.replace('/login');
    return null;
  }

  const defaultPrompts = [
    { type: 'SWOT Analysis', identifier: 'swot', model: 'DEEP_MODEL', lastUpdated: '2026-03-12' },
    { type: 'Astrological Insights', identifier: 'astro', model: 'SMART_MODEL', lastUpdated: '2026-04-01' },
    { type: 'News Sentiment', identifier: 'news', model: 'DEEP_MODEL', lastUpdated: '2026-04-08' },
    { type: 'Company FAQ (100w)', identifier: 'descHundred', model: 'SMART_MODEL', lastUpdated: '2026-02-14' },
    { type: 'IPO Summary', identifier: 'ipo', model: 'DEEP_MODEL', lastUpdated: '2026-04-09' },
  ];

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <header style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--color-ink)', marginBottom: '8px' }}>Prompt Engine Configuration</h1>
        <p style={{ color: 'var(--color-slate)', fontSize: '0.95rem' }}>Manage the default zero-shot system prompts sent to Gemini for AI generation.</p>
      </header>

      <div style={{ display: 'grid', gap: '20px' }}>
        {defaultPrompts.map((prompt, i) => (
          <div key={i} style={{ background: 'var(--color-bg-primary)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: '24px' }}>
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--color-ink)' }}>{prompt.type} 
                   <span style={{ marginLeft: '12px', fontSize: '0.75rem', background: 'var(--color-bg-secondary)', padding: '4px 8px', borderRadius: '4px', color: 'var(--color-slate)' }}>{prompt.identifier}</span>
                </h3>
                <span style={{ fontSize: '0.85rem', color: 'var(--color-slate)' }}>Model: <strong>{prompt.model}</strong></span>
             </div>
             
             <textarea 
                defaultValue={`You are a senior financial analyst. Based on the provided context for ${prompt.identifier}, please output a valid JSON...`}
                style={{
                   width: '100%',
                   height: '100px',
                   padding: '12px',
                   fontFamily: 'var(--font-mono)',
                   fontSize: '0.85rem',
                   lineHeight: 1.5,
                   background: 'var(--color-bg-secondary)',
                   border: '1px solid var(--color-border)',
                   borderRadius: 'var(--radius-sm)',
                   color: 'var(--color-ink)',
                   resize: 'vertical',
                   marginBottom: '16px'
                }}
             />

             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-slate)' }}>Last updated: {prompt.lastUpdated}</span>
                <div style={{ display: 'flex', gap: '12px' }}>
                   <button style={{ background: 'transparent', border: '1px solid var(--color-border)', padding: '8px 16px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600, color: 'var(--color-ink)' }}>Test Prompt</button>
                   <button style={{ background: 'var(--color-primary)', border: 'none', padding: '8px 16px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600, color: '#fff' }}>Save Template</button>
                </div>
             </div>
          </div>
        ))}
      </div>
    </div>
  );
}
