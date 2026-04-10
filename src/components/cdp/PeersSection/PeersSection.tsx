import React from 'react';
import { SubSection } from '@/components/cdp/SectionBlock/SectionBlock';
import type { ProbeData } from '@/lib/probeTypes';

export function PeersSection({ data }: { data: ProbeData }) {
  const pcArray = data.peer_comparison || [];
  const comp = pcArray[0];

  if (!comp) {
    return (
      <div style={{ padding: '20px', textAlign: 'center', color: 'var(--color-slate)', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-sm)' }}>
        No peer comparison data available for this company.
      </div>
    );
  }

  const latestBenchmark = comp.benchMarks?.[0];
  const peers = comp.peers || [];

  return (
    <div>
      <div style={{ background: 'var(--color-bg-secondary)', padding: '12px 16px', borderRadius: 'var(--radius-sm)', marginBottom: '20px', fontSize: '0.85rem', fontFamily: 'var(--font-sans)', display: 'flex', gap: '24px' }}>
        <p><strong>Industry:</strong> {comp.bizIndustry || 'N/A'} — {comp.bizSegment || 'N/A'}</p>
        <p><strong>Sample Size:</strong> {latestBenchmark?.no_of_peers_in_sample || 'N/A'} peers ({latestBenchmark?.year || 'N/A'} data)</p>
      </div>

      {latestBenchmark && (
        <SubSection title="Target Company Ratios vs Industry Median">
          <div style={{ width: '100%', overflowX: 'auto', marginBottom: '24px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', fontFamily: 'var(--font-sans)' }}>
              <thead>
                <tr style={{ background: 'var(--color-bg-secondary)' }}>
                  <th style={{ padding: '10px 12px', textAlign: 'left', fontSize: '11px', fontWeight: 600, color: 'var(--color-slate)', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '2px solid var(--color-border)' }}>Parameter</th>
                  <th style={{ padding: '10px 12px', textAlign: 'right', fontSize: '11px', fontWeight: 600, color: 'var(--color-slate)', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '2px solid var(--color-border)' }}>Company Value</th>
                  <th style={{ padding: '10px 12px', textAlign: 'right', fontSize: '11px', fontWeight: 600, color: 'var(--color-slate)', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '2px solid var(--color-border)' }}>Industry Median</th>
                  <th style={{ padding: '10px 12px', textAlign: 'center', fontSize: '11px', fontWeight: 600, color: 'var(--color-slate)', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '2px solid var(--color-border)' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                <RatioRow label="Revenue (₹ Cr)" cVal={latestBenchmark.revenue} iVal={latestBenchmark.median_revenue} better="higher" />
                <RatioRow label="Revenue Growth (%)" cVal={latestBenchmark.revenue_growth} iVal={latestBenchmark.median_revenue_growth} better="higher" />
                <RatioRow label="EBITDA Margin (%)" cVal={latestBenchmark.ebitda_margin} iVal={latestBenchmark.median_ebitda_margin} better="higher" />
                <RatioRow label="Net Margin (%)" cVal={latestBenchmark.net_margin} iVal={latestBenchmark.median_net_margin} better="higher" />
                <RatioRow label="Return on Equity (%)" cVal={latestBenchmark.return_on_equity} iVal={latestBenchmark.median_return_on_equity} better="higher" />
                <RatioRow label="Debt / Equity" cVal={latestBenchmark.debt_by_equity} iVal={latestBenchmark.median_debt_by_equity} better="lower" />
                <RatioRow label="Inventory / Sales (Days)" cVal={latestBenchmark.inventory_holding_period} iVal={latestBenchmark.median_inventory_holding_period} better="lower" />
                <RatioRow label="Debtors / Sales (Days)" cVal={latestBenchmark.debtor_days_outstanding} iVal={latestBenchmark.median_debtor_days_outstanding} better="lower" />
                <RatioRow label="Payables / Sales (Days)" cVal={latestBenchmark.trade_payable_days} iVal={latestBenchmark.median_trade_payable_days} better="higher" />
                <RatioRow label="Cash Conversion Cycle (Days)" cVal={latestBenchmark.cash_conversion_cycle} iVal={latestBenchmark.median_cash_conversion_cycle} better="lower" />
                <RatioRow label="Sales / Net Fixed Assets" cVal={latestBenchmark.sales_by_net_fixed_assets} iVal={latestBenchmark.median_sales_by_net_fixed_assets} better="higher" />
              </tbody>
            </table>
          </div>
        </SubSection>
      )}

      {peers.length > 0 && (
        <SubSection title="Closest Peers by Revenue">
          <div style={{ width: '100%', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', fontFamily: 'var(--font-sans)' }}>
              <thead>
                <tr style={{ background: 'var(--color-bg-secondary)' }}>
                  <th style={{ padding: '10px 12px', textAlign: 'left', fontSize: '11px', fontWeight: 600, color: 'var(--color-slate)', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '2px solid var(--color-border)' }}>Company Name</th>
                  <th style={{ padding: '10px 12px', textAlign: 'left', fontSize: '11px', fontWeight: 600, color: 'var(--color-slate)', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '2px solid var(--color-border)' }}>CIN</th>
                  <th style={{ padding: '10px 12px', textAlign: 'left', fontSize: '11px', fontWeight: 600, color: 'var(--color-slate)', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '2px solid var(--color-border)' }}>City</th>
                  <th style={{ padding: '10px 12px', textAlign: 'right', fontSize: '11px', fontWeight: 600, color: 'var(--color-slate)', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '2px solid var(--color-border)' }}>Revenue (₹)</th>
                </tr>
              </thead>
              <tbody>
                {peers.map((row, i) => {
                  const isTarget = row.cin === data.company.cin;
                  return (
                    <tr key={i} style={{ background: isTarget ? 'var(--color-primary-dim)' : 'transparent', borderBottom: '1px solid var(--color-border-subtle)' }}>
                      <td style={{ padding: '10px 12px', fontWeight: isTarget ? 700 : 400, color: isTarget ? 'var(--color-primary)' : 'var(--color-ink)' }}>{row.legalName}</td>
                      <td style={{ padding: '10px 12px', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--color-slate)' }}>{row.cin}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--color-graphite)' }}>{row.city || 'N/A'}</td>
                      <td style={{ padding: '10px 12px', textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: isTarget ? 700 : 500 }}>
                        {row.revenue != null ? row.revenue.toLocaleString('en-IN') : 'N/A'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </SubSection>
      )}
    </div>
  );
}

function RatioRow({ label, cVal, iVal, better }: { label: string; cVal: number | null; iVal: number | null; better: 'higher' | 'lower' }) {
  if (cVal == null && iVal == null) return null;

  let statusIcon = <span style={{ color: 'var(--color-slate)' }}>—</span>;
  if (cVal != null && iVal != null) {
    if (cVal > iVal) {
      statusIcon = better === 'higher'
        ? <span style={{ color: 'var(--color-success)', fontWeight: 800 }}>▲</span>
        : <span style={{ color: 'var(--color-danger)', fontWeight: 800 }}>▼</span>;
    } else if (cVal < iVal) {
      statusIcon = better === 'lower'
        ? <span style={{ color: 'var(--color-success)', fontWeight: 800 }}>▲</span>
        : <span style={{ color: 'var(--color-danger)', fontWeight: 800 }}>▼</span>;
    }
  }

  const format = (n: number | null) => {
    if (n == null) return 'N/A';
    return Number.isInteger(n) ? n.toString() : n.toFixed(2);
  };

  return (
    <tr style={{ borderBottom: '1px solid var(--color-border-subtle)' }}>
      <td style={{ padding: '10px 12px', color: 'var(--color-ink)' }}>{label}</td>
      <td style={{ padding: '10px 12px', textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--color-graphite)' }}>{format(cVal)}</td>
      <td style={{ padding: '10px 12px', textAlign: 'right', fontFamily: 'var(--font-mono)', color: 'var(--color-slate)' }}>{format(iVal)}</td>
      <td style={{ padding: '10px 12px', textAlign: 'center' }}>{statusIcon}</td>
    </tr>
  );
}
