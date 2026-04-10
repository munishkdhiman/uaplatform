import type { UserTier } from './auth-types';

// ─── Tier Hierarchy ───────────────────────────────────────────────────────────
const TIER_RANK: Record<UserTier, number> = {
  guest: 0,
  free: 1,
  premium: 2,
};

export function tierMeets(userTier: UserTier, required: UserTier): boolean {
  return TIER_RANK[userTier] >= TIER_RANK[required];
}

// ─── Field-Level Visibility Matrix ───────────────────────────────────────────
// Maps a section key → minimum tier required to see it
// Source: Data_Visibility_Tier_Matrix.xlsx (Apr 2026)
export const ACCESS_RULES = {
  // Identity fields
  identity_cin: 'free',
  identity_pan: 'free',
  identity_full_description: 'free',

  // Management
  management_full_list: 'free',   // guests see first 3 directors

  // Financials
  financials_latest_year: 'free', // free users see 1 year
  financials_five_year: 'premium', // 5-year view is premium
  financials_ratios: 'premium',
  financials_cash_flow: 'free',

  // Cap Table — free users can see cap table (#30, #31, #32, #64)
  cap_table: 'free',
  charges: 'free',
  gst_epfo: 'free',

  // IPO Tracker — free users see IPO data (#45, #61, #16, #17)
  ipo_tracker: 'free',

  // Docs & Intel — free users see filings, SWOT, FAQs (#33, #36, #41)
  docs_filings: 'free',
  docs_swot: 'free',
  docs_faqs: 'free',
  docs_seo_articles: 'guest', // public — visible to all (#42)

  // Governance — free users see compliance and legal (#58, #59)
  governance: 'free',

  // Director Network
  director_network: 'free', // #52

  // Price Alerts — premium only
  price_alerts: 'premium',

  // AI Chatbot — premium only (#62)
  ai_chatbot: 'premium',

  // Watchlist — free users only
  watchlist: 'free',

  // Portfolio — free users only
  portfolio: 'free',
} as const satisfies Record<string, UserTier>;

export type AccessKey = keyof typeof ACCESS_RULES;

export function canAccess(userTier: UserTier, key: AccessKey): boolean {
  return tierMeets(userTier, ACCESS_RULES[key]);
}
