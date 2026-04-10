'use client';

import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Chart } from 'react-chartjs-2';
import type { ProbeFinancialYear } from '@/lib/probeTypes';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
);

export function OcfPatChart({ financials }: { financials: ProbeFinancialYear[] }) {
  const sorted = [...financials].sort((a, b) => new Date(a.year).getTime() - new Date(b.year).getTime());
  
  const labels = sorted.map((f) => f.year.substring(0, 4));
  const ocf = sorted.map((f) => (f.cash_flow?.cash_flows_from_used_in_operating_activities || 0) / 10000000);
  const pat = sorted.map((f) => (f.pnl?.lineItems?.profit_after_tax || 0) / 10000000);
  const ratio = pat.map((p, i) => (p !== 0 ? Number((ocf[i] / Math.abs(p)).toFixed(2)) : 0));

  const data = {
    labels,
    datasets: [
      {
        type: 'line' as const,
        label: 'OCF / PAT Ratio (x)',
        data: ratio,
        borderColor: '#5b47c0',
        backgroundColor: '#5b47c0',
        borderWidth: 2,
        yAxisID: 'y1',
        tension: 0.3,
      },
      {
        type: 'bar' as const,
        label: 'OCF (₹ Cr)',
        data: ocf,
        backgroundColor: 'rgba(0, 188, 212, 0.8)',
        yAxisID: 'y',
        borderRadius: 4,
      },
      {
        type: 'bar' as const,
        label: 'PAT (₹ Cr)',
        data: pat,
        backgroundColor: pat.map(p => p < 0 ? 'rgba(239, 68, 68, 0.8)' : 'rgba(34, 197, 94, 0.8)'),
        yAxisID: 'y',
        borderRadius: 4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' as const },
      tooltip: { mode: 'index' as const, intersect: false },
    },
    scales: {
      x: { grid: { display: false } },
      y: { 
        type: 'linear' as const, 
        display: true, 
        position: 'left' as const,
        title: { display: true, text: '₹ Crores' }
      },
      y1: {
        type: 'linear' as const,
        display: true,
        position: 'right' as const,
        title: { display: true, text: 'Ratio (x)' },
        grid: { drawOnChartArea: false },
      },
    },
  };

  return <Chart type="bar" data={data} options={options} />;
}
