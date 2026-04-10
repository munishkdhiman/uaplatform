'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import styles from './page.module.css';

interface CompanyRow {
  cin: string;
  name: string | null;
  classification: string | null;
  exists: boolean;
  size: number;
  lastModified: string | null;
  hasSummary: boolean;
}

interface AdminData {
  total: number;
  pulled: number;
  pending: number;
  summaries: number;
  companies: CompanyRow[];
}

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [data, setData] = useState<AdminData | null>(null);
  const [loading, setLoading] = useState(true);
  const [batchRunning, setBatchRunning] = useState(false);
  const [batchLogs, setBatchLogs] = useState<string[]>([]);
  const [pullingCin, setPullingCin] = useState<string | null>(null);
  const [summarizingCin, setSummarizingCin] = useState<string | null>(null);
  const logRef = useRef<HTMLDivElement>(null);

  // Redirect non-admins
  useEffect(() => {
    if (status === 'loading') return;
    if (!session?.user || session.user.role !== 'admin') {
      router.replace('/login');
    }
  }, [session, status, router]);

  // Fetch companies
  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/companies');
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (err) {
      console.error('Failed to fetch admin data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (session?.user?.role === 'admin') fetchData();
  }, [session, fetchData]);

  // Auto-scroll logs
  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [batchLogs]);

  // Pull single company (with override-aware confirm)
  async function pullCompany(cin: string) {
    setPullingCin(cin);
    try {
      // First attempt — server returns 409 if override exists
      let res = await fetch('/api/admin/pull-company', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cin }),
      });
      let json = await res.json();

      // Handle override warning — ask admin to confirm
      if (res.status === 409 && json.warning) {
        const confirmed = confirm(`${json.message}\n\nProceed with re-pull? (Manual overrides will be preserved)`);
        if (!confirmed) { setPullingCin(null); return; }
        // Re-send with force=true
        res = await fetch('/api/admin/pull-company', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ cin, force: true }),
        });
        json = await res.json();
      }

      if (json.success) {
        setBatchLogs((prev) => [...prev, `✅ Pulled: ${json.companyName} (${cin})${json.overridePreserved ? ' [override preserved]' : ''}`]);
      } else {
        setBatchLogs((prev) => [...prev, `❌ Failed ${cin}: ${json.error}`]);
      }
      await fetchData();
    } catch (err) {
      setBatchLogs((prev) => [...prev, `❌ Error pulling ${cin}: ${err}`]);
    } finally {
      setPullingCin(null);
    }
  }

  // Generate AI summary
  async function generateSummary(cin: string) {
    setSummarizingCin(cin);
    try {
      const res = await fetch('/api/admin/generate-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cin }),
      });
      const json = await res.json();
      if (json.success) {
        setBatchLogs((prev) => [...prev, `🤖 AI Summary generated for ${cin}`]);
      } else {
        setBatchLogs((prev) => [...prev, `❌ AI failed ${cin}: ${json.error}`]);
      }
      await fetchData();
    } catch (err) {
      setBatchLogs((prev) => [...prev, `❌ AI error ${cin}: ${err}`]);
    } finally {
      setSummarizingCin(null);
    }
  }

  // Delete company
  async function deleteCompany(cin: string, name: string) {
    if (!confirm(`Delete all data for "${name}" (${cin})?\n\nThis removes the company JSON, summary, and all admin overrides. This cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/admin/delete-company?cin=${encodeURIComponent(cin)}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (json.success) {
        setBatchLogs((prev) => [...prev, `🗑️ Deleted: ${cin} — ${json.message}`]);
      } else {
        setBatchLogs((prev) => [...prev, `❌ Delete failed: ${json.error}`]);
      }
      await fetchData();
    } catch (err) {
      setBatchLogs((prev) => [...prev, `❌ Delete error: ${err}`]);
    }
  }

  // Batch pull all
  async function startBatchPull() {
    if (batchRunning) return;
    setBatchRunning(true);
    setBatchLogs((prev) => [...prev, '🚀 Starting batch pull...']);

    try {
      const res = await fetch('/api/admin/pull-all', { method: 'POST' });
      const reader = res.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        setBatchLogs((prev) => [...prev, '❌ Failed to start SSE stream']);
        setBatchRunning(false);
        return;
      }

      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const event = JSON.parse(line.slice(6));
              setBatchLogs((prev) => [...prev, event.message]);
              if (event.type === 'complete') {
                await fetchData();
              }
            } catch {
              // Skip parse errors
            }
          }
        }
      }
    } catch (err) {
      setBatchLogs((prev) => [...prev, `❌ Batch error: ${err}`]);
    } finally {
      setBatchRunning(false);
      await fetchData();
    }
  }

  // Batch generate all summaries
  async function startBatchSummaries() {
    if (!data) return;
    const pulled = data.companies.filter((c) => c.exists && !c.hasSummary);
    if (pulled.length === 0) {
      setBatchLogs((prev) => [...prev, 'ℹ️ All pulled companies already have summaries.']);
      return;
    }

    setBatchRunning(true);
    setBatchLogs((prev) => [...prev, `🤖 Generating AI summaries for ${pulled.length} companies...`]);

    for (const company of pulled) {
      setSummarizingCin(company.cin);
      try {
        const res = await fetch('/api/admin/generate-summary', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ cin: company.cin }),
        });
        const json = await res.json();
        if (json.success) {
          setBatchLogs((prev) => [...prev, `✅ AI: ${company.name ?? company.cin}`]);
        } else {
          setBatchLogs((prev) => [...prev, `❌ AI failed: ${company.cin} — ${json.error}`]);
        }
      } catch (err) {
        setBatchLogs((prev) => [...prev, `❌ AI error: ${company.cin} — ${err}`]);
      }
      // 2s delay between AI calls
      await new Promise((r) => setTimeout(r, 2000));
    }

    setSummarizingCin(null);
    setBatchRunning(false);
    await fetchData();
    setBatchLogs((prev) => [...prev, '✅ Batch AI summaries complete.']);
  }

  if (status === 'loading' || loading) {
    return (
      <div className={styles.page}>
        <div className={styles.loadingState}>Loading admin panel...</div>
      </div>
    );
  }

  if (!session?.user || session.user.role !== 'admin') {
    return null;
  }

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '—';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatDate = (date: string | null) => {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>
            <span className={styles.adminBadge}>ADMIN</span>
            Data Management Console
          </h1>
          <p className={styles.subtitle}>
            Pull company data from Probe42 API, generate AI reports, and manage the platform dataset.
          </p>
        </div>
      </div>

      {/* Stats */}
      {data && (
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <span className={styles.statValue}>{data.total}</span>
            <span className={styles.statLabel}>Master CINs</span>
          </div>
          <div className={`${styles.statCard} ${styles.statSuccess}`}>
            <span className={styles.statValue}>{data.pulled}</span>
            <span className={styles.statLabel}>Pulled</span>
          </div>
          <div className={`${styles.statCard} ${styles.statWarning}`}>
            <span className={styles.statValue}>{data.pending}</span>
            <span className={styles.statLabel}>Pending</span>
          </div>
          <div className={`${styles.statCard} ${styles.statAccent}`}>
            <span className={styles.statValue}>{data.summaries}</span>
            <span className={styles.statLabel}>AI Summaries</span>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className={styles.actionBar}>
        <button
          className={styles.batchBtn}
          onClick={startBatchPull}
          disabled={batchRunning}
        >
          {batchRunning ? '⏳ Processing...' : '📥 Pull All Companies'}
        </button>
        <button
          className={styles.batchBtnAI}
          onClick={startBatchSummaries}
          disabled={batchRunning}
        >
          {batchRunning ? '⏳ Processing...' : '🤖 Generate All AI Summaries'}
        </button>
        <button className={styles.refreshBtn} onClick={fetchData} disabled={loading}>
          🔄 Refresh
        </button>
      </div>

      {/* Live Log */}
      {batchLogs.length > 0 && (
        <div className={styles.logPanel}>
          <div className={styles.logHeader}>
            <h3>📋 Activity Log</h3>
            <button className={styles.logClear} onClick={() => setBatchLogs([])}>Clear</button>
          </div>
          <div className={styles.logBody} ref={logRef}>
            {batchLogs.map((log, i) => (
              <div key={i} className={styles.logLine}>{log}</div>
            ))}
          </div>
        </div>
      )}

      {/* Company Table */}
      {data && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>#</th>
                <th>CIN</th>
                <th>Company</th>
                <th>Sector</th>
                <th>Status</th>
                <th>Size</th>
                <th>Last Pull</th>
                <th>AI</th>
                <th>Override</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.companies.map((c, i) => (
                <tr key={c.cin} className={c.exists ? '' : styles.rowPending}>
                  <td className={styles.rowIndex}>{i + 1}</td>
                  <td className={styles.cinCell}>
                    <code>{c.cin}</code>
                  </td>
                  <td className={styles.nameCell}>
                    {c.name ? (
                      <a href={`/company/${c.cin}`} target="_blank" rel="noopener">
                        {c.name}
                      </a>
                    ) : (
                      <span className={styles.pending}>Not pulled</span>
                    )}
                  </td>
                  <td className={styles.sectorCell}>{c.classification ?? '—'}</td>
                  <td>
                    {c.exists ? (
                      <span className={styles.statusPulled}>🟢 Pulled</span>
                    ) : (
                      <span className={styles.statusPending}>🟡 Pending</span>
                    )}
                  </td>
                  <td className={styles.sizeCell}>{formatSize(c.size)}</td>
                  <td className={styles.dateCell}>{formatDate(c.lastModified)}</td>
                  <td>
                    {c.hasSummary ? (
                      <span className={styles.aiDone}>✅</span>
                    ) : (
                      <span className={styles.aiPending}>—</span>
                    )}
                  </td>
                  <td>
                    {c.exists && (
                      <a
                        href={`/admin/company/${c.cin}/edit`}
                        className={styles.actionEdit}
                        title="Edit Data"
                      >
                        ✏️
                      </a>
                    )}
                  </td>
                  <td className={styles.actionsCell}>
                    <button
                      className={styles.actionPull}
                      onClick={() => pullCompany(c.cin)}
                      disabled={pullingCin === c.cin || batchRunning}
                      title={c.exists ? 'Re-pull' : 'Pull'}
                    >
                      {pullingCin === c.cin ? '⏳' : c.exists ? '🔄' : '📥'}
                    </button>
                    {c.exists && (
                      <button
                        className={styles.actionAI}
                        onClick={() => generateSummary(c.cin)}
                        disabled={summarizingCin === c.cin || batchRunning}
                        title="Generate AI Summary"
                      >
                        {summarizingCin === c.cin ? '⏳' : '🤖'}
                      </button>
                    )}
                    {c.exists && (
                      <button
                        className={styles.actionDelete}
                        onClick={() => deleteCompany(c.cin, c.name ?? c.cin)}
                        disabled={batchRunning}
                        title="Delete company data"
                      >
                        🗑️
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <footer className={styles.footer}>
        Admin Panel · Probe42 API Integration · Gemini AI Enrichment · Unlisted Assets Platform
      </footer>
    </div>
  );
}
