'use client';
import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn } from 'next-auth/react';
import Link from 'next/link';
import styles from '../authForm.module.css';

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get('callbackUrl') || '/';
  const justVerified = params.get('verified') === 'true';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  function validate() {
    const errs: typeof fieldErrors = {};
    if (!email) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) errs.email = 'Invalid email address';
    if (!password) errs.password = 'Password is required';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!validate()) return;

    setLoading(true);
    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError('Invalid email or password. Please try again.');
      } else {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setGoogleLoading(true);
    setError('');
    try {
      await signIn('google', { callbackUrl });
    } catch {
      setError('Google sign-in failed. Please try again.');
      setGoogleLoading(false);
    }
  }

  return (
    <div className={styles.card} id="login-card">
      <h1 className={styles.title}>Welcome back</h1>
      <p className={styles.subtitle}>Sign in to your UA Platform account</p>

      {justVerified && (
        <div className={styles.successBanner} id="login-verified-banner">
          ✅ Email verified! You can now sign in.
        </div>
      )}

      {error && <div className={styles.globalError} id="login-error">{error}</div>}

      <form className={styles.form} onSubmit={handleSubmit} noValidate id="login-form">
        <div className={styles.fieldGroup}>
          <label className={styles.label} htmlFor="login-email">Email Address</label>
          <input
            id="login-email"
            type="email"
            className={`${styles.input} ${fieldErrors.email ? styles.error : ''}`}
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            disabled={loading}
          />
          {fieldErrors.email && <p className={styles.fieldError}>{fieldErrors.email}</p>}
        </div>

        <div className={styles.fieldGroup}>
          <label className={styles.label} htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            className={`${styles.input} ${fieldErrors.password ? styles.error : ''}`}
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            disabled={loading}
          />
          {fieldErrors.password && <p className={styles.fieldError}>{fieldErrors.password}</p>}
        </div>

        <div className={styles.forgotRow}>
          <Link href="/forgot-password" id="login-forgot" className={styles.forgotLink}>Forgot password?</Link>
        </div>

        <button
          id="login-submit"
          type="submit"
          className={styles.submitBtn}
          disabled={loading}
        >
          {loading ? 'Signing in…' : 'Sign In'}
        </button>

        <div className={styles.divider}>or</div>

        {/* Google OAuth — Phase 3: ENABLED */}
        <button
          type="button"
          className={styles.googleBtn}
          onClick={handleGoogleSignIn}
          disabled={googleLoading}
          id="login-google"
        >
          {googleLoading ? (
            <span className={styles.googleSpinner} />
          ) : (
            <GoogleIcon />
          )}
          {googleLoading ? 'Connecting…' : 'Continue with Google'}
        </button>
      </form>

      <div className={styles.footer}>
        Don&apos;t have an account?{' '}
        <Link href="/register" id="login-register-link">Create one</Link>
      </div>

      {/* Demo credentials hint */}
      <div className={styles.demoBox}>
        <strong className={styles.demoLabel}>Demo accounts:</strong><br />
        Free: free@test.com · Premium: premium@test.com<br />
        Password: <strong>Password123!</strong>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" />
      <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" />
      <path fill="#FBBC05" d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" />
      <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" />
    </svg>
  );
}
