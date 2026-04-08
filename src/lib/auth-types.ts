// ─── User Tier / Role Types ───────────────────────────────────────────────────

export type UserTier = 'guest' | 'free' | 'premium';
export type UserRole = 'user' | 'admin';

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  tier: UserTier;
  role: UserRole;
  emailVerified: boolean;
  twoFactorEnabled: boolean;
  provider: string; // 'credentials' | 'google'
}

// Extends NextAuth's built-in types (next-auth v5 / Auth.js)
declare module 'next-auth' {
  interface User {
    tier: UserTier;
    role: UserRole;
    twoFactorEnabled?: boolean;
  }
  interface Session {
    user: {
      id: string;
      email: string;
      name: string;
      tier: UserTier;
      role: UserRole;
      emailVerified: boolean;
      twoFactorEnabled: boolean;
      provider: string;
    };
  }
}
