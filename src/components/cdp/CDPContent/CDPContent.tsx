'use client';

import { useEffect } from 'react';
import styles from './CDPContent.module.css';
import { BusinessSummary } from '@/components/cdp/BusinessSummary/BusinessSummary';
import { SWOTAnalysis } from '@/components/cdp/SWOTAnalysis/SWOTAnalysis';
import { FinancialsTab } from '@/components/cdp/FinancialsTab/FinancialsTab';
import { CapTableTab } from '@/components/cdp/CapTableTab/CapTableTab';
import { CDPSidebar } from '@/components/cdp/CDPSidebar/CDPSidebar';
import { PeersSection } from '@/components/cdp/PeersSection/PeersSection';
import { DocsSection } from '@/components/cdp/DocsSection/DocsSection';
import { GovernanceSection } from '@/components/cdp/GovernanceSection/GovernanceSection';
import { ChartsSection } from '@/components/cdp/ChartsSection/ChartsSection';
import { NewsSection } from '@/components/cdp/NewsSection/NewsSection';
import { IPOTrackerTab } from '@/components/cdp/IPOTrackerTab/IPOTrackerTab';
import { SectionBlock } from '@/components/cdp/SectionBlock/SectionBlock';
import type { DirectorCard, Highlight } from '@/lib/probeMapper';
import type { ProbeData } from '@/lib/probeTypes';
import type { UserTier } from '@/lib/auth-types';

interface CDPContentProps {
  data: ProbeData;
  active: DirectorCard[];
  past: DirectorCard[];
  highlights: Highlight[];
  userTier: UserTier;
}

export function CDPContent({ data, active, past, highlights, userTier }: CDPContentProps) {
  const cin = data.company.cin;
  const companyName = data.company.legal_name || cin;

  // Track initial render (Overview)
  useEffect(() => {
    fetch('/api/analytics/track', {
      method: 'POST',
      body: JSON.stringify({ cin, companyName, tab: 'Overview' })
    }).catch(console.error);
  }, [cin, companyName]);

  const trackTab = (tab: string) => {
    fetch('/api/analytics/track', {
      method: 'POST',
      body: JSON.stringify({ cin, companyName, tab })
    }).catch(console.error);
  };

  const NavLink = ({ href, label, isActive = false }: { href: string; label: string; isActive?: boolean }) => (
    <li>
      <a href={href} className={isActive ? styles.active : ''} onClick={() => trackTab(label)}>
        {label}
      </a>
    </li>
  );

  return (
    <div className={styles.wrapper}>
      {/* Sticky Navigation */}
      <nav className={styles.mainNav}>
        <div className={styles.navContainer}>
          <ul className={styles.navLinks}>
            <NavLink href="#overview" label="Overview" isActive />
            <NavLink href="#ipo-tracker" label="IPO Tracker" />
            <NavLink href="#financials" label="Financials" />
            <NavLink href="#governance" label="Governance" />
            <NavLink href="#cap-table" label="Cap Table" />
            <NavLink href="#charts" label="Charts & Ratios" />
            <NavLink href="#peers" label="Peers" />
            <NavLink href="#news" label="News" />
            <NavLink href="#documents" label="Docs & Filings" />
          </ul>
        </div>
      </nav>

      {/* Main Layout Grid */}
      <div className={styles.gridContainer}>
        <div className={styles.contentGrid}>
          
          {/* Main Column */}
          <div className={styles.mainColumn}>

            {/* ── Overview ── */}
            <div id="overview" style={{ scrollMarginTop: '72px' }}>
              <BusinessSummary data={data} highlights={highlights} active={active} past={past} userTier={userTier} />
            </div>

            {/* ── IPO Tracker ── */}
            <SectionBlock id="ipo-tracker" eyebrow="IPO Pipeline" title="IPO Tracker" accent="primary">
              <IPOTrackerTab data={data} userTier={userTier} />
            </SectionBlock>

            {/* ── Financials ── */}
            <SectionBlock
              id="financials"
              eyebrow="Financial Data"
              title="Financial Statements"
              accent="primary"
            >
              <FinancialsTab data={data} userTier={userTier} />
            </SectionBlock>

            {/* ── Charts & Ratios ── */}
            <SectionBlock id="charts" eyebrow="Analytics" title="Charts & Ratios" accent="secondary">
              <ChartsSection data={data} userTier={userTier} />
            </SectionBlock>

            {/* ── Governance ── */}
            <SectionBlock id="governance" eyebrow="Regulatory & Legal" title="Governance & Compliance" accent="tertiary">
              <GovernanceSection data={data} userTier={userTier} />
            </SectionBlock>

            {/* ── Cap Table ── */}
            <SectionBlock id="cap-table" eyebrow="Ownership Structure" title="Capitalization Table" accent="secondary">
              <CapTableTab data={data} userTier={userTier} />
            </SectionBlock>

            {/* ── Peers ── */}
            <SectionBlock id="peers" eyebrow="Industry Benchmarking" title="Peer Comparison" accent="tertiary">
              <PeersSection data={data} />
            </SectionBlock>

            {/* ── News ── */}
            <SectionBlock id="news" eyebrow="Market Sentiments" title="Latest News" accent="primary">
              <NewsSection data={data} />
            </SectionBlock>

            {/* ── Docs & Filings ── */}
            <SectionBlock id="documents" eyebrow="MCA Filings" title="Documents & Filings" accent="success">
              <DocsSection data={data} userTier={userTier} />
            </SectionBlock>

          </div>

          {/* Right Sidebar */}
          <CDPSidebar data={data} />
          
        </div>
      </div>
    </div>
  );
}
