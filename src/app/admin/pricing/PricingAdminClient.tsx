'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import type { PricingTier } from '@/lib/pricingLoader';

export default function PricingAdminClient({ initialPlans }: { initialPlans: PricingTier[] }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  const [plans, setPlans] = useState<PricingTier[]>(initialPlans || []);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{type: 'success'|'error', text: string} | null>(null);

  useEffect(() => {
    if (status === 'unauthenticated' || (session && session.user.role !== 'admin')) {
      router.replace('/login');
    }
  }, [session, status, router]);



  const handleFieldChange = (index: number, field: string, value: any) => {
    const updated = [...plans];
    (updated[index] as any)[field] = value;
    setPlans(updated);
  };

  const handleFeaturesChange = (index: number, value: string) => {
    const updated = [...plans];
    updated[index].features = value.split('\n').map(v => v.trim()).filter(Boolean);
    setPlans(updated);
  };

  const saveConfig = async () => {
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch('/api/admin/pricing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(plans)
      });
      if (res.ok) {
        setMsg({ type: 'success', text: 'Pricing configuration saved globally!' });
        router.refresh();
      } else {
        throw new Error('Failed to save');
      }
    } catch (err) {
      setMsg({ type: 'error', text: 'Error saving config.' });
    } finally {
      setSaving(false);
      setTimeout(() => setMsg(null), 3000);
    }
  };

  if (status === 'loading') return <div>Loading...</div>;

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', paddingBottom: '100px' }}>
      <header style={{ marginBottom: '40px' }}>
         <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--color-ink)', marginBottom: '8px' }}>Pricing & Subscription Plans</h1>
         <p style={{ color: 'var(--color-slate)', fontSize: '0.95rem' }}>Configure global features and pricing tiers. Content updates here instantly deploy to front-facing marketing pages and sync directly with the Cashfree payment deduction gateway.</p>
      </header>

      <div style={{ display: 'flex', gap: '24px', flexDirection: 'column' }}>
        {plans.map((plan, index) => (
          <div key={plan.id} style={{ 
             background: 'var(--color-bg-primary)', 
             border: `1px solid var(--color-border)`, 
             borderRadius: 'var(--radius-md)', 
             padding: '32px',
          }}>
             <h3 style={{ margin: '0 0 24px 0', fontSize: '1.4rem', color: 'var(--color-ink)' }}>Tier: {plan.id.toUpperCase()}</h3>
             
             <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
               <div>
                 <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', fontWeight: 600 }}>Plan Name (Display)</label>
                 <input type="text" value={plan.name} onChange={(e) => handleFieldChange(index, 'name', e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid var(--color-border)' }} />
               </div>
               <div>
                 <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', fontWeight: 600 }}>Short Description</label>
                 <input type="text" value={plan.description} onChange={(e) => handleFieldChange(index, 'description', e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid var(--color-border)' }} />
               </div>
             </div>

             <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
               <div>
                 <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', fontWeight: 600 }}>Monthly Price (₹)</label>
                 <input type="number" value={plan.monthlyPrice} onChange={(e) => handleFieldChange(index, 'monthlyPrice', Number(e.target.value))} style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid var(--color-border)' }} />
               </div>
               <div>
                 <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', fontWeight: 600 }}>Annual Price (₹)</label>
                 <input type="number" value={plan.annualPrice} onChange={(e) => handleFieldChange(index, 'annualPrice', Number(e.target.value))} style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid var(--color-border)' }} />
               </div>
             </div>

             <div>
               <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', fontWeight: 600 }}>Features (One per line)</label>
               <textarea 
                  rows={6}
                  value={plan.features.join('\n')}
                  onChange={(e) => handleFeaturesChange(index, e.target.value)}
                  style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid var(--color-border)', fontFamily: 'inherit' }}
               />
             </div>
          </div>
        ))}
      </div>

      <div style={{ position: 'fixed', bottom: 0, left: 240, right: 0, padding: '16px 32px', background: 'var(--color-bg-primary)', borderTop: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 50 }}>
          <div style={{ color: msg?.type === 'error' ? 'var(--color-danger)' : 'var(--color-success)', fontWeight: 600 }}>
             {msg?.text}
          </div>
          <button 
             onClick={saveConfig} 
             disabled={saving}
             style={{ background: 'var(--color-success)', color: '#fff', border: 'none', padding: '12px 24px', borderRadius: 'var(--radius-sm)', fontWeight: 600, cursor: 'pointer' }}
          >
             {saving ? 'Saving...' : '💾 Save Global Pricing'}
          </button>
      </div>

    </div>
  );
}
