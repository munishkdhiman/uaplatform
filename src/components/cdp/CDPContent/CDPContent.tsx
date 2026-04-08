'use client';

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
  return (
    <div className={styles.wrapper}>
      {/* Sticky Navigation */}
      <nav className={styles.mainNav}>
        <div className={styles.navContainer}>
          <ul className={styles.navLinks}>
            <li><a href="#overview" className={styles.active}>Overview</a></li>
            <li><a href="#financials">Financials</a></li>
            <li><a href="#governance">Governance</a></li>
            <li><a href="#cap-table">Cap Table</a></li>
            <li><a href="#charts">Charts & Ratios</a></li>
            <li><a href="#peers">Peers</a></li>
            <li><a href="#documents">Docs & Filings</a></li>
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

            {/* ── SWOT ── lives after overview, outside its card */}
            <SectionBlock id="swot" eyebrow="Strategic Analysis" title="SWOT Analysis" accent="secondary">
              <SWOTAnalysis />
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
              <GovernanceSection data={data} />
            </SectionBlock>

            {/* ── Cap Table ── */}
            <SectionBlock id="cap-table" eyebrow="Ownership Structure" title="Capitalization Table" accent="secondary">
              <CapTableTab data={data} userTier={userTier} />
            </SectionBlock>

            {/* ── Peers ── */}
            <SectionBlock id="peers" eyebrow="Industry Benchmarking" title="Peer Comparison" accent="tertiary">
              <PeersSection />
            </SectionBlock>

            {/* ── Docs & Filings ── */}
            <SectionBlock id="documents" eyebrow="MCA Filings" title="Documents & Filings" accent="success">
              <DocsSection />
            </SectionBlock>

          </div>

          {/* Right Sidebar */}
          <CDPSidebar data={data} />
          
        </div>
      </div>
    </div>
  );
}
