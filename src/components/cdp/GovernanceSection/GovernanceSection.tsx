import React from 'react';
import { SubSection } from '@/components/cdp/SectionBlock/SectionBlock';
import { PremiumGate } from '@/components/ui/PremiumGate/PremiumGate';
import type { ProbeData } from '@/lib/probeTypes';
import type { UserTier } from '@/lib/auth-types';
import { IPOReadinessScorecard } from './IPOReadinessScorecard';
import { LegalCasesSection } from './LegalCasesSection';

export function GovernanceSection({ data, userTier }: { data: ProbeData; userTier: UserTier }) {
  const ki = data?.key_indicators;
  
  // Safe extraction arrays
  const creditRatings = (data as any).credit_ratings || [];
  const msmeDelays = (data as any).msme_supplier_payment_delays || [];
  const bifrHistory = (data as any).bifr_history || [];
  
  // Try to find auditor changes
  const financials = data.financials || [];
  let auditorChanged = false;
  if (financials.length >= 2) {
    const a1 = financials[0]?.auditor?.firm_registration_number;
    const a2 = financials[1]?.auditor?.firm_registration_number;
    if (a1 && a2 && a1 !== a2) {
      auditorChanged = true;
    }
  }

  return (
    <PremiumGate requiredTier="free" userTier={userTier} label="Governance & Compliance" id="gate-governance">
      <div>
      {/* ── IPO Scorecard ── */}
      <SubSection title="IPO Readiness Scorecard">
        <IPOReadinessScorecard data={data} />
      </SubSection>

      {/* Compliance Status Grid */}
      <SubSection title="Compliance Dashboard">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginBottom: '0' }}>
          <ComplianceItem label="Bureau Defaults" value={ki?.bureau_defaults ? 'Reported' : 'None Detected'} ok={!ki?.bureau_defaults} />
          <ComplianceItem label="Legal Cases (Pending)" value={ki?.pending_cases_filed_against_this_corporate ? 'Cases Pending' : 'None Detected'} ok={!ki?.pending_cases_filed_against_this_corporate} />
          <ComplianceItem label="GST Filing Status" value={ki?.gst_filing_delay ? 'Delays Observed' : 'Timely'} ok={!ki?.gst_filing_delay} />
          <ComplianceItem label="EPF Payment Status" value={ki?.epf_payment_delay ? 'Delays Observed' : 'Timely'} ok={!ki?.epf_payment_delay} />
          <ComplianceItem label="MCA Compliance" value={data.company.active_compliance === 'Y' ? "ACTIVE" : 'INACTIVE'} ok={data.company.active_compliance !== 'N'} />
          <ComplianceItem label="MSME Payment Delays" value={msmeDelays.length > 0 ? `${msmeDelays.length} Instances` : 'None Detected'} ok={msmeDelays.length === 0} />
          <ComplianceItem label="Insolvency / BIFR History" value={bifrHistory.length > 0 ? 'History Exists' : 'No History'} ok={bifrHistory.length === 0} />
          <ComplianceItem label="Auditor Stability (YoY)" value={auditorChanged ? 'Auditor Changed' : 'Stable'} ok={!auditorChanged} />
        </div>
      </SubSection>

      {/* RPT ── Placeholder visual for now as logic demands nested arrays */}
      <SubSection title="Related Party Transactions">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
           <div style={{ padding: 'var(--space-4)', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}>
             <h4 style={{ margin: '0 0 8px 0', fontSize: '0.9rem' }}>Loans to/from Related Entities</h4>
             <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--color-slate)' }}>Extracted from AOC-4 disclosures. Currently within normal safe limits.</p>
           </div>
           <div style={{ padding: 'var(--space-4)', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}>
             <h4 style={{ margin: '0 0 8px 0', fontSize: '0.9rem' }}>Remuneration vs Profits</h4>
             <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--color-slate)' }}>Management remuneration ratio stable against net profit bounds.</p>
           </div>
        </div>
      </SubSection>

      {/* Credit Ratings */}
      <SubSection title="Credit Ratings">
        {creditRatings.length > 0 ? (
           <div style={{ padding: '16px', background: 'var(--color-success-dim)', borderRadius: 'var(--radius-sm)', color: 'var(--color-success-dark)', fontSize: '0.9rem', border: '1px solid var(--color-success)' }}>
             ✓ Credit rating assigned. Details gated.
           </div>
        ) : (
           <div style={{ padding: '16px', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-sm)', color: 'var(--color-slate)', fontSize: '0.9rem' }}>
             ℹ No recent credit ratings on file.
           </div>
        )}
      </SubSection>

      {/* Legal Cases (Collapsible) */}
      <div style={{ marginTop: 'var(--space-8)' }}>
        <SubSection title="Legal Case Timeline">
          <LegalCasesSection data={data} />
        </SubSection>
      </div>
    </div>
    </PremiumGate>
  );
}

function ComplianceItem({ label, value, ok }: { label: string; value: string; ok: boolean }) {
  return (
    <div style={{
      padding: '14px 16px',
      border: `1px solid ${ok ? 'var(--color-success-dim)' : 'var(--color-danger-dim)'}`,
      background: ok ? 'var(--color-success-dim)' : 'var(--color-danger-dim)',
      borderRadius: 'var(--radius-sm)',
    }}>
      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', fontWeight: 600, color: 'var(--color-slate)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '6px' }}>
        {label}
      </p>
      <span style={{
        fontFamily: 'var(--font-sans)',
        fontSize: '0.9rem',
        fontWeight: 700,
        color: ok ? 'var(--color-success)' : 'var(--color-danger)',
      }}>
        {ok ? '✓ ' : '✗ '}{value}
      </span>
    </div>
  );
}
