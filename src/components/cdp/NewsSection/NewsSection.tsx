'use client';

import React from 'react';
import { SubSection } from '@/components/cdp/SectionBlock/SectionBlock';
import type { ProbeData } from '@/lib/probeTypes';

export function NewsSection({ data }: { data: ProbeData }) {
  const articles = data.ai_news || [];

  if (articles.length === 0) {
    return (
      <SubSection title="Recent News">
        <div style={{ padding: '20px', textAlign: 'center', color: 'var(--color-slate)', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-sm)' }}>
          No recent news found or analyzed for this company.
        </div>
      </SubSection>
    );
  }

  const sentimentStyles: Record<string, { borderLeft: string; badgeBg: string; badgeColor: string; }> = {
    Positive: { borderLeft: '4px solid var(--color-success)', badgeBg: 'var(--color-success-dim)', badgeColor: 'var(--color-success)' },
    Negative: { borderLeft: '4px solid var(--color-danger)', badgeBg: 'var(--color-danger-dim)', badgeColor: 'var(--color-danger)' },
    Neutral: { borderLeft: '4px solid var(--color-slate)', badgeBg: 'var(--color-bg-secondary)', badgeColor: 'var(--color-slate)' },
  };

  const counts = articles.reduce((acc, a) => { acc[a.sentiment] = (acc[a.sentiment] || 0) + 1; return acc; }, {} as Record<string, number>);

  return (
    <SubSection title="Recent News">
      <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
        <div style={{ fontSize: '0.8rem', padding: '4px 10px', borderRadius: '12px', background: sentimentStyles.Positive.badgeBg, color: sentimentStyles.Positive.badgeColor, fontWeight: 600 }}>Positive: {counts.Positive || 0}</div>
        <div style={{ fontSize: '0.8rem', padding: '4px 10px', borderRadius: '12px', background: sentimentStyles.Neutral.badgeBg, color: sentimentStyles.Neutral.badgeColor, fontWeight: 600 }}>Neutral: {counts.Neutral || 0}</div>
        <div style={{ fontSize: '0.8rem', padding: '4px 10px', borderRadius: '12px', background: sentimentStyles.Negative.badgeBg, color: sentimentStyles.Negative.badgeColor, fontWeight: 600 }}>Negative: {counts.Negative || 0}</div>
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {articles.map((article, i) => (
          <a
            key={i}
            href={article.link}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'block',
              padding: '12px 16px',
              background: 'var(--color-bg-primary)',
              border: '1px solid var(--color-border)',
              borderLeft: sentimentStyles[article.sentiment]?.borderLeft || sentimentStyles.Neutral.borderLeft,
              borderRadius: 'var(--radius-sm)',
              textDecoration: 'none',
              transition: 'all var(--transition-fast)'
            }}
            onMouseOver={(e) => { e.currentTarget.style.borderColor = 'var(--color-accent)'; e.currentTarget.style.transform = 'translateX(2px)'; }}
            onMouseOut={(e) => { e.currentTarget.style.borderColor = 'var(--color-border)'; e.currentTarget.style.transform = 'translateY(0)'; }}
          >
            <h4 style={{ margin: '0 0 6px 0', fontSize: '0.9rem', color: 'var(--color-ink)', fontFamily: 'var(--font-sans)', lineHeight: 1.4 }}>
              {article.title}
            </h4>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-slate)', fontFamily: 'var(--font-mono)' }}>
                {new Date(article.publishedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
              <span style={{ 
                fontSize: '0.7rem', 
                padding: '2px 8px', 
                borderRadius: '10px', 
                background: sentimentStyles[article.sentiment]?.badgeBg || sentimentStyles.Neutral.badgeBg,
                color: sentimentStyles[article.sentiment]?.badgeColor || sentimentStyles.Neutral.badgeColor,
                fontWeight: 600,
                textTransform: 'uppercase'
              }}>
                {article.sentiment}
              </span>
            </div>
          </a>
        ))}
      </div>
    </SubSection>
  );
}
