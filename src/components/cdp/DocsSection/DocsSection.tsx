import React from 'react';
import { SubSection } from '@/components/cdp/SectionBlock/SectionBlock';
import { SWOTAnalysis } from '@/components/cdp/SWOTAnalysis/SWOTAnalysis';
import { PremiumGate } from '@/components/ui/PremiumGate/PremiumGate';
import type { ProbeData } from '@/lib/probeTypes';
import type { UserTier } from '@/lib/auth-types';

interface DocsSectionProps {
  data: ProbeData;
  userTier: UserTier;
}

export function DocsSection({ data, userTier }: DocsSectionProps) {
  const filings = [
    { icon: '📄', title: 'AOC-4 (Annual Financials)', meta: 'FY 2023-24 | Filed on: 13 Feb 2025' },
    { icon: '📄', title: 'MGT-7 (Annual Return)', meta: 'FY 2022-23 | Filed on: 20 Feb 2024' },
    { icon: '📅', title: 'Last AGM Date', meta: '30 Sep 2024' },
  ];

  return (
    /* Single gate covers the entire Documents & Filings section */
    <PremiumGate requiredTier="free" userTier={userTier} label="Documents &amp; Filings" id="gate-docs">
      <div>
        {/* MCA Financial Documents */}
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

        {/* SWOT Analysis (AI) */}
        <SubSection title="SWOT Analysis">
          <SWOTAnalysis swot={data.ai_swot ?? null} />
        </SubSection>

        {/* AI FAQs */}
        <SubSection title="AI Generated FAQs">
          <div style={{ padding: '24px 20px', color: 'var(--color-slate)', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-sans)', fontSize: '0.9rem', textAlign: 'center' }}>
            No standard FAQs automatically synthesized yet.
          </div>
        </SubSection>
      </div>
    </PremiumGate>
  );
}
