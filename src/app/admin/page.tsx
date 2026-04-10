'use client';

import React, { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated' || (session && session.user.role !== 'admin')) {
      router.replace('/login');
      return;
    }

    if (session) {
      fetch('/api/admin/analytics')
        .then(res => res.json())
        .then(json => {
           setData(json);
           setLoading(false);
        })
        .catch(console.error);
    }
  }, [session, status, router]);

  if (loading || !data) return <div style={{ padding: '32px' }}>Loading analytics...</div>;
  if (data.error) return <div style={{ padding: '32px', color: 'red' }}>Error loading data: {data.error}</div>;

  const kpiData = [
    { label: 'Total Views (7d)', value: (data.kpis?.totalViews || 0).toLocaleString(), trend: 'Live', positive: true },
    { label: 'Unique Users', value: (data.kpis?.uniqueUsers || 0).toLocaleString(), trend: 'Active', positive: true },
    { label: 'Most Visited Tab', value: data.kpis?.mostVisitedTab || 'None', trend: `${data.kpis?.topTabViews || 0} views`, positive: true },
  ];

  const trafficChartData = {
    labels: data.traffic?.labels || [],
    datasets: [{
      label: 'Platform Page Views',
      data: data.traffic?.values || [],
      borderColor: '#5b47c0',
      backgroundColor: 'rgba(91, 71, 192, 0.15)',
      fill: true,
      tension: 0.4
    }]
  };

  const topCompaniesData = {
    labels: (data.topCompanies || []).map((c: any) => c.label),
    datasets: [{
      label: 'Views (7d)',
      data: (data.topCompanies || []).map((c: any) => c.views),
      backgroundColor: 'rgba(0, 188, 212, 0.8)',
      borderRadius: 4,
    }]
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <header style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between' }}>
        <div>
           <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--color-ink)', marginBottom: '8px' }}>Analytics Dashboard</h1>
           <p style={{ color: 'var(--color-slate)', fontSize: '0.95rem' }}>Monitor platform traffic, tab engagement, and active viewing sessions.</p>
        </div>
        <div>
           <button onClick={() => window.location.reload()} style={{ background: 'var(--color-primary)', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer', fontWeight: 600 }}>Refresh Data</button>
        </div>
      </header>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        {kpiData.map((kpi, i) => (
          <div key={i} style={{ background: 'var(--color-bg-primary)', padding: '24px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
            <p style={{ margin: '0 0 8px 0', fontSize: '0.85rem', color: 'var(--color-slate)', fontWeight: 600, textTransform: 'uppercase' }}>{kpi.label}</p>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--color-ink)' }}>{kpi.value}</span>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: kpi.positive ? 'var(--color-success)' : 'var(--color-danger)' }}>{kpi.trend}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px', marginBottom: '32px' }}>
        <div style={{ background: 'var(--color-bg-primary)', padding: '24px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
          <h3 style={{ margin: '0 0 20px 0', fontSize: '1rem', color: 'var(--color-ink)' }}>Platform Traffic (7 Days)</h3>
          <div style={{ height: '280px' }}>
            <Line data={trafficChartData} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } }} />
          </div>
        </div>

        <div style={{ background: 'var(--color-bg-primary)', padding: '24px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
          <h3 style={{ margin: '0 0 20px 0', fontSize: '1rem', color: 'var(--color-ink)' }}>Top Viewed Companies</h3>
          <div style={{ height: '280px' }}>
            {(data.topCompanies || []).length > 0 ? (
               <Bar data={topCompaniesData} options={{ maintainAspectRatio: false, indexAxis: 'y', plugins: { legend: { display: false } }, scales: { x: { ticks: { stepSize: 1 } } } }} />
            ) : (
               <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-slate)' }}>No views logged yet.</div>
            )}
          </div>
        </div>
      </div>

      {/* User Activity Table */}
      <div style={{ background: 'var(--color-bg-primary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', overflow: 'hidden' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--color-border)' }}>
          <h3 style={{ margin: 0, fontSize: '1rem', color: 'var(--color-ink)' }}>Live Company Views (Audit Log)</h3>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ background: 'var(--color-bg-secondary)' }}>
              <th style={{ padding: '12px 24px', color: 'var(--color-slate)', fontWeight: 600 }}>User / Email</th>
              <th style={{ padding: '12px 24px', color: 'var(--color-slate)', fontWeight: 600 }}>Target Company</th>
              <th style={{ padding: '12px 24px', color: 'var(--color-slate)', fontWeight: 600 }}>Tab Engaged</th>
              <th style={{ padding: '12px 24px', color: 'var(--color-slate)', fontWeight: 600 }}>Time</th>
            </tr>
          </thead>
          <tbody>
            {(data.recentVisits || []).map((visit: any) => (
              <tr key={visit.id} style={{ borderBottom: '1px solid var(--color-border-subtle)' }}>
                <td style={{ padding: '16px 24px', fontWeight: 500, color: 'var(--color-ink)' }}>{visit.user}</td>
                <td style={{ padding: '16px 24px', color: 'var(--color-graphite)' }}>{visit.company}</td>
                <td style={{ padding: '16px 24px' }}>
                  <span style={{ background: 'var(--color-bg-secondary)', padding: '4px 10px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 500, color: 'var(--color-slate)' }}>
                    {visit.tab}
                  </span>
                </td>
                <td style={{ padding: '16px 24px', color: 'var(--color-slate)', fontSize: '0.85rem' }}>{visit.time}</td>
              </tr>
            ))}
            {(data.recentVisits?.length === 0) && (
               <tr><td colSpan={4} style={{ padding: '24px', textAlign: 'center', color: 'var(--color-slate)' }}>No recent views tracked. Browse a company to see them appear here!</td></tr>
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
}
