'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import styles from './OTPVerify.module.css';
import cardStyles from '../authForm.module.css';

const OTP_LENGTH = 6;
const RESEND_COOLDOWN = 60;

export function OTPVerify() {
  const params = useSearchParams();
  const router = useRouter();
  const email = params.get('email') ?? '';
  const devOtp = params.get('devOtp') ?? '';       // Only present in dev mode (SMTP not configured)
  const emailSent = params.get('emailSent') === 'true'; // SMTP succeeded

  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [countdown, setCountdown] = useState(RESEND_COOLDOWN);
  const [canResend, setCanResend] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [verified, setVerified] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Countdown timer
  useEffect(() => {
    if (countdown <= 0) { setCanResend(true); return; }
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  // Auto-focus first input
  useEffect(() => { inputRefs.current[0]?.focus(); }, []);

  function handleDigitInput(idx: number, value: string) {
    const char = value.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[idx] = char;
    setDigits(next);
    setError('');
    if (char && idx < OTP_LENGTH - 1) inputRefs.current[idx + 1]?.focus();
  }

  function handleKeyDown(idx: number, e: React.KeyboardEvent) {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
  }

  function handlePaste(e: React.ClipboardEvent) {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    const next = [...digits];
    for (let i = 0; i < pasted.length; i++) next[i] = pasted[i];
    setDigits(next);
    inputRefs.current[Math.min(pasted.length, OTP_LENGTH - 1)]?.focus();
  }

  const handleVerify = useCallback(async () => {
    const code = digits.join('');
    if (code.length < OTP_LENGTH) { setError('Please enter all 6 digits.'); return; }
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Invalid or expired code.');
        setDigits(Array(OTP_LENGTH).fill(''));
        inputRefs.current[0]?.focus();
      } else {
        setVerified(true);
        // Auto sign-in after verify (use email signIn — no password needed post-verify)
        setTimeout(() => router.push('/login?verified=true'), 1200);
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [digits, email, router]);

  // Auto-submit when all digits filled
  useEffect(() => {
    if (digits.every(Boolean) && !loading && !verified) handleVerify();
  }, [digits, loading, verified, handleVerify]);

  async function handleResend() {
    setCanResend(false);
    setCountdown(RESEND_COOLDOWN);
    setError('');
    setDigits(Array(OTP_LENGTH).fill(''));
    inputRefs.current[0]?.focus();
    const res = await fetch('/api/auth/resend-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    // If new devOtp returned, prefill digits for dev convenience
    if (data.devOtp) {
      const digits = data.devOtp.split('');
      setDigits(digits);
    }
  }

  return (
    <div className={cardStyles.card} id="otp-card" style={{ maxWidth: '380px' }}>
      {verified ? (
        <div className={styles.successState} id="otp-success">
          <div className={styles.successIcon}>✓</div>
          <h2 className={styles.successTitle}>Email Verified!</h2>
          <p className={styles.successSub}>Redirecting you to sign in…</p>
        </div>
      ) : (
        <>
          <div className={styles.mailIcon}>📧</div>
          <h1 className={cardStyles.title} style={{ marginTop: '12px' }}>Check your email</h1>
          <p className={cardStyles.subtitle}>
            We sent a 6-digit code to <strong style={{ color: 'var(--color-text-primary)' }}>{email || 'your email'}</strong>
          </p>

          {/* Dev mode OTP display — only shows if SMTP is not configured */}
          {devOtp && (
            <div className={styles.devOtpBanner} id="dev-otp-banner">
              <span className={styles.devOtpLabel}>DEV MODE — Your OTP:</span>
              <span className={styles.devOtpCode}>{devOtp}</span>
            </div>
          )}

          {/* Email sent confirmation */}
          {emailSent && !devOtp && (
            <div style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--color-success)', marginBottom: '8px' }}>
              ✅ Code sent to <strong>{email}</strong>
            </div>
          )}

          {error && <div className={cardStyles.globalError} id="otp-error">{error}</div>}

          {/* 6-digit input */}
          <div className={styles.otpRow} id="otp-input-row" onPaste={handlePaste}>
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => { inputRefs.current[i] = el; }}
                id={`otp-digit-${i}`}
                type="text"
                inputMode="numeric"
                maxLength={2}
                className={`${styles.digitBox} ${error ? styles.digitError : ''} ${verified ? styles.digitSuccess : ''}`}
                value={d}
                onChange={(e) => handleDigitInput(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                disabled={loading || verified}
                aria-label={`OTP digit ${i + 1}`}
              />
            ))}
          </div>

          <button
            id="otp-verify-btn"
            className={cardStyles.submitBtn}
            onClick={handleVerify}
            disabled={loading || digits.some((d) => !d)}
            style={{ marginTop: '16px' }}
          >
            {loading ? 'Verifying…' : 'Verify Email'}
          </button>

          <div className={styles.resendRow}>
            {canResend ? (
              <button className={styles.resendBtn} onClick={handleResend} id="otp-resend">
                Resend code
              </button>
            ) : (
              <span className={styles.resendCountdown}>
                Resend in <strong>{countdown}s</strong>
              </span>
            )}
          </div>

          <div className={styles.noEmailNote}>
            Didn&apos;t receive it? Check your spam folder, or{' '}
            <a href="/register">try registering again</a>.
          </div>
        </>
      )}
    </div>
  );
}
