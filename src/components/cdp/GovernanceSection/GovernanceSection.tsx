import React from 'react';
import { SubSection } from '@/components/cdp/SectionBlock/SectionBlock';
import { ChargesSection } from '@/components/cdp/CapTableTab/ChargesSection';
import { mapCharges } from '@/lib/probeMapper';
import type { ProbeData } from '@/lib/probeTypes';

export function GovernanceSection({ data }: { data: ProbeData }) {
  const ki = data?.key_indicators;
  const charges = mapCharges(
    data.company.sum_of_charges,
    data.charge_sequence as never[],
    data.open_charges as never[]
  );

  return (
    <div>
      {/* Compliance Status Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginBottom: '0' }}>
        <ComplianceItem
          label="Bureau Defaults"
          value={ki?.bureau_defaults ? 'Reported' : 'None Detected'}
          ok={!ki?.bureau_defaults}
        />
        <ComplianceItem
          label="Legal Cases (Pending)"
          value={ki?.pending_cases_filed_against_this_corporate ? 'Cases Pending' : 'None Detected'}
          ok={!ki?.pending_cases_filed_against_this_corporate}
        />
        <ComplianceItem
          label="GST Filing Status"
          value={ki?.gst_filing_delay ? 'Delays Observed' : 'Timely'}
          ok={!ki?.gst_filing_delay}
        />
        <ComplianceItem
          label="EPF Payment Status"
          value={ki?.epf_payment_delay ? 'Delays Observed' : 'Timely'}
          ok={!ki?.epf_payment_delay}
        />
        <ComplianceItem label="MCA Compliance" value="ACTIVE" ok={true} />
        <ComplianceItem label="Auditor Remarks" value="No Adverse Remarks" ok={true} />
      </div>

      {/* Charges & Liens — correctly placed under Governance */}
      <SubSection title="Charges & Liens">
        <ChargesSection charges={charges} />
      </SubSection>
    </div>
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
