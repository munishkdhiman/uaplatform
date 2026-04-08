import React from 'react';
import { SubSection } from '@/components/cdp/SectionBlock/SectionBlock';

export function PeersSection() {
  return (
    <div>
      <div style={{ background: 'var(--color-bg-secondary)', padding: '12px 16px', borderRadius: 'var(--radius-sm)', marginBottom: '20px', fontSize: '0.85rem', fontFamily: 'var(--font-sans)', display: 'flex', gap: '24px' }}>
        <p><strong>Industry:</strong> Automobiles — Auto & Auto Components Dealers</p>
        <p><strong>Sample Size:</strong> 30 peers (2024 data)</p>
      </div>

      <SubSection title="Closest Peers by Revenue">
        <div style={{ width: '100%', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', fontFamily: 'var(--font-sans)' }}>
            <thead>
              <tr style={{ background: 'var(--color-bg-secondary)' }}>
                <th style={{ padding: '10px 12px', textAlign: 'left', fontSize: '11px', fontWeight: 600, color: 'var(--color-slate)', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '2px solid var(--color-border)' }}>Company Name</th>
                <th style={{ padding: '10px 12px', textAlign: 'left', fontSize: '11px', fontWeight: 600, color: 'var(--color-slate)', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '2px solid var(--color-border)' }}>CIN</th>
                <th style={{ padding: '10px 12px', textAlign: 'left', fontSize: '11px', fontWeight: 600, color: 'var(--color-slate)', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '2px solid var(--color-border)' }}>City</th>
                <th style={{ padding: '10px 12px', textAlign: 'right', fontSize: '11px', fontWeight: 600, color: 'var(--color-slate)', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '2px solid var(--color-border)' }}>Revenue (₹ Cr)</th>
              </tr>
            </thead>
            <tbody>
              {[
                { name: 'TARA AUTOMOBILES PRIVATE LIMITED', cin: 'U34300DL1997PTC085472', city: 'New Delhi', revenue: '112.72', highlight: false },
                { name: 'MY WINGS PRIVATE LIMITED', cin: 'U34100PN2010PTC135801', city: 'Pune', revenue: '111.38', highlight: false },
                { name: 'INDEL AUTOMOTIVES PRIVATE LIMITED', cin: 'U93030MH2011PTC222709', city: 'Mumbai', revenue: '110.80', highlight: true },
                { name: 'SWADESH ENTERPRISES PRIVATE LIMITED', cin: 'U29246PB1999PTC022430', city: 'Ludhiana', revenue: '108.82', highlight: false },
                { name: 'BANERJI MOTORS PRIVATE LIMITED', cin: 'U45101WB2023PTC260226', city: 'Bardhaman', revenue: '107.33', highlight: false },
              ].map((row, i) => (
                <tr key={i} style={{ background: row.highlight ? 'var(--color-primary-dim)' : 'transparent', borderBottom: '1px solid var(--color-border-subtle)' }}>
                  <td style={{ padding: '10px 12px', fontWeight: row.highlight ? 700 : 400, color: row.highlight ? 'var(--color-primary)' : 'var(--color-ink)' }}>{row.name}</td>
                  <td style={{ padding: '10px 12px', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--color-slate)' }}>{row.cin}</td>
                  <td style={{ padding: '10px 12px', color: 'var(--color-graphite)' }}>{row.city}</td>
                  <td style={{ padding: '10px 12px', textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: row.highlight ? 700 : 500 }}>{row.revenue}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SubSection>
    </div>
  );
}
