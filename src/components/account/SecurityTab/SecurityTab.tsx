'use client';
import { useState } from 'react';
import { signOut } from 'next-auth/react';
import styles from './SecurityTab.module.css';
import type { SessionUser } from '@/lib/auth-types';

interface SecurityTabProps {
  user: SessionUser;
}

type TwoFAStep = 'idle' | 'enter-phone' | 'verify-sms' | 'success' | 'disabling';

export function SecurityTab({ user }: SecurityTabProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  // 2FA flow
  const [twoFAStep, setTwoFAStep] = useState<TwoFAStep>('idle');
  const [phone, setPhone] = useState(user.provider === 'credentials' ? '' : '');
  const [smsCode, setSmsCode] = useState('');
  const [smsError, setSmsError] = useState('');
  const [smsLoading, setSmsLoading] = useState(false);
  const [devSmsOtp, setDevSmsOtp] = useState(''); // shown if Fast2SMS not configured

  async function handleSignOutAll() {
    setSigningOut(true);
    await signOut({ callbackUrl: '/login' });
  }

  async function handleSendSMS() {
    setSmsLoading(true);
    setSmsError('');
    try {
      const res = await fetch('/api/auth/sms-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'send', phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSmsError(data.error ?? 'Failed to send SMS.');
      } else {
        setTwoFAStep('verify-sms');
        if (data.devOtp) setDevSmsOtp(data.devOtp);
      }
    } catch {
      setSmsError('SMS service unavailable. Try again.');
    } finally {
      setSmsLoading(false);
    }
  }

  async function handleVerifySMS() {
    setSmsLoading(true);
    setSmsError('');
    try {
      const res = await fetch('/api/auth/sms-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'verify', phone, code: smsCode, enable2FA: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSmsError(data.error ?? 'Invalid code.');
      } else {
        setTwoFAStep('success');
        setDevSmsOtp('');
      }
    } catch {
      setSmsError('Verification failed. Try again.');
    } finally {
      setSmsLoading(false);
    }
  }

  const is2FAEnabled = user.twoFactorEnabled;
  const isGoogleUser = user.provider === 'google';

  return (
    <div className={styles.wrapper} id="security-tab">
      <h2 className={styles.heading}>Security &amp; Subscription</h2>

      {/* Current plan */}
      <section className={styles.section} id="security-plan">
        <h3 className={styles.sectionTitle}>Current Plan</h3>
        <div className={styles.planCard}>
          <div className={styles.planInfo}>
            <span className={`${styles.planBadge} ${user.tier === 'premium' ? styles.premium : styles.free}`}>
              {user.tier === 'premium' ? '⭐ Premium' : '🆓 Free'}
            </span>
            <p className={styles.planDesc}>
              {user.tier === 'premium'
                ? 'Full access to all data, 5-year financials, cap table, and director network.'
                : 'Basic access. Upgrade for full financials, cap table, ratios, and director network.'}
            </p>
          </div>
          {user.tier !== 'premium' && (
            <button
              className={styles.upgradeBtn}
              id="security-upgrade"
              onClick={() => alert('Subscription payment coming in Phase 6! 🚀')}
            >
              Upgrade to Premium — ₹999/mo
            </button>
          )}
        </div>

        <div className={styles.providerRow}>
          <span className={styles.providerLabel}>Sign-in method:</span>
          <span className={styles.providerBadge}>
            {isGoogleUser ? '🔵 Google Account' : '🔑 Email & Password'}
          </span>
        </div>
      </section>

      {/* Two-Factor Authentication */}
      <section className={styles.section} id="security-2fa">
        <h3 className={styles.sectionTitle}>Two-Factor Authentication (2FA)</h3>
        <p className={styles.sectionDesc}>
          Add an extra layer of security with SMS verification on login.
        </p>

        {isGoogleUser ? (
          <div className={styles.infoBox}>
            🔵 Google accounts use Google's own 2FA. SMS 2FA is not required.
          </div>
        ) : is2FAEnabled || twoFAStep === 'success' ? (
          <div className={styles.twoFAEnabled}>
            <span className={styles.enabledBadge}>✅ 2FA Active</span>
            <p className={styles.twoFADesc}>SMS codes will be required at login.</p>
            <button
              className={styles.disableBtn}
              id="security-2fa-disable"
              onClick={() => setTwoFAStep('disabling')}
            >
              Disable 2FA
            </button>
          </div>
        ) : twoFAStep === 'idle' ? (
          <button
            className={styles.enable2FABtn}
            id="security-2fa-enable"
            onClick={() => setTwoFAStep('enter-phone')}
          >
            🔐 Enable SMS 2FA via Fast2SMS
          </button>
        ) : twoFAStep === 'enter-phone' ? (
          <div className={styles.twoFAFlow}>
            <label className={styles.flowLabel} htmlFor="security-phone-input">
              Mobile Number (India)
            </label>
            <div className={styles.phoneRow}>
              <span className={styles.countryCode}>+91</span>
              <input
                id="security-phone-input"
                type="tel"
                className={styles.phoneInput}
                placeholder="98765 43210"
                value={phone}
                onChange={(e) => { setPhone(e.target.value); setSmsError(''); }}
                maxLength={10}
              />
            </div>
            {smsError && <p className={styles.smsError}>{smsError}</p>}
            <div className={styles.flowActions}>
              <button
                className={styles.sendOtpBtn}
                id="security-send-sms"
                onClick={handleSendSMS}
                disabled={smsLoading || phone.length < 10}
              >
                {smsLoading ? 'Sending…' : 'Send Verification SMS'}
              </button>
              <button className={styles.cancelFlowBtn} onClick={() => { setTwoFAStep('idle'); setSmsError(''); }}>
                Cancel
              </button>
            </div>
          </div>
        ) : twoFAStep === 'verify-sms' ? (
          <div className={styles.twoFAFlow}>
            <p className={styles.flowLabel}>Enter the 6-digit code sent to +91 {phone}</p>

            {devSmsOtp && (
              <div className={styles.devSmsBanner}>
                📱 DEV MODE — Fast2SMS not configured. OTP: <strong>{devSmsOtp}</strong>
              </div>
            )}

            <input
              id="security-sms-code"
              type="text"
              inputMode="numeric"
              maxLength={6}
              className={styles.phoneInput}
              placeholder="123456"
              value={smsCode}
              onChange={(e) => { setSmsCode(e.target.value.replace(/\D/g, '')); setSmsError(''); }}
            />
            {smsError && <p className={styles.smsError}>{smsError}</p>}
            <div className={styles.flowActions}>
              <button
                className={styles.sendOtpBtn}
                id="security-verify-sms"
                onClick={handleVerifySMS}
                disabled={smsLoading || smsCode.length < 6}
              >
                {smsLoading ? 'Verifying…' : 'Verify & Enable 2FA'}
              </button>
              <button className={styles.cancelFlowBtn} onClick={() => { setTwoFAStep('enter-phone'); setSmsCode(''); setSmsError(''); }}>
                Change Number
              </button>
            </div>
          </div>
        ) : null}
      </section>

      {/* Session security */}
      <section className={styles.section} id="security-sessions">
        <h3 className={styles.sectionTitle}>Active Sessions</h3>
        <p className={styles.sectionDesc}>You are currently logged in on this device.</p>
        <button
          className={styles.signOutBtn}
          id="security-signout-all"
          onClick={handleSignOutAll}
          disabled={signingOut}
        >
          {signingOut ? 'Signing out…' : '🚪 Sign Out of All Devices'}
        </button>
      </section>

      {/* Danger zone */}
      <section className={`${styles.section} ${styles.danger}`} id="security-danger">
        <h3 className={`${styles.sectionTitle} ${styles.dangerTitle}`}>⚠ Danger Zone</h3>
        {confirmDelete ? (
          <div className={styles.confirmBox}>
            <p className={styles.confirmMsg}>
              Are you sure? This will permanently delete your account and all data. This action cannot be undone.
            </p>
            <div className={styles.confirmActions}>
              <button
                className={styles.deleteConfirmBtn}
                id="security-delete-confirm"
                onClick={() => alert('Account deletion would be processed here.')}
              >
                Yes, Delete My Account
              </button>
              <button
                className={styles.cancelBtn}
                id="security-delete-cancel"
                onClick={() => setConfirmDelete(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            className={styles.deleteBtn}
            id="security-delete"
            onClick={() => setConfirmDelete(true)}
          >
            Delete Account
          </button>
        )}
      </section>
    </div>
  );
}
