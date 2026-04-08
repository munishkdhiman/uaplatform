'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useParams } from 'next/navigation';
import styles from './page.module.css';

interface OverrideState {
  // Company Info
  legalName: string;
  status: string;
  paidUpCapital: string;
  // Description
  descHundred: string;
  descFiveHundred: string;
  descThousand: string;
  // Key Indicators
  bureauDefaults: boolean;
  pendingCases: boolean;
  gstDelay: boolean;
  epfDelay: boolean;
  employeeCount: string;
  revenueBand: string;
  profitBand: string;
  // AI-generated fields (read/display only with regen button)
  swotStrengths: string;
  swotWeaknesses: string;
  swotOpportunities: string;
  swotThreats: string;
  astroSign: string;
  astroInsight: string;
}

const emptyState: OverrideState = {
  legalName: '', status: '', paidUpCapital: '',
  descHundred: '', descFiveHundred: '', descThousand: '',
  bureauDefaults: false, pendingCases: false, gstDelay: false, epfDelay: false,
  employeeCount: '', revenueBand: '', profitBand: '',
  swotStrengths: '', swotWeaknesses: '', swotOpportunities: '', swotThreats: '',
  astroSign: '', astroInsight: '',
};

export default function AdminEditPage() {
  const { data: session, status: authStatus } = useSession();
  const router = useRouter();
  const params = useParams<{ cin: string }>();
  const cin = params.cin;

  const [form, setForm] = useState<OverrideState>(emptyState);
  const [originalData, setOriginalData] = useState<Record<string, unknown>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [enriching, setEnriching] = useState(false);
  const [repulling, setRepulling] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error' | 'warning'; text: string } | null>(null);
  const [hasOverride, setHasOverride] = useState(false);

  // Auth guard
  useEffect(() => {
    if (authStatus === 'loading') return;
    if (!session?.user || session.user.role !== 'admin') router.replace('/login');
  }, [session, authStatus, router]);

  // Load existing override + base data
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [overrideRes, baseRes] = await Promise.all([
        fetch(`/api/admin/company/${cin}/override`),
        fetch(`/api/admin/companies`),
      ]);
      const { override } = await overrideRes.json();
      const adminData = await baseRes.json();
      const company = adminData.companies?.find((c: { cin: string }) => c.cin === cin);

      setHasOverride(Object.keys(override ?? {}).length > 0);
      setOriginalData(override ?? {});

      // Populate form from override (fallback to empty)
      const d = override?.description ?? {};
      const ki = override?.key_indicators ?? {};
      const swot = override?.ai_swot ?? {};
      const astro = override?.ai_astro ?? {};

      setForm({
        legalName: override?.company?.legal_name ?? company?.name ?? '',
        status: override?.company?.status ?? '',
        paidUpCapital: override?.company?.paid_up_capital?.toString() ?? '',
        descHundred: d.desc_hundred_char ?? '',
        descFiveHundred: d.desc_five_hundred_char ?? '',
        descThousand: d.desc_thousand_char ?? '',
        bureauDefaults: ki.bureau_defaults ?? false,
        pendingCases: ki.pending_cases_filed_against_this_corporate ?? false,
        gstDelay: ki.gst_filing_delay ?? false,
        epfDelay: ki.epf_payment_delay ?? false,
        employeeCount: ki.employee_count ?? '',
        revenueBand: ki.revenue ?? '',
        profitBand: ki.profit ?? '',
        swotStrengths: (swot.strengths ?? []).join('\n'),
        swotWeaknesses: (swot.weaknesses ?? []).join('\n'),
        swotOpportunities: (swot.opportunities ?? []).join('\n'),
        swotThreats: (swot.threats ?? []).join('\n'),
        astroSign: astro.sign ?? '',
        astroInsight: astro.insight ?? '',
      });
    } catch (err) {
      console.error('Failed to load override:', err);
    } finally {
      setLoading(false);
    }
  }, [cin]);

  useEffect(() => {
    if (session?.user?.role === 'admin') loadData();
  }, [session, loadData]);

  function set(field: keyof OverrideState, value: string | boolean) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSave() {
    setSaving(true);
    setMsg(null);
    try {
      const patch = {
        ...(form.legalName ? { company: { legal_name: form.legalName, status: form.status || undefined } } : {}),
        description: {
          desc_hundred_char: form.descHundred || undefined,
          desc_five_hundred_char: form.descFiveHundred || undefined,
          desc_thousand_char: form.descThousand || undefined,
        },
        key_indicators: {
          bureau_defaults: form.bureauDefaults,
          pending_cases_filed_against_this_corporate: form.pendingCases,
          gst_filing_delay: form.gstDelay,
          epf_payment_delay: form.epfDelay,
          employee_count: form.employeeCount || undefined,
          revenue: form.revenueBand || undefined,
          profit: form.profitBand || undefined,
        },
        ...(form.swotStrengths ? {
          ai_swot: {
            strengths: form.swotStrengths.split('\n').filter(Boolean),
            weaknesses: form.swotWeaknesses.split('\n').filter(Boolean),
            opportunities: form.swotOpportunities.split('\n').filter(Boolean),
            threats: form.swotThreats.split('\n').filter(Boolean),
            generatedAt: originalData?.ai_swot ? (originalData as Record<string, unknown> & { ai_swot?: { generatedAt?: string } }).ai_swot?.generatedAt : new Date().toISOString(),
          }
        } : {}),
        ...(form.astroSign ? {
          ai_astro: {
            sign: form.astroSign,
            insight: form.astroInsight,
            tagline: `${form.legalName} (Incorporated)`,
            generatedAt: new Date().toISOString(),
          }
        } : {}),
      };

      const res = await fetch(`/api/admin/company/${cin}/override`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const json = await res.json();
      if (json.success) {
        setMsg({ type: 'success', text: '✅ Override saved. Changes will appear on the company page immediately.' });
        setHasOverride(true);
        await loadData();
      } else {
        setMsg({ type: 'error', text: `❌ Save failed: ${json.error}` });
      }
    } catch (err) {
      setMsg({ type: 'error', text: `❌ Error: ${err}` });
    } finally {
      setSaving(false);
    }
  }

  async function handleEnrich() {
    setEnriching(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/company/${cin}/enrich`, { method: 'POST' });
      const json = await res.json();
      if (json.success) {
        setMsg({ type: 'success', text: `🤖 AI enrichment complete: ${json.enriched?.join(', ')}` });
        await loadData();
      } else {
        setMsg({ type: 'error', text: `❌ AI enrichment failed: ${json.error}` });
      }
    } catch (err) {
      setMsg({ type: 'error', text: `❌ Enrichment error: ${err}` });
    } finally {
      setEnriching(false);
    }
  }

  async function handleClearOverride() {
    if (!confirm('Are you sure? This will reset all manual edits for this company to raw Probe data.')) return;
    try {
      await fetch(`/api/admin/company/${cin}/override`, { method: 'DELETE' });
      setMsg({ type: 'success', text: '✅ Override cleared. Company now shows raw Probe data.' });
      setHasOverride(false);
      setForm(emptyState);
    } catch (err) {
      setMsg({ type: 'error', text: `❌ Clear failed: ${err}` });
    }
  }

  async function handleRepull() {
    setRepulling(true);
    setMsg(null);
    try {
      // First try without force — server will warn if override exists
      const res = await fetch('/api/admin/pull-company', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cin, force: true }),
      });
      const json = await res.json();
      if (json.success) {
        setMsg({ type: 'success', text: `✅ Re-pulled from Probe. ${json.overridePreserved ? 'Manual overrides preserved on top.' : ''}` });
      } else {
        setMsg({ type: 'error', text: `❌ Re-pull failed: ${json.error}` });
      }
    } catch (err) {
      setMsg({ type: 'error', text: `❌ Re-pull error: ${err}` });
    } finally {
      setRepulling(false);
    }
  }

  if (authStatus === 'loading' || loading) {
    return <div className={styles.page}><div className={styles.loading}>Loading editor...</div></div>;
  }

  return (
    <div className={styles.page}>

      {/* Header */}
      <div className={styles.header}>
        <button className={styles.backBtn} onClick={() => router.push('/admin')}>← Admin Console</button>
        <div>
          <div className={styles.titleRow}>
            <h1 className={styles.title}>Edit Company Data</h1>
            {hasOverride && <span className={styles.overrideBadge}>✏️ Overrides Active</span>}
          </div>
          <p className={styles.subtitle}>
            <code className={styles.cin}>{cin}</code>
            {' · '}
            <a href={`/company/${cin}`} target="_blank" rel="noopener" className={styles.viewLink}>View CDP ↗</a>
          </p>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.btnRepull} onClick={handleRepull} disabled={repulling}>
            {repulling ? '⏳ Pulling...' : '🔄 Re-pull from Probe'}
          </button>
          <button className={styles.btnEnrich} onClick={handleEnrich} disabled={enriching}>
            {enriching ? '⏳ Generating...' : '🤖 AI Enrich All'}
          </button>
          {hasOverride && (
            <button className={styles.btnClear} onClick={handleClearOverride}>🗑️ Clear Overrides</button>
          )}
        </div>
      </div>

      {/* Message */}
      {msg && (
        <div className={`${styles.msg} ${styles[`msg_${msg.type}`]}`}>{msg.text}</div>
      )}

      <div className={styles.formGrid}>

        {/* ── Company Info ── */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            <span className={styles.sectionIcon}>🏢</span> Company Info
            <span className={styles.sectionNote}>Overrides Probe API data</span>
          </h2>
          <div className={styles.fieldGrid}>
            <div className={styles.field}>
              <label className={styles.label}>Legal Name</label>
              <input className={styles.input} value={form.legalName} onChange={(e) => set('legalName', e.target.value)} placeholder="From Probe if blank" />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Status</label>
              <select className={styles.input} value={form.status} onChange={(e) => set('status', e.target.value)}>
                <option value="">— From Probe —</option>
                <option value="Active">Active</option>
                <option value="Dormant">Dormant</option>
                <option value="Strike Off">Strike Off</option>
              </select>
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Paid-up Capital (₹)</label>
              <input className={styles.input} type="number" value={form.paidUpCapital} onChange={(e) => set('paidUpCapital', e.target.value)} placeholder="From Probe if blank" />
            </div>
          </div>
        </section>

        {/* ── Key Indicators ── */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            <span className={styles.sectionIcon}>📊</span> Key Indicators
            <span className={styles.sectionNote}>Compliance &amp; financial bands</span>
          </h2>
          <div className={styles.fieldGrid}>
            <div className={styles.field}>
              <label className={styles.label}>Revenue Band</label>
              <select className={styles.input} value={form.revenueBand} onChange={(e) => set('revenueBand', e.target.value)}>
                <option value="">— From Probe —</option>
                <option value="Between 0 and 1 cr.">₹0–1 Cr</option>
                <option value="Between 1 and 5 cr.">₹1–5 Cr</option>
                <option value="Between 5 and 10 cr.">₹5–10 Cr</option>
                <option value="Between 10 and 25 cr.">₹10–25 Cr</option>
                <option value="Between 25 and 50 cr.">₹25–50 Cr</option>
                <option value="Between 50 and 250 cr.">₹50–250 Cr</option>
                <option value="Between 250 and 500 cr.">₹250–500 Cr</option>
                <option value="More than 500 cr.">₹500+ Cr</option>
              </select>
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Profit Band</label>
              <select className={styles.input} value={form.profitBand} onChange={(e) => set('profitBand', e.target.value)}>
                <option value="">— From Probe —</option>
                <option value="Between 0 and 1 cr.">₹0–1 Cr</option>
                <option value="Between 1 and 5 cr.">₹1–5 Cr</option>
                <option value="Between 5 and 10 cr.">₹5–10 Cr</option>
                <option value="Between 10 and 50 cr.">₹10–50 Cr</option>
                <option value="Loss">Loss-making</option>
              </select>
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Employee Count</label>
              <input className={styles.input} value={form.employeeCount} onChange={(e) => set('employeeCount', e.target.value)} placeholder="e.g. 50-100 employees" />
            </div>
          </div>
          {/* Compliance toggles */}
          <div className={styles.toggleGrid}>
            {([
              ['bureauDefaults', 'Bureau Defaults', 'danger'],
              ['pendingCases', 'Pending Legal Cases', 'danger'],
              ['gstDelay', 'GST Filing Delay', 'warning'],
              ['epfDelay', 'EPF Payment Delay', 'warning'],
            ] as [keyof OverrideState, string, string][]).map(([key, label, variant]) => (
              <label key={key} className={`${styles.toggle} ${form[key] ? styles[`toggle_${variant}`] : ''}`}>
                <input type="checkbox" checked={!!form[key]} onChange={(e) => set(key, e.target.checked)} />
                <span className={styles.toggleLabel}>{label}: <strong>{form[key] ? 'YES' : 'No'}</strong></span>
              </label>
            ))}
          </div>
        </section>

        {/* ── Descriptions ── */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            <span className={styles.sectionIcon}>📝</span> Descriptions
            <button className={styles.sectionAiBtn} onClick={handleEnrich} disabled={enriching}>
              {enriching ? '⏳' : '🤖 AI Generate'}
            </button>
          </h2>
          <div className={styles.descFields}>
            <div className={styles.field}>
              <label className={styles.label}>100-char Tagline</label>
              <input className={styles.input} value={form.descHundred} onChange={(e) => set('descHundred', e.target.value)} maxLength={120} placeholder="Short company tagline" />
              <span className={styles.charCount}>{form.descHundred.length}/120</span>
            </div>
            <div className={styles.field}>
              <label className={styles.label}>500-char Description</label>
              <textarea className={styles.textarea} rows={4} value={form.descFiveHundred} onChange={(e) => set('descFiveHundred', e.target.value)} placeholder="Medium overview" />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Full Description (~1000 chars)</label>
              <textarea className={styles.textarea} rows={7} value={form.descThousand} onChange={(e) => set('descThousand', e.target.value)} placeholder="Full company description" />
            </div>
          </div>
        </section>

        {/* ── SWOT Analysis ── */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            <span className={styles.sectionIcon}>⚡</span> SWOT Analysis
            <button className={styles.sectionAiBtn} onClick={handleEnrich} disabled={enriching}>
              {enriching ? '⏳' : '🤖 AI Regenerate'}
            </button>
          </h2>
          <p className={styles.sectionHint}>One point per line. AI-generated or manually curated.</p>
          <div className={styles.swotGrid}>
            {([
              ['swotStrengths', 'Strengths', 'success'],
              ['swotWeaknesses', 'Weaknesses', 'danger'],
              ['swotOpportunities', 'Opportunities', 'primary'],
              ['swotThreats', 'Threats', 'warning'],
            ] as [keyof OverrideState, string, string][]).map(([key, label, variant]) => (
              <div key={key} className={`${styles.swotField} ${styles[`swotField_${variant}`]}`}>
                <label className={styles.label}>{label}</label>
                <textarea className={styles.textarea} rows={5} value={form[key] as string} onChange={(e) => set(key, e.target.value)} placeholder={`One ${label.toLowerCase()} per line...`} />
              </div>
            ))}
          </div>
        </section>

        {/* ── Astro Insight ── */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            <span className={styles.sectionIcon}>✨</span> Astro Insight
            <button className={styles.sectionAiBtn} onClick={handleEnrich} disabled={enriching}>
              {enriching ? '⏳' : '🤖 AI Regenerate'}
            </button>
          </h2>
          <div className={styles.fieldGrid}>
            <div className={styles.field}>
              <label className={styles.label}>Zodiac Sign</label>
              <input className={styles.input} value={form.astroSign} onChange={(e) => set('astroSign', e.target.value)} placeholder="e.g. Libra" />
            </div>
            <div className={`${styles.field} ${styles.fullWidth}`}>
              <label className={styles.label}>Insight Text</label>
              <textarea className={styles.textarea} rows={3} value={form.astroInsight} onChange={(e) => set('astroInsight', e.target.value)} placeholder="Fun astrology-flavoured insight..." />
            </div>
          </div>
        </section>

      </div>

      {/* Save Bar */}
      <div className={styles.saveBar}>
        <div className={styles.saveInfo}>
          {hasOverride ? '⚠️ Active overrides — changes merge on top of Probe data.' : 'No active overrides — editing will create a new override file.'}
        </div>
        <button className={styles.saveBtn} onClick={handleSave} disabled={saving}>
          {saving ? '⏳ Saving...' : '💾 Save Overrides'}
        </button>
      </div>

    </div>
  );
}
