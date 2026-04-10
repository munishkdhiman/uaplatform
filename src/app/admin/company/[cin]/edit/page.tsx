'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import styles from './page.module.css';
import { AIPromptPanel } from './AIPromptPanel';

// Lazy-load CodeMirror (large bundle, not needed for form mode)
const CodeMirrorEditor = dynamic(() => import('./JsonEditor'), { ssr: false, loading: () => <div className={styles.editorLoading}>Loading JSON editor…</div> });

type ViewMode = 'form' | 'json';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function get(obj: Record<string, unknown>, path: string): string {
  const keys = path.split('.');
  let cur: unknown = obj;
  for (const k of keys) {
    if (cur == null || typeof cur !== 'object') return '';
    cur = (cur as Record<string, unknown>)[k];
  }
  return cur == null ? '' : String(cur);
}

function getBool(obj: Record<string, unknown>, path: string): boolean {
  const keys = path.split('.');
  let cur: unknown = obj;
  for (const k of keys) {
    if (cur == null || typeof cur !== 'object') return false;
    cur = (cur as Record<string, unknown>)[k];
  }
  return cur === true;
}

function set(prev: Record<string, unknown>, path: string, value: unknown): Record<string, unknown> {
  const next = JSON.parse(JSON.stringify(prev)) as Record<string, unknown>;
  const keys = path.split('.');
  let obj = next;
  for (let i = 0; i < keys.length - 1; i++) {
    const k = keys[i];
    if (obj[k] == null || typeof obj[k] !== 'object') obj[k] = {};
    obj = obj[k] as Record<string, unknown>;
  }
  obj[keys[keys.length - 1]] = value === '' ? null : value;
  return next;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className={styles.field}>
      <label className={styles.label}>{label}</label>
      {children}
    </div>
  );
}

