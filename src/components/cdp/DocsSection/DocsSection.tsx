import React from 'react';
import { SubSection } from '@/components/cdp/SectionBlock/SectionBlock';

export function DocsSection() {
  const filings = [
    { icon: '📄', title: 'AOC-4 (Annual Financials)', meta: 'FY 2023-24 | Filed on: 13 Feb 2025' },
    { icon: '📄', title: 'MGT-7 (Annual Return)', meta: 'FY 2022-23 | Filed on: 20 Feb 2024' },
    { icon: '📅', title: 'Last AGM Date', meta: '30 Sep 2024' },
  ];

  return (
    <div>
      <SubSection title="Latest Filings">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {filings.map((f, i) => (
            <div key={i} style={{
              display: 'flex',
              gap: '14px',
              alignItems: 'center',
              padding: '12px 16px',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--color-bg-primary)',
            }}>
              <span style={{ fontSize: '20px', flexShrink: 0 }}>{f.icon}</span>
              <div>
                <strong style={{ display: 'block', fontFamily: 'var(--font-sans)', fontSize: '0.88rem', color: 'var(--color-ink)', marginBottom: '2px' }}>{f.title}</strong>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--color-slate)' }}>{f.meta}</p>
              </div>
            </div>
          ))}
        </div>
      </SubSection>

      <SubSection title="DRHP Status">
        <div style={{ textAlign: 'center', padding: '24px 20px', color: 'var(--color-slate)', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-serif)', fontSize: '0.9rem', fontStyle: 'italic' }}>
          No DRHP filed — company is not currently pursuing an IPO.
        </div>
      </SubSection>
    </div>
  );
}
