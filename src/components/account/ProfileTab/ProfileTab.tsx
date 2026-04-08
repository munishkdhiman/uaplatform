'use client';
import { useState } from 'react';
import styles from './ProfileTab.module.css';
import type { SessionUser } from '@/lib/auth-types';

interface ProfileTabProps {
  user: SessionUser;
}

export function ProfileTab({ user }: ProfileTabProps) {
  const [name, setName] = useState(user.name ?? '');
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  function handleSave() {
    // Phase 2: client-side only save (would call API in Phase 3)
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <div className={styles.wrapper} id="profile-tab">
      <h2 className={styles.heading}>Profile Information</h2>

      <div className={styles.fieldGrid}>
        {/* Display Name */}
        <div className={styles.field}>
          <label className={styles.label} htmlFor="profile-name">Display Name</label>
          {editing ? (
            <div className={styles.editRow}>
              <input
                id="profile-name"
                type="text"
                className={styles.input}
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
              />
              <button className={styles.saveBtn} id="profile-save" onClick={handleSave}>Save</button>
              <button className={styles.cancelBtn} id="profile-cancel" onClick={() => { setEditing(false); setName(user.name ?? ''); }}>Cancel</button>
            </div>
          ) : (
            <div className={styles.valueRow}>
              <span className={styles.value}>{name}</span>
              <button className={styles.editBtn} id="profile-edit-name" onClick={() => setEditing(true)}>Edit</button>
            </div>
          )}
          {saved && <p className={styles.savedNote}>✓ Name updated</p>}
        </div>

        {/* Email */}
        <div className={styles.field}>
          <label className={styles.label}>Email Address</label>
          <div className={styles.valueRow}>
            <span className={styles.value}>{user.email}</span>
            <span className={styles.verifiedBadge}>
              {user.emailVerified ? '✓ Verified' : '⚠ Unverified'}
            </span>
          </div>
          <p className={styles.fieldNote}>
            To change your email, contact support. Email changes trigger a re-verification OTP.
          </p>
        </div>

        {/* Phone */}
        <div className={styles.field}>
          <label className={styles.label} htmlFor="profile-phone">Phone Number</label>
          <div className={styles.valueRow}>
            <input
              id="profile-phone"
              type="tel"
              className={styles.input}
              placeholder="+91 98765 43210"
              style={{ maxWidth: '240px' }}
            />
            <button className={styles.saveBtn} disabled id="profile-save-phone" title="Phone OTP integration coming in Phase 5">
              Save
            </button>
          </div>
          <p className={styles.fieldNote}>Phone verification via OTP — coming in Phase 5.</p>
        </div>

        {/* Account ID */}
        <div className={styles.field}>
          <label className={styles.label}>Account ID</label>
          <span className={`${styles.value} ${styles.mono}`}>{user.id}</span>
        </div>

        {/* Member since */}
        <div className={styles.field}>
          <label className={styles.label}>Account Created</label>
          <span className={styles.value}>{new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>
      </div>
    </div>
  );
}
