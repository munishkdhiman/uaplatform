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

  // Cap Table
  cap_table: 'premium',
  charges: 'free',

  // Director Network
  director_network: 'premium',
} as const satisfies Record<string, UserTier>;

export type AccessKey = keyof typeof ACCESS_RULES;

export function canAccess(userTier: UserTier, key: AccessKey): boolean {
  return tierMeets(userTier, ACCESS_RULES[key]);
}
