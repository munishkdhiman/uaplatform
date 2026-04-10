import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import fs from 'fs';
import path from 'path';

const analyticsPath = path.join(process.cwd(), 'src/data/analytics.json');

function getAnalytics() {
  if (!fs.existsSync(analyticsPath)) return [];
  try {
    return JSON.parse(fs.readFileSync(analyticsPath, 'utf8'));
  } catch {
    return [];
  }
}

export async function GET(req: Request) {
  const session = await auth();
  if (!session || session.user.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const views = getAnalytics();

  // Basic aggregations
  const totalViews = views.length;
  const uniqueUsers = new Set(views.map((v: any) => v.user)).size;
  
  // Tabs Aggregation
  const tabsCount: Record<string, number> = {};
  views.forEach((v: any) => {
    tabsCount[v.tab] = (tabsCount[v.tab] || 0) + 1;
  });
  const mostVisitedTab = Object.entries(tabsCount).sort((a, b) => b[1] - a[1])[0] || ['None', 0];

  // Top Companies
  const companiesCount: Record<string, number> = {};
  views.forEach((v: any) => {
    companiesCount[v.company] = (companiesCount[v.company] || 0) + 1;
  });
  
  const topCompanies = Object.entries(companiesCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([label, views]) => ({ label, views }));

  // Last 7 days Traffic
  const MS_PER_DAY = 1000 * 60 * 60 * 24;
  const trafficDataMap: Record<string, number> = {};
  
  // Pre-fill the last 7 days
  for(let i = 6; i >= 0; i--) {
     const d = new Date(Date.now() - (i * MS_PER_DAY));
     const label = `${d.getDate()} ${d.toLocaleString('en-US', { month: 'short' })}`;
     trafficDataMap[label] = 0;
  }

  views.forEach((v: any) => {
     const d = new Date(v.timestamp);
     // Ignore metrics older than 7 days strictly for the chart
     if (Date.now() - d.getTime() > 7 * MS_PER_DAY) return;
     const label = `${d.getDate()} ${d.toLocaleString('en-US', { month: 'short' })}`;
     if (trafficDataMap[label] !== undefined) {
         trafficDataMap[label]++;
     }
  });

  const trafficLabels = Object.keys(trafficDataMap);
  const trafficValues = Object.values(trafficDataMap);

  return NextResponse.json({
    kpis: {
      totalViews,
      uniqueUsers,
      mostVisitedTab: mostVisitedTab[0],
      topTabViews: mostVisitedTab[1]
    },
    topCompanies,
    traffic: {
      labels: trafficLabels,
      values: trafficValues
    },
    recentVisits: views.sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 10).map((v: any) => {
        // Humanize time elapsed
        const mins = Math.floor((Date.now() - new Date(v.timestamp).getTime()) / 60000);
        const timeStr = mins < 1 ? 'Just now' : mins < 60 ? `${mins} mins ago` : `${Math.floor(mins / 60)} hours ago`;
        return {
           id: v.id,
           user: v.user,
           company: v.company,
           tab: v.tab,
           time: timeStr
        };
    })
  });
}
