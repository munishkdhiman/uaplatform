'use client';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import type { ProbeFinancialYear } from '@/lib/probeTypes';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface Props {
  financials: ProbeFinancialYear[];
}

export function RevenueProfitChart({ financials }: Props) {
  // Sort from oldest to newest for the chart timeline
  const sorted = [...financials].sort((a, b) => new Date(a.year).getTime() - new Date(b.year).getTime());
  
  const labels = sorted.map((f) => f.year.substring(0, 4));
  const revenue = sorted.map((f) => (f.pnl?.lineItems?.net_revenue ?? 0) / 10000000);
  const profit = sorted.map((f) => (f.pnl?.lineItems?.profit_after_tax ?? 0) / 10000000);

  const data = {
    labels,
    datasets: [
      {
        label: 'Revenue (₹ Cr)',
        data: revenue,
        borderColor: '#5b47c0',
        backgroundColor: 'rgba(91, 71, 192, 0.1)',
        pointBackgroundColor: '#fff',
        pointBorderColor: '#5b47c0',
        pointHoverBackgroundColor: '#5b47c0',
        pointHoverBorderColor: '#fff',
        borderWidth: 3,
        pointRadius: 4,
        tension: 0.3,
        fill: true,
      },
      {
        label: 'Profit After Tax (₹ Cr)',
        data: profit,
        borderColor: '#00bcd4',
        backgroundColor: 'rgba(0, 188, 212, 0.15)',
        pointBackgroundColor: '#fff',
        pointBorderColor: '#00bcd4',
        pointHoverBackgroundColor: '#00bcd4',
        pointHoverBorderColor: '#fff',
        borderWidth: 3,
        pointRadius: 4,
        tension: 0.3,
        fill: true,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          usePointStyle: true,
          padding: 20,
          font: { family: "'Plus Jakarta Sans', sans-serif", weight: 600 },
        },
      },
      tooltip: {
        mode: 'index' as const,
        intersect: false,
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        titleFont: { family: "'Plus Jakarta Sans', sans-serif", size: 13 },
        bodyFont: { family: "'IBM Plex Mono', monospace", size: 12 },
        padding: 12,
        cornerRadius: 8,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { family: "'Plus Jakarta Sans', sans-serif" } },
      },
      y: {
        beginAtZero: true,
        border: { display: false },
        grid: { color: '#f1f5f9', drawBorder: false },
        ticks: { font: { family: "'IBM Plex Mono', monospace" } },
        title: {
          display: true,
          text: 'Amount (₹ Crores)',
          font: { family: "'Plus Jakarta Sans', sans-serif", size: 12 },
        },
      },
    },
  };

  return <Line data={data} options={options} />;
}
