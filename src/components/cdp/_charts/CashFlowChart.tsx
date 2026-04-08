'use client';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import type { ProbeFinancialYear } from '@/lib/probeTypes';

// We register in each to make sure they're self-contained for Next.js Fast Refresh
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface Props {
  financials: ProbeFinancialYear[];
}

export function CashFlowChart({ financials }: Props) {
  // Sort from oldest to newest for the chart timeline
  const sorted = [...financials].sort((a, b) => new Date(a.year).getTime() - new Date(b.year).getTime());
  
  const labels = sorted.map((f) => f.year.substring(0, 4));
  const operating = sorted.map((f) => (f.cash_flow?.cash_flows_from_used_in_operating_activities ?? 0) / 10000000);
  const investing = sorted.map((f) => (f.cash_flow?.cash_flows_from_used_in_investing_activities ?? 0) / 10000000);
  const financing = sorted.map((f) => (f.cash_flow?.cash_flows_from_used_in_financing_activities ?? 0) / 10000000);

  const data = {
    labels,
    datasets: [
      {
        label: 'Operating CF (₹ Cr)',
        data: operating,
        backgroundColor: 'rgba(91, 71, 192, 0.85)',
        hoverBackgroundColor: '#5b47c0',
        borderWidth: 0,
        borderRadius: 6,
        barPercentage: 0.7,
      },
      {
        label: 'Investing CF (₹ Cr)',
        data: investing,
        backgroundColor: 'rgba(0, 188, 212, 0.85)',
        hoverBackgroundColor: '#00bcd4',
        borderWidth: 0,
        borderRadius: 6,
        barPercentage: 0.7,
      },
      {
        label: 'Financing CF (₹ Cr)',
        data: financing,
        backgroundColor: 'rgba(224, 26, 112, 0.85)',
        hoverBackgroundColor: '#e01a70',
        borderWidth: 0,
        borderRadius: 6,
        barPercentage: 0.7,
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
        border: { display: false },
        grid: { color: '#f1f5f9', drawBorder: false },
        ticks: { font: { family: "'IBM Plex Mono', monospace" } },
        title: {
          display: true,
          text: 'Cash Flow (₹ Crores)',
          font: { family: "'Plus Jakarta Sans', sans-serif", size: 12 },
        },
      },
    },
  };

  return <Bar data={data} options={options} />;
}
