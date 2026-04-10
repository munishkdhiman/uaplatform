'use client';

import React from 'react';
import type { ProbeData } from '@/lib/probeTypes';

export function McapEbitdaCard({ data }: { data: ProbeData }) {
  // Extract latest financials
  const latestFinancials = data.financials?.[0];
  const ebitda = latestFinancials?.pnl?.lineItems?.operating_profit;
  
  // Need CMP and Shares
  const cmpRaw = (data as any).indicative_price?.price;
  const cmp = typeof cmpRaw === 'number' ? cmpRaw : null;
  const shares = data.company.paid_up_capital && data.company.paid_up_capital > 0 
      ? data.company.paid_up_capital / 10 
      : 0; // Assume FV 10 if unknown
      
  const totalDebt = latestFinancials?.bs?.subTotals?.total_debt || 0;
  const cash = latestFinancials?.bs?.assets?.cash_and_bank_balances || 0;

  if (cmp === null || !ebitda || shares === 0) {
    return (
      <div style={{ color: 'var(--color-slate)', fontStyle: 'italic', fontSize: '0.85rem' }}>
        Insufficient data to compute Enterprise Value to EBITDA. CMP or reliable EBITDA metrics missing.
      </div>
    );
  }

  const mcap = cmp * shares;
  const ev = mcap + totalDebt - cash;
  const evEbitda = Number((ev / ebitda).toFixed(2));

  return (
    <div style={{ padding: 'var(--space-4)', background: 'var(--color-bg-primary)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
       <div style={{ fontSize: '0.8rem', color: 'var(--color-slate)', textTransform: 'uppercase', marginBottom: 'var(--space-2)' }}>EV / EBITDA Multiple</div>
       <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--space-2)' }}>
          <span style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--color-ink)' }}>{evEbitda}x</span>
       </div>
       <div style={{ marginTop: 'var(--space-4)', fontSize: '0.85rem', color: 'var(--color-slate)', display: 'grid', gridTemplateColumns: 'minmax(80px, 1fr) minmax(80px, 1fr)', gap: 'var(--space-2)' }}>
          <div>
            <strong>MCAP:</strong><br/> ₹{(mcap / 10000000).toFixed(2)} Cr
          </div>
          <div>
            <strong>EBITDA:</strong><br/> ₹{(ebitda / 10000000).toFixed(2)} Cr
          </div>
       </div>
    </div>
  );
}
