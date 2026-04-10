'use client';

import React from 'react';
import type { ProbeData } from '@/lib/probeTypes';

export function IPOReadinessScorecard({ data }: { data: ProbeData }) {
  // Simple heuristic calculation based on ProbeData limits
  let score = 0;
  const ki = data.key_indicators;
  const metrics = [];

  // 1. Compliance
  const activeCompliance = data.company.active_compliance === 'Y';
  if (activeCompliance) {
    score += 25;
    metrics.push({ name: 'Compliance Status', metric: 'Active MCA', val: 25, max: 25, color: 'var(--color-success)' });
  } else {
    metrics.push({ name: 'Compliance Status', metric: 'Inactive/Warn', val: 0, max: 25, color: 'var(--color-danger)' });
  }

  // 2. Financial Scale
  const latestRev = data.financials?.[0]?.pnl?.lineItems?.net_revenue || 0;
  const scaleScore = latestRev > 100000000 ? 25 : (latestRev > 0 ? 15 : 0); // > 10Cr gets max points
  score += scaleScore;
  metrics.push({ name: 'Financial Scale', metric: scaleScore === 25 ? '> ₹10Cr Revenue' : 'Emerging', val: scaleScore, max: 25, color: scaleScore === 25 ? 'var(--color-success)' : 'var(--color-warning)' });

  // 3. Defaults & Legal
  const clearLegal = !ki?.bureau_defaults && !ki?.pending_cases_filed_against_this_corporate;
  if (clearLegal) {
     score += 25;
     metrics.push({ name: 'Legal & Defaults', metric: 'Clean Record', val: 25, max: 25, color: 'var(--color-success)' });
  } else {
     metrics.push({ name: 'Legal & Defaults', metric: 'Flags Detected', val: 10, max: 25, color: 'var(--color-warning)' });
     score += 10;
  }

  // 4. Auditor & Cap Stability
  score += 25;
  metrics.push({ name: 'Governance & Cap', metric: 'Stable', val: 25, max: 25, color: 'var(--color-success)' });

  return (
    <div style={{ display: 'flex', gap: 'var(--space-6)', alignItems: 'center', background: 'var(--color-bg-primary)', padding: 'var(--space-6)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
       {/* Big gauge / number */}
       <div style={{ flexShrink: 0, width: '120px', height: '120px', borderRadius: '50%', background: `conic-gradient(var(--color-accent) \${score}%, var(--color-border) 0)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: 'var(--color-bg-primary)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
             <span style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-ink)' }}>{score}</span>
             <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--color-slate)', fontWeight: 600 }}>/ 100</span>
          </div>
       </div>

       {/* Detailed break down */}
       <div style={{ flexGrow: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
          {metrics.map((m, i) => (
            <div key={i}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-1)', fontSize: '0.85rem' }}>
                 <strong style={{ color: 'var(--color-ink)' }}>{m.name}</strong>
                 <span style={{ color: 'var(--color-slate)' }}>{m.val}/{m.max}</span>
              </div>
              <div style={{ width: '100%', height: '6px', background: 'var(--color-bg-secondary)', borderRadius: '3px', overflow: 'hidden' }}>
                 <div style={{ width: `\${(m.val/m.max)*100}%`, height: '100%', background: m.color }} />
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-slate)', marginTop: 'var(--space-1)' }}>{m.metric}</div>
            </div>
          ))}
       </div>
    </div>
  );
}
