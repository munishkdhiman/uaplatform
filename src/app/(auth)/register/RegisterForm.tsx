'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import Link from 'next/link';
import styles from '../authForm.module.css';

export function RegisterForm() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  function update(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
    setFieldErrors((e) => ({ ...e, [field]: '' }));
  }

  function validate() {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = 'Full name is required';
    if (!form.email) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Invalid email address';
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 8) errs.password = 'Password must be at least 8 characters';
    else if (!/[A-Z]/.test(form.password)) errs.password = 'Must include an uppercase letter';
    else if (!/[0-9]/.test(form.password)) errs.password = 'Must include a number';
    if (form.password !== form.confirm) errs.confirm = 'Passwords do not match';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name, email: form.email, password: form.password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Registration failed.');
      } else {
        // If email was sent (production), don't pass devOtp in URL
        const params = new URLSearchParams({ email: form.email });
        if (data.devOtp) params.set('devOtp', data.devOtp);
        if (data.emailSent) params.set('emailSent', 'true');
        router.push(`/verify-otp?${params.toString()}`);
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignUp() {
    setGoogleLoading(true);
    setError('');
    try {
      await signIn('google', { callbackUrl: '/' });
    } catch {
      setError('Google sign-up failed. Please try again.');
      setGoogleLoading(false);
    }
  }

  const fields = [
    { id: 'reg-name', label: 'Full Name', key: 'name', type: 'text', placeholder: 'Raj Sharma', autoComplete: 'name' },
    { id: 'reg-email', label: 'Email Address', key: 'email', type: 'email', placeholder: 'you@example.com', autoComplete: 'email' },
    { id: 'reg-password', label: 'Password', key: 'password', type: 'password', placeholder: '8+ chars, uppercase, number', autoComplete: 'new-password' },
    { id: 'reg-confirm', label: 'Confirm Password', key: 'confirm', type: 'password', placeholder: 'Repeat password', autoComplete: 'new-password' },
  ] as const;

  return (
    <div className={styles.card} id="register-card">
      <h1 className={styles.title}>Create account</h1>
      <p className={styles.subtitle}>Start with a free UA Platform account</p>

      {error && <div className={styles.globalError} id="register-error">{error}</div>}

      <form className={styles.form} onSubmit={handleSubmit} noValidate id="register-form">
        {fields.map((f) => (
          <div key={f.key} className={styles.fieldGroup}>
            <label className={styles.label} htmlFor={f.id}>{f.label}</label>
            <input
              id={f.id}
              type={f.type}
              className={`${styles.input} ${fieldErrors[f.key] ? styles.error : ''}`}
              placeholder={f.placeholder}
              value={form[f.key]}
              onChange={(e) => update(f.key, e.target.value)}
              autoComplete={f.autoComplete}
              disabled={loading}
            />
            {fieldErrors[f.key] && <p className={styles.fieldError}>{fieldErrors[f.key]}</p>}
          </div>
        ))}

        <button id="register-submit" type="submit" className={styles.submitBtn} disabled={loading}>
          {loading ? 'Creating account…' : 'Create Account'}
        </button>

        <div className={styles.divider}>or</div>

        {/* Google OAuth — Phase 3: ENABLED */}
        <button
          type="button"
          className={styles.googleBtn}
          onClick={handleGoogleSignUp}
          disabled={googleLoading}
          id="register-google"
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
        Already have an account?{' '}
        <Link href="/login" id="register-login-link">Sign in</Link>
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
