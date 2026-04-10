'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  name: string;
  email: string;
  tier: string;
  role: string;
  status: string;
  joined: string;
}

export default function UsersAdminPage() {
  const { data: session, status: sessionStatus } = useSession();
  const router = useRouter();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState('All Tiers');
  const [statusFilter, setStatusFilter] = useState('Status');

  const fetchUsers = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/users');
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (sessionStatus === 'loading') return;
    if (!session || session.user.role !== 'admin') {
      router.replace('/login');
      return;
    }
    fetchUsers();
  }, [session, sessionStatus, router, fetchUsers]);

  const updateUser = async (id: string, updates: Partial<User>) => {
    setSavingId(id);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...updates })
      });
      if (res.ok) {
        await fetchUsers(); // Refresh
      }
    } catch (e) {
      console.error('Failed to update', e);
    } finally {
      setSavingId(null);
    }
  };

  const filteredUsers = users.filter(u => {
    if (search && !u.email.toLowerCase().includes(search.toLowerCase()) && !u.name?.toLowerCase().includes(search.toLowerCase())) return false;
    if (tierFilter !== 'All Tiers' && tierFilter.toLowerCase() !== u.tier.toLowerCase()) return false;
    if (statusFilter !== 'Status' && statusFilter !== u.status) return false;
    return true;
  });

  if (sessionStatus === 'loading' || loading) {
    return <div style={{ padding: '40px', color: 'var(--color-slate)' }}>Loading user pool...</div>;
  }

  if (!session || session.user.role !== 'admin') return null;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <header style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
           <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--color-ink)', marginBottom: '8px' }}>User Management</h1>
           <p style={{ color: 'var(--color-slate)', fontSize: '0.95rem' }}>View, ban, and modify tiers for all registered platform users.</p>
        </div>
        <button style={{ background: 'var(--color-primary)', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: 'var(--radius-sm)', fontWeight: 600, cursor: 'pointer' }}>
           + Invite User
        </button>
      </header>

      {/* Filters Base */}
      <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
         <input 
            type="text" 
            placeholder="Search by email..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ padding: '10px 16px', width: '300px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', background: 'var(--color-bg-primary)', color: 'var(--color-ink)' }} 
         />
         <select 
            value={tierFilter} 
            onChange={(e) => setTierFilter(e.target.value)}
            style={{ padding: '10px 16px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', background: 'var(--color-bg-primary)', color: 'var(--color-ink)' }}>
            <option>All Tiers</option>
            <option>Premium</option>
            <option>Free</option>
         </select>
         <select 
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ padding: '10px 16px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', background: 'var(--color-bg-primary)', color: 'var(--color-ink)' }}>
            <option>Status</option>
            <option>Active</option>
            <option>Suspended</option>
         </select>
      </div>

      <div style={{ background: 'var(--color-bg-primary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ background: 'var(--color-bg-secondary)' }}>
              <th style={{ padding: '12px 24px', color: 'var(--color-slate)', fontWeight: 600 }}>Name</th>
              <th style={{ padding: '12px 24px', color: 'var(--color-slate)', fontWeight: 600 }}>Email</th>
              <th style={{ padding: '12px 24px', color: 'var(--color-slate)', fontWeight: 600 }}>Role</th>
              <th style={{ padding: '12px 24px', color: 'var(--color-slate)', fontWeight: 600 }}>Tier (Click to change)</th>
              <th style={{ padding: '12px 24px', color: 'var(--color-slate)', fontWeight: 600 }}>Status</th>
              <th style={{ padding: '12px 24px', color: 'var(--color-slate)', fontWeight: 600 }}>Joined</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((user) => (
              <tr key={user.id} style={{ borderBottom: '1px solid var(--color-border-subtle)' }}>
                <td style={{ padding: '16px 24px', fontWeight: 500, color: 'var(--color-ink)' }}>{user.name}</td>
                <td style={{ padding: '16px 24px', color: 'var(--color-graphite)' }}>{user.email}</td>
                <td style={{ padding: '16px 24px', color: 'var(--color-slate)' }}>
                  <select 
                    value={user.role} 
                    onChange={(e) => updateUser(user.id, { role: e.target.value })}
                    disabled={savingId === user.id}
                    style={{ background: 'transparent', border: '1px solid var(--color-border)', color: 'var(--color-slate)', padding: '2px 8px', borderRadius: '4px' }}
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td style={{ padding: '16px 24px' }}>
                  <button 
                    onClick={() => updateUser(user.id, { tier: user.tier === 'premium' ? 'free' : 'premium' })}
                    disabled={savingId === user.id}
                    style={{ 
                     background: user.tier === 'premium' ? 'var(--color-accent-dim)' : 'var(--color-bg-secondary)', 
                     color: user.tier === 'premium' ? 'var(--color-accent)' : 'var(--color-slate)',
                     border: `1px solid \${user.tier === 'premium' ? 'var(--color-accent)' : 'var(--color-border)'}`,
                     padding: '4px 10px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', cursor: 'pointer' 
                  }}>
                    {savingId === user.id ? '...' : user.tier}
                  </button>
                </td>
                <td style={{ padding: '16px 24px' }}>
                  <button 
                    onClick={() => updateUser(user.id, { status: user.status === 'Active' ? 'Suspended' : 'Active' })}
                    disabled={savingId === user.id}
                    style={{ 
                     color: user.status === 'Active' ? 'var(--color-success)' : 'var(--color-danger)',
                     fontWeight: 600, background: 'transparent', border: 'none', cursor: 'pointer'
                  }}>
                    {user.status === 'Active' ? '● Active' : '● Suspended'}
                  </button>
                </td>
                <td style={{ padding: '16px 24px', color: 'var(--color-slate)' }}>{user.joined}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredUsers.length === 0 && (
           <div style={{ padding: '24px', textAlign: 'center', color: 'var(--color-slate)' }}>No users found matching filters.</div>
        )}
      </div>
    </div>
  );
}
