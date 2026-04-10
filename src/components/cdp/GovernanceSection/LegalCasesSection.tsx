'use client';

import React, { useState } from 'react';
import type { ProbeData } from '@/lib/probeTypes';

// Re-using the same CSS pattern as ChargesSection, but inline for simplicity since it's simple toggling.
export function LegalCasesSection({ data }: { data: ProbeData }) {
  const [open, setOpen] = useState(false);
  
  const cases = data.legal_history || [];
  const hasCases = cases.length > 0;
  const pendingCases = cases.filter(c => c.case_status?.toLowerCase().includes('pending')).length;

  return (
    <div style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
      
      {/* Toggle Row */}
      <button
        onClick={() => setOpen(!open)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 16px',
          background: 'var(--color-bg-primary)',
          border: 'none',
          cursor: 'pointer',
          textAlign: 'left'
        }}
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{
             width: '8px', height: '8px', borderRadius: '50%', flexShrink: 0,
             background: hasCases ? 'var(--color-warning)' : 'var(--color-success)',
             boxShadow: `0 0 0 3px \${hasCases ? 'var(--color-warning-dim)' : 'var(--color-success-dim)'}`
          }} />
          <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-graphite)' }}>
            Legal Cases
          </span>
          {hasCases ? (
            <span style={{ background: 'var(--color-warning-dim)', color: '#92400e', fontSize: '11px', padding: '2px 8px', borderRadius: 'var(--radius-full)', fontWeight: 600 }}>
              {cases.length} Total · {pendingCases} Pending
            </span>
          ) : (
            <span style={{ background: 'var(--color-success-dim)', color: 'var(--color-success-dark)', fontSize: '11px', padding: '2px 8px', borderRadius: 'var(--radius-full)', fontWeight: 600 }}>
              Clear
            </span>
          )}
        </span>
        <span style={{ color: 'var(--color-slate)', transition: 'transform 0.2s', transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}>
          ▾
        </span>
      </button>

      {/* Body */}
      {open && (
         <div style={{ borderTop: '1px solid var(--color-border)', background: 'var(--color-bg-primary)' }}>
            {hasCases ? (
            <div style={{ width: '100%', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', fontFamily: 'var(--font-sans)' }}>
                <thead>
                  <tr style={{ background: 'var(--color-bg-secondary)' }}>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontSize: '11px', fontWeight: 600, color: 'var(--color-slate)', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '2px solid var(--color-border)' }}>Court</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontSize: '11px', fontWeight: 600, color: 'var(--color-slate)', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '2px solid var(--color-border)' }}>Case Type</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontSize: '11px', fontWeight: 600, color: 'var(--color-slate)', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '2px solid var(--color-border)' }}>Status</th>
                    <th style={{ padding: '10px 12px', textAlign: 'right', fontSize: '11px', fontWeight: 600, color: 'var(--color-slate)', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '2px solid var(--color-border)' }}>Filing Date</th>
                  </tr>
                </thead>
                <tbody>
                  {cases.map((c, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--color-border-subtle)' }}>
                      <td style={{ padding: '10px 12px', color: 'var(--color-ink)' }}>{c.court || 'N/A'}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--color-graphite)' }}>{c.case_type || 'N/A'}</td>
                      <td style={{ padding: '10px 12px' }}>
                        <span style={{
                          padding: '3px 8px', borderRadius: 'var(--radius-full)', fontSize: '11px', fontWeight: 600,
                          background: c.case_status?.toLowerCase() === 'pending' ? 'var(--color-warning-dim)' : 'var(--color-bg-secondary)',
                          color: c.case_status?.toLowerCase() === 'pending' ? '#92400e' : 'var(--color-slate)'
                        }}>
                          {c.case_status || 'Unknown'}
                        </span>
                      </td>
                      <td style={{ padding: '10px 12px', textAlign: 'right', fontFamily: 'var(--font-mono)' }}>
                        {c.date ? new Date(c.date).toLocaleDateString('en-IN') : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ padding: '16px', color: 'var(--color-slate)', fontSize: '0.9rem' }}>
              ✓ No public legal cases found.
            </div>
          )}
         </div>
      )}
    </div>
  );
}
