import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import Google from 'next-auth/providers/google';
import bcrypt from 'bcryptjs';
import type { UserTier, UserRole } from '@/lib/auth-types';

// ─── Mock User Store ──────────────────────────────────────────────────────────
import mockUsersRaw from '@/data/mockUsers.json';

export interface MockUser {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  tier: UserTier;
  role: UserRole;
  emailVerified: boolean;
  phone: string | null;
  twoFactorEnabled: boolean;
  createdAt: string;
}

const mockUsers = mockUsersRaw as MockUser[];

export function findUserByEmail(email: string): MockUser | undefined {
  return mockUsers.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export function findUserById(id: string): MockUser | undefined {
  return mockUsers.find((u) => u.id === id);
}

// ─── NextAuth Configuration ───────────────────────────────────────────────────
export const { handlers, signIn, signOut, auth } = NextAuth({
  secret: process.env.AUTH_SECRET,

  providers: [
    // ─── Email + Password ─────────────────────────────────────────────────
    Credentials({
      name: 'Email & Password',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const email = credentials?.email as string | undefined;
        const password = credentials?.password as string | undefined;
        if (!email || !password) return null;

        const user = findUserByEmail(email);
        if (!user) return null;

        const passwordValid = await bcrypt.compare(password, user.passwordHash);
        if (!passwordValid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          tier: user.tier,
          role: user.role,
          emailVerified: user.emailVerified,
          twoFactorEnabled: user.twoFactorEnabled ?? false,
        };
      },
    }),

    // ─── Google OAuth (Phase 3: ENABLED) ─────────────────────────────────
    Google({
      clientId: process.env.AUTH_GOOGLE_ID!,
      clientSecret: process.env.AUTH_GOOGLE_SECRET!,
      profile(profile) {
        const existing = findUserByEmail(profile.email);
        return {
          id: existing?.id ?? `usr_google_${profile.sub}`,
          email: profile.email,
          name: profile.name,
          image: profile.picture,
          tier: existing?.tier ?? ('free' as UserTier),
          role: existing?.role ?? ('user' as UserRole),
          emailVerified: true,
          twoFactorEnabled: false,
        };
      },
    }),
  ],

  session: { strategy: 'jwt' },

  callbacks: {
    async jwt({ token, user, account, trigger, session }) {
      if (trigger === 'update') {
        if (session?.tier) token.tier = session.tier;
        if (session?.role) token.role = session.role;
      }
      if (user) {
        token.id = user.id;
        token.tier = user.tier;
        token.role = user.role;
        token.ev = (user as { emailVerified?: boolean }).emailVerified ?? false;
        token.twoFactorEnabled = (user as { twoFactorEnabled?: boolean }).twoFactorEnabled ?? false;
        token.provider = account?.provider ?? 'credentials';
      }
      return token;
    },
    async session({ session, token }) {
      const u = session.user as {
        id: string;
        tier: UserTier;
        role: UserRole;
        emailVerified: unknown;
        twoFactorEnabled: unknown;
        provider: unknown;
      };
      u.id = token.id as string;
      u.tier = token.tier as UserTier;
      u.role = token.role as UserRole;
      u.emailVerified = (token.ev as boolean) ?? false;
      u.twoFactorEnabled = (token.twoFactorEnabled as boolean) ?? false;
      u.provider = (token.provider as string) ?? 'credentials';
      return session;
    },
    async signIn({ user, account }) {
      // Google: auto-create user record if not in store
      if (account?.provider === 'google') {
        const existing = findUserByEmail(user.email!);
        if (!existing) {
          const newUser: MockUser = {
            id: `usr_google_${Date.now()}`,
            email: user.email!.toLowerCase(),
            name: user.name ?? 'Google User',
            passwordHash: '',
            tier: 'free',
            role: 'user',
            emailVerified: true,
            phone: null,
            twoFactorEnabled: false,
            createdAt: new Date().toISOString(),
          };
          mockUsers.push(newUser);

          // ── Dynamic import keeps nodemailer OUT of the Edge bundle ──
          // This callback runs in the Node.js runtime (API route), not Edge.
          try {
            const { sendWelcomeEmail } = await import('@/lib/mailer');
            sendWelcomeEmail(newUser.email, newUser.name).catch(console.error);
          } catch (e) {
            console.error('Welcome email import error:', e);
          }
        }
      }
      return true;
    },
  },

  pages: {
    signIn: '/login',
    error: '/login',
  },
});

