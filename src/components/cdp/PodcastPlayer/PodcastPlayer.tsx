'use client';
import { useState, useRef, useCallback } from 'react';
import styles from './PodcastPlayer.module.css';
import type { UserTier } from '@/lib/auth-types';

interface PodcastPlayerProps {
  cin: string;
  companyName: string;
  userTier: UserTier;
}

interface PodcastResult {
  script: string;
  title: string;
  duration: string;
  wordCount: number;
}

type PlayState = 'idle' | 'loading-script' | 'ready' | 'playing' | 'paused' | 'done';

export function PodcastPlayer({ cin, companyName, userTier }: PodcastPlayerProps) {
  const [genState, setGenState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [podcast, setPodcast] = useState<PodcastResult | null>(null);
  const [playState, setPlayState] = useState<PlayState>('idle');
  const [showScript, setShowScript] = useState(false);
  const [error, setError] = useState('');
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const isPremium = userTier === 'premium';

  async function generatePodcast() {
    setGenState('loading');
    setError('');
    try {
      const res = await fetch('/api/ai/podcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cin }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? 'Generation failed.'); setGenState('error'); return; }
      setPodcast(data);
      setGenState('done');
      setPlayState('ready');
    } catch {
      setError('Network error. Please try again.');
      setGenState('error');
    }
  }

  const playPodcast = useCallback(() => {
    if (!podcast?.script || typeof window === 'undefined') return;

    // Clean script of section markers for TTS
    const cleanScript = podcast.script
      .replace(/\[INTRO\]|\[BUSINESS OVERVIEW\]|\[FINANCIAL SNAPSHOT\]|\[RISK FLAGS\]|\[OUTLOOK & VERDICT\]/g, '')
      .replace(/\n+/g, ' ')
      .trim();

    const utterance = new SpeechSynthesisUtterance(cleanScript);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    utterance.volume = 1;

    // Prefer a natural English voice
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(
      (v) => v.lang.startsWith('en') && (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('UK'))
    );
    if (preferred) utterance.voice = preferred;

    utterance.onend = () => setPlayState('done');
    utterance.onerror = () => setPlayState('ready');

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setPlayState('playing');
  }, [podcast]);

  function pauseResume() {
    if (!window.speechSynthesis) return;
    if (playState === 'playing') {
      window.speechSynthesis.pause();
      setPlayState('paused');
    } else if (playState === 'paused') {
      window.speechSynthesis.resume();
      setPlayState('playing');
    }
  }

  function stopPodcast() {
    window.speechSynthesis?.cancel();
    setPlayState('ready');
  }

  if (!isPremium) {
    return (
      <div className={styles.card}>
        <div className={styles.header}>
          <span className={styles.podcastIcon}>🎙</span>
          <h3 className={styles.title}>AI Podcast</h3>
          <span className={styles.premiumBadge}>Premium</span>
        </div>
        <p className={styles.lockedText}>
          Generate a 3-minute CNBC-style audio brief about {companyName} — read aloud by AI.
        </p>
        <button className={styles.upgradeBtn} onClick={() => alert('Upgrade to Premium for AI Podcast!')}>
          Unlock AI Podcast 🎙
        </button>
      </div>
    );
  }

  return (
    <div className={styles.card} id="podcast-player">
      <div className={styles.header}>
        <span className={styles.podcastIcon}>🎙</span>
        <h3 className={styles.title}>AI Podcast Brief</h3>
        <span className={styles.modelBadge}>Gemini</span>
      </div>

      {genState === 'idle' && (
        <div className={styles.idleState}>
          <p className={styles.idleText}>
            Generate a CNBC-style 3-minute audio brief about {companyName}.
          </p>
          <button className={styles.generateBtn} onClick={generatePodcast} id="podcast-generate">
            🎙 Generate Podcast
          </button>
        </div>
      )}

      {genState === 'loading' && (
        <div className={styles.loading}>
          <div className={styles.waveWrap}>
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className={styles.wave} style={{ animationDelay: `${i * 0.1}s` }} />
            ))}
          </div>
          <p className={styles.loadingText}>Scripting your podcast…</p>
        </div>
      )}

      {genState === 'error' && (
        <div className={styles.errorState}>
          <p className={styles.errorText}>⚠ {error}</p>
          <button className={styles.retryBtn} onClick={generatePodcast}>Retry</button>
        </div>
      )}

      {genState === 'done' && podcast && (
        <div className={styles.playerWrap}>
          <div className={styles.podcastMeta}>
            <span className={styles.podcastTitle}>{podcast.title}</span>
            <span className={styles.podcastDuration}>{podcast.duration}</span>
          </div>

          {/* Waveform visual (decorative) */}
          <div className={styles.waveBar}>
            {Array.from({ length: 40 }).map((_, i) => (
              <div
                key={i}
                className={`${styles.bar} ${playState === 'playing' ? styles.barActive : ''}`}
                style={{
                  height: `${20 + Math.sin(i * 0.8) * 12 + Math.random() * 8}px`,
                  animationDelay: `${(i * 0.05) % 0.5}s`,
                }}
              />
            ))}
          </div>

          {/* Controls */}
          <div className={styles.controls}>
            {playState === 'ready' || playState === 'done' ? (
              <button className={styles.playBtn} onClick={playPodcast} id="podcast-play">
                ▶ Play Audio Brief
              </button>
            ) : (
              <>
                <button className={styles.pauseBtn} onClick={pauseResume} id="podcast-pause">
                  {playState === 'playing' ? '⏸ Pause' : '▶ Resume'}
                </button>
                <button className={styles.stopBtn} onClick={stopPodcast}>⏹ Stop</button>
              </>
            )}
            <button
              className={styles.scriptBtn}
              onClick={() => setShowScript((v) => !v)}
              id="podcast-script-toggle"
            >
              {showScript ? 'Hide Script' : '📄 Read Script'}
            </button>
          </div>

          {/* Transcript */}
          {showScript && (
            <div className={styles.scriptBox}>
              {podcast.script.split('\n').map((line, i) => {
                const isSection = /^\[.+\]$/.test(line.trim());
                return isSection ? (
                  <div key={i} className={styles.sectionLabel}>{line.trim().replace(/\[|\]/g, '')}</div>
                ) : line.trim() ? (
                  <p key={i} className={styles.scriptLine}>{line}</p>
                ) : null;
              })}
            </div>
          )}

          <div className={styles.footer}>
            <span className={styles.footerNote}>Text-to-Speech via Web Speech API · Gemini script</span>
            <button className={styles.regenBtn} onClick={generatePodcast}>↻ New Script</button>
          </div>
        </div>
      )}
    </div>
  );
}