function Input({ label, value, onChange, placeholder, mono, type }: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; mono?: boolean; type?: string;
}) {
  return (
    <Field label={label}>
      <input
        type={type ?? 'text'}
        className={`${styles.input} ${mono ? styles.mono : ''}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder ?? '— from Probe if blank —'}
      />
    </Field>
  );
}

function Textarea({ label, value, onChange, rows, placeholder }: {
  label: string; value: string; onChange: (v: string) => void; rows?: number; placeholder?: string;
}) {
  return (
    <Field label={label}>
      <textarea className={styles.textarea} rows={rows ?? 4} value={value}
        onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </Field>
  );
}

function Select({ label, value, onChange, options }: {
  label: string; value: string; onChange: (v: string) => void;
  options: { v: string; l: string }[];
}) {
  return (
    <Field label={label}>
      <select className={styles.input} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">— From Probe —</option>
        {options.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
      </select>
    </Field>
  );
}

function Toggle({ label, checked, onChange, variant }: {
  label: string; checked: boolean; onChange: (v: boolean) => void; variant?: 'danger' | 'warning';
}) {
  return (
    <label className={`${styles.toggle} ${checked && variant ? styles[`toggle_${variant}`] : ''}`}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className={styles.toggleLabel}>{label}: <strong>{checked ? 'YES' : 'No'}</strong></span>
    </label>
  );
}

function SectionCard({ icon, title, hint, children, onAI, aiLoading, defaultOpen = true }: {
  icon: string; title: string; hint?: string; children: React.ReactNode;
  onAI?: () => void; aiLoading?: boolean; defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className={`${styles.section} ${open ? styles.sectionOpen : styles.sectionCollapsed}`}>
      <div
        className={styles.sectionHeader}
        onClick={() => setOpen((o) => !o)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && setOpen((o) => !o)}
        aria-expanded={open}
      >
        <span className={styles.sectionChevron}>{open ? '▾' : '▸'}</span>
        <span className={styles.sectionIcon}>{icon}</span>
        <div className={styles.sectionTitleGroup}>
          <h2 className={styles.sectionTitle}>{title}</h2>
          {hint && open && <p className={styles.sectionHint}>{hint}</p>}
          {!open && <p className={styles.sectionCollapsedHint}>Click to expand and edit</p>}
        </div>
        {onAI && open && (
          <button
            className={styles.sectionAiBtn}
            onClick={(e) => { e.stopPropagation(); onAI(); }}
            disabled={aiLoading}
          >
            {aiLoading ? '⏳' : '🤖 AI Generate'}
          </button>
        )}
      </div>
      {open && <div className={styles.sectionBody}>{children}</div>}
    </section>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function AdminEditPage() {
  const { data: session, status: authStatus } = useSession();
  const router = useRouter();
  const params = useParams<{ cin: string }>();
  const cin = params.cin;

  const [mode, setMode] = useState<ViewMode>('form');

  // Shared merged data state — form & JSON editor both read/write this
  const [mergedData, setMergedData] = useState<Record<string, unknown>>({});
  const [probeBase, setProbeBase]   = useState<Record<string, unknown>>({});
  const [jsonText, setJsonText]     = useState('');
  const [jsonError, setJsonError]   = useState('');

  const [loading, setLoading]       = useState(true);
  const [saving, setSaving]         = useState(false);
  const [enriching, setEnriching]   = useState(false);
  // Per-section enrichment loading state
  const [enrichingSection, setEnrichingSection] = useState<Record<string, boolean>>({});
  const [repulling, setRepulling]   = useState(false);
  const [hasOverride, setHasOverride] = useState(false);
  const [msg, setMsg]               = useState<{ type: 'success'|'error'|'warning'; text: string }|null>(null);
  const [companyName, setCompanyName] = useState('');
  const [changedKeys, setChangedKeys] = useState<string[]>([]);

  // Indicative price state
  const [priceInput, setPriceInput]   = useState('');
  const [priceInfo, setPriceInfo]     = useState<{ price: number | null; source: string; sourceLabel: string; note?: string; fetchedAt: string } | null>(null);
  const [priceFetching, setPriceFetching] = useState(false);

  // Auth guard
  useEffect(() => {
    if (authStatus === 'loading') return;
    if (!session?.user || session.user.role !== 'admin') router.replace('/login');
  }, [session, authStatus, router]);

  // Load full data
  const loadData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch(`/api/admin/company/${cin}/full`, {
        // Always bypass browser cache — override files change after every admin save
        cache: 'no-store',
        headers: { 'Cache-Control': 'no-cache' },
      });
      const json = await res.json();
      if (!json.mergedData) { setMsg({ type: 'error', text: 'Company not found in data directory.' }); return; }

      setMergedData(json.mergedData);
      setProbeBase(json.probeBase);
      setJsonText(JSON.stringify(json.mergedData, null, 2));
      setHasOverride(json.hasOverride);
      setCompanyName(json.mergedData?.company?.legal_name ?? cin);

      // Load indicative price if already in override
      const ip = json.mergedData?.indicative_price as typeof priceInfo | undefined;
      if (ip) {
        setPriceInfo(ip);
        setPriceInput(ip.price != null ? String(ip.price) : '');
      }

      // Show which top-level keys are currently overridden
      setChangedKeys(Object.keys(json.currentOverride ?? {}));
    } catch (e) {
      setMsg({ type: 'error', text: `Failed to load: ${e}` });
    } finally {
      if (!silent) setLoading(false);
    }
  }, [cin]);

  useEffect(() => {
    if (session?.user?.role === 'admin') loadData();
  }, [session, loadData]);

  // Sync mergedData → jsonText when form changes
  const syncJsonFromForm = useCallback(() => {
    setJsonText(JSON.stringify(mergedData, null, 2));
  }, [mergedData]);

  // When switching to JSON tab, sync from form
  function switchMode(m: ViewMode) {
    if (m === 'json') syncJsonFromForm();
    if (m === 'form') {
      // Parse JSON back into mergedData when switching to form
      try {
        const parsed = JSON.parse(jsonText) as Record<string, unknown>;
        setMergedData(parsed);
        setJsonError('');
      } catch {
        setJsonError('Invalid JSON — fix errors before switching to Form view.');
        return;
      }
    }
    setMode(m);
  }

  // Form field getter/setter
  function fGet(path: string) { return get(mergedData, path); }
  function fGetBool(path: string) { return getBool(mergedData, path); }
  function fSet(path: string, value: unknown) {
    setMergedData((prev) => set(prev, path, value));
  }

  // JSON editor change
  function onJsonChange(value: string) {
    setJsonText(value);
    try {
      JSON.parse(value);
      setJsonError('');
    } catch (e) {
      setJsonError(String(e));
    }
  }

  // Save — works for both modes
  async function handleSave() {
    setSaving(true);
    setMsg(null);

    // Determine what to send
    let dataToSave: Record<string, unknown>;
    if (mode === 'json') {
      try {
        dataToSave = JSON.parse(jsonText) as Record<string, unknown>;
      } catch {
        setMsg({ type: 'error', text: '❌ Cannot save — JSON has syntax errors.' });
        setSaving(false);
        return;
      }
    } else {
      dataToSave = mergedData;
    }

    try {
      // POST full data to /full endpoint — server computes diff and saves override
      const res = await fetch(`/api/admin/company/${cin}/full`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dataToSave),
      });
      const json = await res.json();
      if (json.success) {
        setChangedKeys(json.changedKeys ?? []);
        setMsg({
          type: json.changed === 0 ? 'warning' : 'success',
          text: json.changed === 0
            ? '⚠️ No changes detected — data matches Probe base.'
            : `✅ Saved ${json.changed} changed field group(s): ${(json.changedKeys ?? []).join(', ')}. CDP is now live.`,
        });
        setHasOverride(json.changed > 0);
        // Bust Next.js client-side router cache so CDP reflects changes immediately
        router.refresh();
        await loadData(true);
      } else {
        setMsg({ type: 'error', text: `❌ Save failed: ${json.error}` });
      }
    } catch (e) {
      setMsg({ type: 'error', text: `❌ ${e}` });
    } finally {
      setSaving(false);
    }
  }

  async function handleEnrich() {
    setEnriching(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/company/${cin}/enrich`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) });
      const json = await res.json();
      setMsg({ type: json.success ? 'success' : 'error', text: json.success ? `🤖 AI enrichment done: ${json.enriched?.join(', ')}` : `❌ ${json.error}` });
      if (json.success) await loadData();
    } finally { setEnriching(false); }
  }

  /** Enrich a specific section with an optional custom prompt */
  async function handleEnrichSection(section: 'swot' | 'astro' | 'descriptions' | 'news' | 'ipo', customPrompt: string) {
    setEnrichingSection((s) => ({ ...s, [section]: true }));
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/company/${cin}/enrich`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sections: [section], prompts: { [section]: customPrompt } }),
      });
      const json = await res.json();
      if (json.success) {
        setMsg({
          type: 'success',
          text: `🤖 ${section.toUpperCase()} generated. Reloading fields…`,
        });
        // Silent refresh — updates form fields without full loading spinner
        await loadData(true);
        setMsg({
          type: 'success',
          text: `✅ ${section.toUpperCase()} AI generation complete. Fields updated!`,
        });
      } else {
        setMsg({ type: 'error', text: `❌ ${json.error ?? json.message ?? 'Generation failed'}` });
      }
    } catch (e) {
      setMsg({ type: 'error', text: `❌ ${e}` });
    } finally {
      setEnrichingSection((s) => ({ ...s, [section]: false }));
    }
  }

  async function handleClear() {
    if (!confirm('Reset all manual edits? Company will show raw Probe data.')) return;
    await fetch(`/api/admin/company/${cin}/override`, { method: 'DELETE' });
    setMsg({ type: 'success', text: '✅ Override cleared. Company shows raw Probe data.' });
    setHasOverride(false);
    setChangedKeys([]);
    setPriceInfo(null);
    setPriceInput('');
    await loadData();
  }

  /** Fetch indicative price via resolution pipeline */
  async function handleFetchPrice(manual?: boolean) {
    setPriceFetching(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/company/${cin}/indicative-price`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(manual && priceInput ? { price: Number(priceInput) } : { refresh: true }),
      });
      const json = await res.json();
      if (json.success) {
        setPriceInfo(json.indicativePrice);
        setPriceInput(json.indicativePrice.price != null ? String(json.indicativePrice.price) : '');
        setMsg({ type: 'success', text: `💰 Price set: ₹${json.indicativePrice.price} (${json.indicativePrice.sourceLabel}). CDP updated.` });
        // Bust Next.js client-side router cache so CDP shows new price on next visit
        router.refresh();
        await loadData(true);
      } else {
        setMsg({ type: 'error', text: `❌ ${json.error}` });
      }
    } catch (e) {
      setMsg({ type: 'error', text: `❌ ${e}` });
    } finally {
      setPriceFetching(false);
    }
  }

  async function handleRepull() {
    setRepulling(true);
    setMsg(null);
    try {
      const res = await fetch('/api/admin/pull-company', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cin, force: true }),
      });
      const json = await res.json();
      setMsg({
        type: json.success ? 'success' : 'error',
        text: json.success ? `✅ Re-pulled from Probe. ${json.overridePreserved ? 'Manual overrides preserved.' : ''}` : `❌ ${json.error}`,
      });
      if (json.success) await loadData();
    } finally { setRepulling(false); }
  }

  // Keyboard shortcut: Ctrl+S
  const saveRef = useRef(handleSave);
  saveRef.current = handleSave;
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); saveRef.current(); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  if (authStatus === 'loading' || loading) {
    return <div className={styles.page}><div className={styles.loading}>Loading editor…</div></div>;
  }

  const financials = (mergedData?.financials as Record<string, unknown>[]) ?? [];

  return (
    <div className={styles.page}>

      {/* ── Sticky Header ── */}
      <div className={styles.header}>
        <button className={styles.backBtn} onClick={() => router.push('/admin')}>← Admin</button>

        <div className={styles.headerMid}>
          <div className={styles.titleRow}>
            <h1 className={styles.title}>{companyName}</h1>
            {hasOverride && (
              <span className={styles.overrideBadge} title={`Overriding: ${changedKeys.join(', ')}`}>
                ✏️ {changedKeys.length} field group{changedKeys.length !== 1 ? 's' : ''} overridden
              </span>
            )}
          </div>
          <p className={styles.subtitle}>
            <code className={styles.cin}>{cin}</code>
            {' · '}
            <a href={`/company/${cin}`} target="_blank" rel="noopener" className={styles.viewLink}>
              View CDP ↗
            </a>
          </p>
        </div>

        {/* Mode toggle */}
        <div className={styles.modeToggle}>
          <button
            className={`${styles.modeBtn} ${mode === 'form' ? styles.modeBtnActive : ''}`}
            onClick={() => switchMode('form')}
          >
            📋 Form
          </button>
          <button
            className={`${styles.modeBtn} ${mode === 'json' ? styles.modeBtnActive : ''}`}
            onClick={() => switchMode('json')}
          >
            {'{ }'} JSON
          </button>
        </div>

        <div className={styles.headerActions}>
          <button className={styles.btnRepull} onClick={handleRepull} disabled={repulling}>{repulling ? '⏳' : '🔄 Re-pull'}</button>
          <button className={styles.btnEnrich} onClick={handleEnrich} disabled={enriching}>{enriching ? '⏳ AI…' : '🤖 AI Enrich'}</button>
          {hasOverride && <button className={styles.btnClear} onClick={handleClear}>🗑️ Clear</button>}
          <button className={styles.saveBtnInline} onClick={handleSave} disabled={saving || (mode === 'json' && !!jsonError)}>
            {saving ? '⏳' : '💾 Save'}
          </button>
        </div>
      </div>

      {/* Message */}
      {msg && <div className={`${styles.msg} ${styles[`msg_${msg.type}`]}`}>{msg.text}</div>}
      {jsonError && mode === 'json' && <div className={`${styles.msg} ${styles.msg_error}`}>🔴 JSON Error: {jsonError}</div>}

      {/* ── Content ── */}
      {mode === 'json' ? (

        /* ── JSON EDITOR MODE ── */
        <div className={styles.jsonWrap}>
          <div className={styles.jsonMeta}>
            <span>Full company JSON — edit any field and save. Only changed values are stored as overrides.</span>
            <span className={styles.jsonShortcut}>Ctrl+S to save</span>
          </div>
          <CodeMirrorEditor value={jsonText} onChange={onJsonChange} />
        </div>

      ) : (

        /* ── FORM MODE ── */
        <div className={styles.formGrid}>

          {/* Banner for Advanced Fields */}
          <div style={{ gridColumn: '1 / -1', background: 'var(--color-primary-dim)', padding: '16px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-primary-border)', color: 'var(--color-primary-dark)' }}>
            <strong>Need to edit Shareholdings, Peer Comparison, Legal Cases, or other advanced fields?</strong> 
            <p style={{ margin: '4px 0 0', fontSize: '0.9rem' }}>
              Switch to <strong>JSON Mode</strong> using the <code>{'{ }'} JSON</code> toggle at the top of the page. This gives you full access to modify all 40+ attributes of the company profile.
            </p>
          </div>

          {/* 0. Indicative Price */}
          <SectionCard icon="💰" title="Indicative Price" hint="Priority: Admin manual → In-house trades → Gemini scrape → Allotment proxy">
            <div className={styles.priceSection}>
              <div className={styles.priceInputRow}>
                <div className={styles.priceFieldWrap}>
                  <label className={styles.label}>Indicative Price (₹ per share)</label>
                  <div className={styles.priceInputGroup}>
                    <span className={styles.pricePrefix}>₹</span>
                    <input
                      className={`${styles.input} ${styles.mono} ${styles.priceInput}`}
                      type="number"
                      step="0.01"
                      value={priceInput}
                      onChange={(e) => setPriceInput(e.target.value)}
                      placeholder="e.g. 245.50"
                    />
                    <button
                      className={styles.priceSaveBtn}
                      disabled={priceFetching || !priceInput}
                      onClick={() => handleFetchPrice(true)}
                    >
                      {priceFetching ? '⏳' : '💾 Save Price'}
                    </button>
                  </div>
                </div>
                <button
                  className={styles.priceFetchBtn}
                  disabled={priceFetching}
                  onClick={() => handleFetchPrice(false)}
                >
                  {priceFetching ? '⏳ Fetching…' : '🔍 Auto-fetch (AI)'}
                </button>
              </div>

              {priceInfo && (
                <div className={styles.priceResult}>
                  <div className={styles.priceDisplay}>
                    {priceInfo.price != null
                      ? <span className={styles.priceValue}>₹{Number(priceInfo.price).toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
                      : <span className={styles.priceNa}>Not Available</span>
                    }
                    <span className={`${styles.priceSourceBadge} ${styles[`source_${priceInfo.source ?? 'allotment_proxy'}`]}`}>
                      {priceInfo.sourceLabel}
                    </span>
                  </div>
                  {priceInfo.note && <p className={styles.priceNote}>{priceInfo.note}</p>}
                  <p className={styles.priceMeta}>Fetched: {new Date(priceInfo.fetchedAt).toLocaleString('en-IN')}</p>
                </div>
              )}

              <div className={styles.priceHelp}>
                <strong>How it works:</strong>
                <ol>
                  <li><strong>Admin manual price</strong> (this field) — highest priority, always shown on CDP</li>
                  <li><strong>In-house trades</strong> — latest price from <code>data/trades/{'{CIN}'}.json</code></li>
                  <li><strong>AI scrape</strong> — Gemini fetches from Unlistedzone / Planify</li>
                  <li><strong>Allotment proxy</strong> — face value + premium from latest securities allotment</li>
                </ol>
              </div>
            </div>
          </SectionCard>

          {/* 1. Company Info */}
          <SectionCard icon="🏢" title="Company Info" hint="Core registration data from MCA via Probe" defaultOpen={false}>
            <div className={styles.grid3}>
              <Input label="Legal Name" value={fGet('company.legal_name')} onChange={(v) => fSet('company.legal_name', v)} />
              <Select label="Status" value={fGet('company.status')} onChange={(v) => fSet('company.status', v)} options={[
                { v: 'Active', l: 'Active' }, { v: 'Dormant', l: 'Dormant' },
                { v: 'Strike Off', l: 'Strike Off' }, { v: 'Under Liquidation', l: 'Under Liquidation' },
              ]} />
              <Select label="E-filing Status" value={fGet('company.efiling_status')} onChange={(v) => fSet('company.efiling_status', v)} options={[
                { v: 'ACTIVE', l: 'ACTIVE' }, { v: 'ACTIVE (COMPLIANT)', l: 'ACTIVE (COMPLIANT)' },
                { v: 'ACTIVE (NON-COMPLIANT)', l: 'ACTIVE (NON-COMPLIANT)' }, { v: 'DORMANT', l: 'DORMANT' },
              ]} />
              <Input label="Classification" value={fGet('company.classification')} onChange={(v) => fSet('company.classification', v)} />
              <Input label="Active Compliance" value={fGet('company.active_compliance')} onChange={(v) => fSet('company.active_compliance', v)} />
              <Input label="CIRP Status" value={fGet('company.cirp_status')} onChange={(v) => fSet('company.cirp_status', v)} />
              <Input label="Paid-up Capital (₹)" value={fGet('company.paid_up_capital')} onChange={(v) => fSet('company.paid_up_capital', v ? Number(v) : null)} type="number" mono />
              <Input label="Authorized Capital (₹)" value={fGet('company.authorized_capital')} onChange={(v) => fSet('company.authorized_capital', v ? Number(v) : null)} type="number" mono />
              <Input label="Incorporation Date" value={fGet('company.incorporation_date')} onChange={(v) => fSet('company.incorporation_date', v)} placeholder="YYYY-MM-DD" />
              <Input label="Last AGM Date" value={fGet('company.last_agm_date')} onChange={(v) => fSet('company.last_agm_date', v)} placeholder="YYYY-MM-DD" />
              <Input label="PAN" value={fGet('company.pan')} onChange={(v) => fSet('company.pan', v)} mono />
              <Input label="Website" value={fGet('company.website')} onChange={(v) => fSet('company.website', v)} placeholder="https://" />
              <Input label="Email" value={fGet('company.email')} onChange={(v) => fSet('company.email', v)} />
            </div>
          </SectionCard>

          {/* 2. Registered Address */}
          <SectionCard icon="📍" title="Registered Address" defaultOpen={false}>
            <div className={styles.grid3}>
              <Input label="Address Line 1" value={fGet('company.registered_address.address_line1')} onChange={(v) => fSet('company.registered_address.address_line1', v)} />
              <Input label="Address Line 2" value={fGet('company.registered_address.address_line2')} onChange={(v) => fSet('company.registered_address.address_line2', v)} />
              <Input label="City" value={fGet('company.registered_address.city')} onChange={(v) => fSet('company.registered_address.city', v)} />
              <Input label="State" value={fGet('company.registered_address.state')} onChange={(v) => fSet('company.registered_address.state', v)} />
              <Input label="Pincode" value={fGet('company.registered_address.pincode')} onChange={(v) => fSet('company.registered_address.pincode', v)} mono />
              <Input label="Country" value={fGet('company.registered_address.country')} onChange={(v) => fSet('company.registered_address.country', v)} placeholder="India" />
            </div>
          </SectionCard>

          {/* 3. Descriptions */}
          <SectionCard icon="📝" title="Descriptions">
            <div className={styles.descFields}>
              <Field label={`100-char Tagline (${fGet('description.desc_hundred_char').length}/120)`}>
                <input className={styles.input} maxLength={120}
                  value={fGet('description.desc_hundred_char')}
                  onChange={(e) => fSet('description.desc_hundred_char', e.target.value)}
                  placeholder="Short company tagline" />
              </Field>
              <Textarea label="500-char Overview" rows={4}
                value={fGet('description.desc_five_hundred_char')}
                onChange={(v) => fSet('description.desc_five_hundred_char', v)} />
              <Textarea label="Full Description (~1000 chars)" rows={7}
                value={fGet('description.desc_thousand_char')}
                onChange={(v) => fSet('description.desc_thousand_char', v)} />
            </div>
            <AIPromptPanel
              section="descriptions"
              cin={cin}
              onGenerate={(p) => handleEnrichSection('descriptions', p)}
              loading={enrichingSection.descriptions}
            />
          </SectionCard>

          {/* 4. Key Indicators */}
          <SectionCard icon="📊" title="Key Indicators" hint="Compliance flags and financial bands" defaultOpen={false}>
            <div className={styles.grid3}>
              <Select label="Revenue Band" value={fGet('key_indicators.revenue')} onChange={(v) => fSet('key_indicators.revenue', v)} options={[
                { v: 'Between 0 and 1 cr.', l: '₹0–1 Cr' }, { v: 'Between 1 and 5 cr.', l: '₹1–5 Cr' },
                { v: 'Between 5 and 10 cr.', l: '₹5–10 Cr' }, { v: 'Between 10 and 25 cr.', l: '₹10–25 Cr' },
                { v: 'Between 25 and 50 cr.', l: '₹25–50 Cr' }, { v: 'Between 50 and 250 cr.', l: '₹50–250 Cr' },
                { v: 'Between 250 and 500 cr.', l: '₹250–500 Cr' }, { v: 'More than 500 cr.', l: '₹500+ Cr' },
              ]} />
              <Select label="Profit Band" value={fGet('key_indicators.profit')} onChange={(v) => fSet('key_indicators.profit', v)} options={[
                { v: 'Between 0 and 1 cr.', l: '₹0–1 Cr' }, { v: 'Between 1 and 5 cr.', l: '₹1–5 Cr' },
                { v: 'Between 5 and 10 cr.', l: '₹5–10 Cr' }, { v: 'Between 10 and 50 cr.', l: '₹10–50 Cr' },
                { v: 'Loss', l: 'Loss-making' },
              ]} />
              <Input label="Employee Count" value={fGet('key_indicators.employee_count')} onChange={(v) => fSet('key_indicators.employee_count', v)} placeholder="e.g. 50-100 employees" />
              <Input label="GST Filing Delay" value={fGet('key_indicators.gst_filing_delay')} onChange={(v) => fSet('key_indicators.gst_filing_delay', v)} />
              <Input label="EPF Payment Delay" value={fGet('key_indicators.epf_payment_delay')} onChange={(v) => fSet('key_indicators.epf_payment_delay', v)} />
            </div>
            <div className={styles.toggleGrid}>
              <Toggle label="Bureau Defaults" checked={fGetBool('key_indicators.bureau_defaults')} onChange={(v) => fSet('key_indicators.bureau_defaults', v)} variant="danger" />
              <Toggle label="Pending Legal Cases" checked={fGetBool('key_indicators.pending_cases_filed_against_this_corporate')} onChange={(v) => fSet('key_indicators.pending_cases_filed_against_this_corporate', v)} variant="danger" />
            </div>
          </SectionCard>

          {/* 5. Financials — per year */}
          {financials.map((fy, i) => {
            const yKey = `financials[${i}]`;
            function fyGet(path: string) { return get(fy, path); }
            function fySet(path: string, value: unknown) {
              setMergedData((prev) => {
                const next = JSON.parse(JSON.stringify(prev)) as Record<string, unknown>;
                const arr = (next.financials as Record<string, unknown>[]);
                arr[i] = set(arr[i], path, value);
                return next;
              });
            }
            return (
              <SectionCard key={yKey} icon="📈" title={`Financials — ${fyGet('year')} (${fyGet('nature')})`} hint="P&L · Balance Sheet · Ratios · Cash Flow" defaultOpen={false}>
                <p className={styles.subGroup}>Profit &amp; Loss</p>
                <div className={styles.grid3}>
                  {([['pnl.lineItems.net_revenue','Net Revenue (₹)'],['pnl.lineItems.operating_profit','Operating Profit (₹)'],
                    ['pnl.lineItems.profit_before_tax','PBT (₹)'],['pnl.lineItems.profit_after_tax','PAT (₹)'],
                    ['pnl.lineItems.total_employee_benefit_expense','Employee Exp (₹)'],['pnl.lineItems.depreciation','Depreciation (₹)'],
                    ['pnl.lineItems.interest','Interest (₹)'],['pnl.lineItems.income_tax','Income Tax (₹)'],
                    ['pnl.lineItems.other_income','Other Income (₹)'],['pnl.lineItems.total_other_expenses','Other Expenses (₹)'],
                  ] as [string,string][]).map(([p,l]) => (
                    <Input key={p} label={l} type="number" mono value={fyGet(p)} onChange={(v) => fySet(p, v ? Number(v) : null)} />
                  ))}
                </div>
                <p className={styles.subGroup}>Balance Sheet</p>
                <div className={styles.grid3}>
                  {([['bs.liabilities.share_capital','Share Capital (₹)'],['bs.liabilities.reserves_and_surplus','Reserves & Surplus (₹)'],
                    ['bs.liabilities.long_term_borrowings','LT Borrowings (₹)'],['bs.liabilities.short_term_borrowings','ST Borrowings (₹)'],
                    ['bs.liabilities.trade_payables','Trade Payables (₹)'],['bs.subTotals.total_equity','Total Equity (₹)'],
                    ['bs.subTotals.total_debt','Total Debt (₹)'],['bs.assets.tangible_assets','Tangible Assets (₹)'],
                    ['bs.assets.inventories','Inventories (₹)'],['bs.assets.trade_receivables','Trade Receivables (₹)'],
                    ['bs.assets.cash_and_bank_balances','Cash & Bank (₹)'],['bs.assets.given_assets_total','Total Assets (₹)'],
                  ] as [string,string][]).map(([p,l]) => (
                    <Input key={p} label={l} type="number" mono value={fyGet(p)} onChange={(v) => fySet(p, v ? Number(v) : null)} />
                  ))}
                </div>
                <p className={styles.subGroup}>Key Ratios</p>
                <div className={styles.grid3}>
                  {([['ratios.revenue_growth','Revenue Growth (%)'],['ratios.net_margin','Net Margin (%)'],
                    ['ratios.ebitda_margin','EBITDA Margin (%)'],['ratios.return_on_equity','ROE (%)'],
                    ['ratios.return_on_capital_employed','ROCE (%)'],['ratios.debt_by_equity','D/E Ratio'],
                    ['ratios.current_ratio','Current Ratio'],['ratios.interest_coverage_ratio','Interest Coverage'],
                    ['ratios.debtors_by_sales_days','Debtor Days'],['ratios.inventory_by_sales_days','Inventory Days'],
                    ['ratios.cash_conversion_cycle','Cash Conversion Cycle'],
                  ] as [string,string][]).map(([p,l]) => (
                    <Input key={p} label={l} type="number" mono value={fyGet(p)} onChange={(v) => fySet(p, v ? Number(v) : null)} />
                  ))}
                </div>
                <p className={styles.subGroup}>Cash Flow</p>
                <div className={styles.grid3}>
                  {([['cash_flow.cash_flows_from_used_in_operating_activities','Operating CF (₹)'],
                    ['cash_flow.cash_flows_from_used_in_investing_activities','Investing CF (₹)'],
                    ['cash_flow.cash_flows_from_used_in_financing_activities','Financing CF (₹)'],
                    ['cash_flow.incr_decr_in_cash_cash_equv','Net Change in Cash (₹)'],
                    ['cash_flow.cash_flow_statement_at_end_of_period','Closing Cash (₹)'],
                  ] as [string,string][]).map(([p,l]) => (
                    <Input key={p} label={l} type="number" mono value={fyGet(p)} onChange={(v) => fySet(p, v ? Number(v) : null)} />
                  ))}
                </div>
              </SectionCard>
            );
          })}

          {/* 6. SWOT */}
          <SectionCard icon="⚡" title="SWOT Analysis" hint="One point per line — edit directly or use AI">
            <div className={styles.swotGrid}>
              {([['ai_swot.strengths','Strengths','success'],['ai_swot.weaknesses','Weaknesses','danger'],
                ['ai_swot.opportunities','Opportunities','primary'],['ai_swot.threats','Threats','warning'],
              ] as [string,string,string][]).map(([path, label, variant]) => {
                const key = path.split('.')[1] as 'strengths'|'weaknesses'|'opportunities'|'threats';
                const swot = (mergedData?.ai_swot as Record<string,string[]>|undefined) ?? {};
                const arr = swot[key] ?? [];
                return (
                  <div key={key} className={`${styles.swotField} ${styles[`swotField_${variant}`]}`}>
                    <label className={styles.label}>{label}</label>
                    <textarea className={styles.textarea} rows={5}
                      value={arr.join('\n')}
                      onChange={(e) => {
                        const lines = e.target.value.split('\n');
                        setMergedData((prev) => {
                          const next = JSON.parse(JSON.stringify(prev)) as Record<string,unknown>;
                          if (!next.ai_swot || typeof next.ai_swot !== 'object') next.ai_swot = {};
                          (next.ai_swot as Record<string,unknown>)[key] = lines;
                          return next;
                        });
                      }}
                      placeholder={`One ${label.toLowerCase()} per line…`}
                    />
                  </div>
                );
              })}
            </div>
            <AIPromptPanel
              section="swot"
              cin={cin}
              onGenerate={(p) => handleEnrichSection('swot', p)}
              loading={enrichingSection.swot}
            />
          </SectionCard>

          {/* 7. Astro Insight */}
          <SectionCard icon="✨" title="Astro Insight">
            <div className={styles.grid3}>
              <Input label="Zodiac Sign" value={fGet('ai_astro.sign')} onChange={(v) => fSet('ai_astro.sign', v)} placeholder="e.g. Libra" />
              <Input label="Tagline" value={fGet('ai_astro.tagline')} onChange={(v) => fSet('ai_astro.tagline', v)} />
              <div></div>
              <Field label="Insight Text">
                <textarea className={styles.textarea} rows={3}
                  value={fGet('ai_astro.insight')} onChange={(e) => fSet('ai_astro.insight', e.target.value)}
                  placeholder="Fun astrology-flavoured insight…" />
              </Field>
            </div>
            <AIPromptPanel
              section="astro"
              cin={cin}
              onGenerate={(p) => handleEnrichSection('astro', p)}
              loading={enrichingSection.astro}
            />
          </SectionCard>

          {/* 8. AI News feed */}
          <SectionCard icon="📰" title="AI News Feed">
            <div className={styles.grid1} style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px' }}>
              {Array.isArray(mergedData?.ai_news) && mergedData.ai_news.length > 0 ? (
                mergedData.ai_news.map((n: any, idx: number) => (
                  <div key={idx} style={{ padding: '12px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg-secondary)' }}>
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                      <div style={{ flex: 1 }}>
                        <Input label={`Headline ${idx + 1}`} value={n.title} onChange={(v) => {
                          setMergedData(prev => {
                            const next = JSON.parse(JSON.stringify(prev));
                            next.ai_news[idx].title = v;
                            return next;
                          });
                        }} />
                      </div>
                      <div style={{ width: '150px' }}>
                        <Select label="Sentiment" value={n.sentiment} onChange={(v) => {
                          setMergedData(prev => {
                            const next = JSON.parse(JSON.stringify(prev));
                            next.ai_news[idx].sentiment = v;
                            return next;
                          });
                        }} options={[
                          { v: 'Positive', l: 'Positive' },
                          { v: 'Neutral', l: 'Neutral' },
                          { v: 'Negative', l: 'Negative' },
                        ]} />
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ color: 'var(--color-slate)', fontSize: '0.9rem' }}>No AI news matched. Click Generate below to fetch and analyze top RSS headlines.</div>
              )}
            </div>
            <AIPromptPanel
              section="news"
              cin={cin}
              onGenerate={(p) => handleEnrichSection('news', p)}
              loading={enrichingSection.news}
            />
          </SectionCard>

          {/* 9. IPO Summary */}
          <SectionCard icon="🏦" title="IPO Summary" hint="AI-generated IPO analysis — saved to ai_ipo override" defaultOpen={false}>
            <div className={styles.grid3} style={{ marginBottom: '16px' }}>
              <Input
                label="IPO Status"
                value={fGet('ai_ipo.ipoStatus')}
                onChange={(v) => fSet('ai_ipo.ipoStatus', v)}
                placeholder="No DRHP"
              />
              <Input
                label="Filing Date"
                value={fGet('ai_ipo.filingDate')}
                onChange={(v) => fSet('ai_ipo.filingDate', v)}
                placeholder="YYYY-MM-DD or blank"
              />
              <Input
                label="IPO Readiness Score (1–10)"
                type="number"
                mono
                value={fGet('ai_ipo.ipoReadinessScore')}
                onChange={(v) => fSet('ai_ipo.ipoReadinessScore', v ? Number(v) : null)}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px' }}>
              <Textarea
                label="Status Context (1 sentence)"
                rows={2}
                value={fGet('ai_ipo.statusContext')}
                onChange={(v) => fSet('ai_ipo.statusContext', v)}
                placeholder="Current IPO status in plain English…"
              />
              <Textarea
                label="DRHP Summary (max 60 words)"
                rows={4}
                value={fGet('ai_ipo.drhpSummary')}
                onChange={(v) => fSet('ai_ipo.drhpSummary', v)}
                placeholder="DRHP journey, readiness and investor watch points…"
              />
              <Textarea
                label="Investor Verdict"
                rows={2}
                value={fGet('ai_ipo.investorVerdict')}
                onChange={(v) => fSet('ai_ipo.investorVerdict', v)}
                placeholder="MEDIUM TERM - one sentence rationale"
              />
              <Input
                label="SEBI Filing URL (direct link to DRHP on sebi.gov.in)"
                value={fGet('ai_ipo.sebiUrl')}
                onChange={(v) => fSet('ai_ipo.sebiUrl', v)}
                placeholder="https://www.sebi.gov.in/sebi_data/attachdocs/…"
              />
            </div>
            <div className={styles.swotGrid} style={{ marginBottom: '16px' }}>
              <div className={`${styles.swotField} ${styles.swotField_success}`}>
                <label className={styles.label}>Key Highlights (one per line)</label>
                <textarea
                  className={styles.textarea}
                  rows={4}
                  value={((mergedData?.ai_ipo as any)?.keyHighlights ?? []).join('\n')}
                  onChange={(e) => {
                    const lines = e.target.value.split('\n');
                    setMergedData((prev) => {
                      const next = JSON.parse(JSON.stringify(prev)) as Record<string, unknown>;
                      if (!next.ai_ipo || typeof next.ai_ipo !== 'object') next.ai_ipo = {};
                      (next.ai_ipo as Record<string, unknown>).keyHighlights = lines;
                      return next;
                    });
                  }}
                  placeholder="One highlight per line…"
                />
              </div>
              <div className={`${styles.swotField} ${styles.swotField_danger}`}>
                <label className={styles.label}>Watch Points (one per line)</label>
                <textarea
                  className={styles.textarea}
                  rows={4}
                  value={((mergedData?.ai_ipo as any)?.watchPoints ?? []).join('\n')}
                  onChange={(e) => {
                    const lines = e.target.value.split('\n');
                    setMergedData((prev) => {
                      const next = JSON.parse(JSON.stringify(prev)) as Record<string, unknown>;
                      if (!next.ai_ipo || typeof next.ai_ipo !== 'object') next.ai_ipo = {};
                      (next.ai_ipo as Record<string, unknown>).watchPoints = lines;
                      return next;
                    });
                  }}
                  placeholder="One risk per line…"
                />
              </div>
            </div>
            <AIPromptPanel
              section="ipo"
              cin={cin}
              onGenerate={(p) => handleEnrichSection('ipo', p)}
              loading={enrichingSection.ipo}
            />
          </SectionCard>
        </div>
      )}

      {/* ── Inline Save Action at the bottom of the form ── */}
      <div style={{ padding: '0 24px', display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
         <button
            className={styles.saveBtnInline}
            style={{ fontSize: '1rem', padding: '12px 32px' }}
            onClick={handleSave}
            disabled={saving || (mode === 'json' && !!jsonError)}
         >
            {saving ? '⏳ Saving…' : '💾 Save Current Changes (Ctrl+S)'}
         </button>
      </div>

      {/* ── Sticky Save Bar ── */}
      <div className={styles.saveBar}>
        <div className={styles.saveInfo}>
          {mode === 'json'
            ? jsonError
              ? <span className={styles.saveBarError}>🔴 Fix JSON errors before saving</span>
              : '{ } JSON Editor — editing full company data. Only changed fields will be stored as overrides.'
            : hasOverride
              ? `✏️ Overriding ${changedKeys.length} field group(s): ${changedKeys.join(', ')}`
              : 'No active overrides — all fields show raw Probe data.'}
        </div>
        <button
          className={styles.saveBtn}
          onClick={handleSave}
          disabled={saving || (mode === 'json' && !!jsonError)}
        >
          {saving ? '⏳ Saving…' : '💾 Save  (Ctrl+S)'}
        </button>
      </div>

    </div>
  );
}
