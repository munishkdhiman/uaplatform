'use client';

/**
 * AIPromptPanel — shows and edits the global AI prompt for a section.
 * Loading: reads from GET /api/admin/prompts (global, shared)
 * First-time: falls back to GET /api/admin/company/[cin]/enrich for the live default with company context
 * Saving: writes to POST /api/admin/prompts — updates for ALL companies
 */
import { useState, useCallback } from 'react';
import styles from './AIPromptPanel.module.css';

interface AIPromptPanelProps {
  section: 'swot' | 'astro' | 'descriptions' | 'news' | 'ipo';
  cin: string;
  onGenerate: (customPrompt: string) => Promise<void>;
  loading?: boolean;
}

const SECTION_LABELS: Record<string, string> = {
  swot: 'SWOT Analysis',
  astro: 'Astro Insight',
  descriptions: 'Descriptions',
  news: 'News Feed',
  ipo: 'IPO Summary',
};

export function AIPromptPanel({ section, cin, onGenerate, loading }: AIPromptPanelProps) {
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [loadingPrompt, setLoadingPrompt] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isCustom, setIsCustom] = useState(false);
  const [savedAt, setSavedAt] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  const loadPrompt = useCallback(async () => {
    if (loaded) return;
    setLoadingPrompt(true);
    try {
      // 1. Try global prompts first
      const globalRes = await fetch('/api/admin/prompts');
      const global = await globalRes.json();

      if (global.isCustom && global.prompts?.[section]) {
        setPrompt(global.prompts[section]);
        setIsCustom(true);
        setSavedAt(global.updatedAt ?? '');
      } else {
        // 2. Fall back to live company default (with context filled in)
        const defaultRes = await fetch(`/api/admin/company/${cin}/enrich`);
        const defaults = await defaultRes.json();
        const defaultPrompt = defaults.prompts?.[section] ?? '';
        // Convert to global template: replace company-specific context block with {{context}}
        // The context block starts after the first blank line after company-specific info
        // For now, show the full default with a note
        setPrompt(defaultPrompt);
        setIsCustom(false);
      }
      setLoaded(true);
    } catch {
      setPrompt('Failed to load prompt.');
    } finally {
      setLoadingPrompt(false);
    }
  }, [loaded, section, cin]);

  function toggle() {
    if (!open) loadPrompt();
    setOpen((o) => !o);
  }

  async function resetToDefault() {
    setLoadingPrompt(true);
    setLoaded(false);
    try {
      const res = await fetch(`/api/admin/company/${cin}/enrich`);
      const json = await res.json();
      setPrompt(json.prompts?.[section] ?? '');
      setIsCustom(false);
    } finally {
      setLoadingPrompt(false);
      setLoaded(true);
    }
  }

  /** Save prompt globally — applies to all future AI generations for all companies */
  async function saveGlobally() {
    setSaving(true);
    setSaveMsg('');
    try {
      // Load existing global prompts, update only this section
      const getRes = await fetch('/api/admin/prompts');
      const existing = await getRes.json();

      // Build full prompts object (don't overwrite other sections)
      const currentPrompts = existing.prompts ?? {};
      const updated = {
        swot: currentPrompts.swot ?? '[default]',
        astro: currentPrompts.astro ?? '[default]',
        descriptions: currentPrompts.descriptions ?? '[default]',
        [section]: prompt,
      };

      const saveRes = await fetch('/api/admin/prompts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });
      const json = await saveRes.json();

      if (json.success) {
        setIsCustom(true);
        setSavedAt(json.updatedAt);
        setSaveMsg('✅ Saved globally — all companies will use this prompt.');
      } else {
        setSaveMsg(`❌ ${json.error}`);
      }
    } catch (e) {
      setSaveMsg(`❌ ${e}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={styles.panel}>
      <button
        className={`${styles.toggle} ${open ? styles.toggleOpen : ''}`}
        onClick={toggle}
        type="button"
      >
        <span className={styles.toggleIcon}>{open ? '▾' : '▸'}</span>
        🤖 AI Prompt — {SECTION_LABELS[section]}
        {isCustom
          ? <span className={styles.globalBadge}>✅ Global custom</span>
          : <span className={styles.defaultBadge}>Built-in default</span>
        }
        <span className={styles.toggleHint}>Edit &amp; save globally for all companies</span>
      </button>

      {open && (
        <div className={styles.body}>
          <div className={styles.promptHeader}>
            <div className={styles.promptLabelGroup}>
              <span className={styles.promptLabel}>
                {isCustom
                  ? `Global custom prompt${savedAt ? ` — saved ${new Date(savedAt).toLocaleString('en-IN')}` : ''}`
                  : 'Built-in default (company context auto-injected)'}
              </span>
              {!isCustom && (
                <span className={styles.contextNote}>
                  💡 Tip: Use <code>{'{{context}}'}</code> where you want company financials injected. If omitted, context is appended automatically when running.
                </span>
              )}
            </div>
            <button className={styles.resetBtn} onClick={resetToDefault} disabled={loadingPrompt}>
              ↺ Load built-in default
            </button>
          </div>

          {loadingPrompt ? (
            <div className={styles.loadingPrompt}>Loading prompt…</div>
          ) : (
            <textarea
              className={styles.promptTextarea}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={14}
              spellCheck={false}
            />
          )}

          {saveMsg && (
            <div className={`${styles.saveMsg} ${saveMsg.startsWith('✅') ? styles.saveMsgOk : styles.saveMsgErr}`}>
              {saveMsg}
            </div>
          )}

          <div className={styles.actions}>
            <div className={styles.actionInfo}>
              <strong>Save Globally</strong> — updates prompt for all companies. 
              <br/>
              <strong>Run Now</strong> — runs AI for this company only, using the prompt above.
            </div>
            <div className={styles.actionBtns}>
              <button
                className={styles.saveGlobalBtn}
                onClick={saveGlobally}
                disabled={saving || loadingPrompt || !prompt}
              >
                {saving ? '⏳ Saving…' : '💾 Save Globally'}
              </button>
              <button
                className={styles.generateBtn}
                onClick={() => onGenerate(prompt)}
                disabled={loading || loadingPrompt || !prompt}
              >
                {loading ? '⏳ Generating…' : `▶ Run AI for this company`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
