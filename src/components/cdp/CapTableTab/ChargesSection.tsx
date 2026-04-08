'use client';

import { useState } from 'react';
import styles from './ChargesSection.module.css';
import { AlertBanner } from '@/components/ui/AlertBanner/AlertBanner';
import type { ChargesData } from '@/lib/probeMapper';

interface ChargesSectionProps {
  charges: ChargesData;
}

export function ChargesSection({ charges }: ChargesSectionProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className={styles.section} id="charges-section">

      {/* Collapsible header row */}
      <button
        className={styles.toggleRow}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        id="charges-toggle-btn"
      >
        <span className={styles.toggleLeft}>
          <span className={`${styles.dot} ${charges.hasCharges ? styles.dotDanger : styles.dotSuccess}`} />
          <span className={styles.toggleTitle}>Charges & Liens</span>
          {charges.hasCharges && (
            <span className={styles.exposurePill}>
              ₹{charges.totalExposureFormatted ?? '—'} · {charges.openCount} open
            </span>
          )}
          {!charges.hasCharges && (
            <span className={styles.clearPill}>Clear</span>
          )}
        </span>
        <span className={`${styles.chevron} ${open ? styles.chevronOpen : ''}`}>
          ▾
        </span>
      </button>

      {/* Collapsible body */}
      {open && (
        <div className={styles.body}>
          {!charges.hasCharges ? (
            <AlertBanner
              variant="success"
              title="No charges or liens on record"
              message="This company has no open or historical charges registered with MCA."
              id="charges-clear-alert"
            />
          ) : (
            <div className={styles.chargesContent}>
              <AlertBanner
                variant="danger"
                title={`Total Charge Exposure: ${charges.totalExposureFormatted}`}
                message={`${charges.openCount} open charge(s) registered with MCA.`}
                id="charges-exposure-alert"
              />
              {charges.charges.length > 0 && (
                <div className={styles.tableScroll}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>Charge ID</th>
                        <th>Holder / Lender</th>
                        <th>Amount</th>
                        <th>Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {charges.charges.map((c, i) => (
                        <tr key={i}>
                          <td className="font-mono">{c.charge_id ?? '—'}</td>
                          <td>{c.holder_name ?? '—'}</td>
                          <td>{c.amount != null ? `₹${(c.amount / 1e7).toFixed(2)} Cr` : '—'}</td>
                          <td>{c.date ?? '—'}</td>
                          <td>
                            <span className={`${styles.statusBadge} ${c.status === 'Open' ? styles.open : styles.satisfied}`}>
                              {c.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}

    </div>
  );
}