// ─── OTP System (Phase 3: Real SMTP via Nodemailer — Node.js runtime only) ────
// In-memory store — swap for Redis in Phase 7.
const otpStore = new Map<string, { code: string; expiresAt: number }>();

/**
 * Generate OTP and send email. Returns OTP string only in dev mode (SMTP failed).
 * Must only be called from API routes (Node.js runtime), never from middleware.
 */
export async function generateOTP(email: string): Promise<string | null> {
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = Date.now() + 10 * 60 * 1000;
  otpStore.set(email.toLowerCase(), { code, expiresAt });

  // Dynamic import: ensures nodemailer is never bundled for Edge
  try {
    const { sendOTPEmail } = await import('@/lib/mailer');
    const { sent, devMode } = await sendOTPEmail(email, code);
    if (!devMode) {
      console.log(`✅ OTP email sent to ${email} (SMTP: ${sent})`);
      return null; // Don't expose OTP in production
    }
  } catch (e) {
    console.error('Mailer import error:', e);
  }

  // Dev mode: return OTP for UI display
  console.log(`\n🔐 DEV MODE OTP for ${email}: ${code}\n`);
  return code;
}

export function verifyOTP(email: string, code: string): boolean {
  const entry = otpStore.get(email.toLowerCase());
  if (!entry) return false;
  if (Date.now() > entry.expiresAt) {
    otpStore.delete(email.toLowerCase());
    return false;
  }
  if (entry.code !== code) return false;
  otpStore.delete(email.toLowerCase());
  return true;
}

// ─── SMS OTP Store (Phase 3: 2FA) ────────────────────────────────────────────
const smsOtpStore = new Map<string, { code: string; expiresAt: number }>();

export function generateSmsOTP(phone: string): string {
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  smsOtpStore.set(phone, { code, expiresAt: Date.now() + 5 * 60 * 1000 });
  return code;
}

export function verifySmsOTP(phone: string, code: string): boolean {
  const entry = smsOtpStore.get(phone);
  if (!entry) return false;
  if (Date.now() > entry.expiresAt) { smsOtpStore.delete(phone); return false; }
  if (entry.code !== code) return false;
  smsOtpStore.delete(phone);
  return true;
}

// ─── Registration ─────────────────────────────────────────────────────────────
export interface RegisterResult {
  success: boolean;
  error?: string;
  devOtp?: string;
  emailSent?: boolean;
}

export async function registerUser(
  name: string,
  email: string,
  password: string,
): Promise<RegisterResult> {
  const existing = findUserByEmail(email);
  if (existing) return { success: false, error: 'An account with this email already exists.' };

  const passwordHash = await bcrypt.hash(password, 10);
  const newUser: MockUser = {
    id: `usr_${Date.now()}`,
    email: email.toLowerCase(),
    name,
    passwordHash,
    tier: 'free',
    role: 'user',
    emailVerified: false,
    phone: null,
    twoFactorEnabled: false,
    createdAt: new Date().toISOString(),
  };
  mockUsers.push(newUser);

  const devOtp = await generateOTP(email);
  return {
    success: true,
    devOtp: devOtp ?? undefined,
    emailSent: devOtp === null,
  };
}

// ─── 2FA Helpers ──────────────────────────────────────────────────────────────
export function enableTwoFactor(userId: string, phone: string): { success: boolean; error?: string } {
  const user = findUserById(userId);
  if (!user) return { success: false, error: 'User not found.' };
  user.phone = phone;
  user.twoFactorEnabled = true;
  return { success: true };
}

export function disableTwoFactor(userId: string): { success: boolean } {
  const user = findUserById(userId);
  if (!user) return { success: false };
  user.twoFactorEnabled = false;
  return { success: true };
}
