import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/layout/Navbar/Navbar';
import { AuthProvider } from '@/components/layout/AuthProvider';
import { ChatWidget } from '@/components/chat/ChatWidget/ChatWidget';

export const metadata: Metadata = {
  title: {
    default: 'Unlisted Assets — India\'s Premier Unlisted Company Intelligence',
    template: '%s | Unlisted Assets',
  },
  description:
    'In-depth intelligence on Indian unlisted companies — financials, cap table, governance, IPO readiness, and AI-driven analysis.',
  keywords: ['unlisted shares', 'private equity india', 'company intelligence', 'pre-ipo', 'unlisted assets'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head />
      <body>
        <AuthProvider>
          <div className="app-shell">
            <Navbar />
            <main className="page-content">{children}</main>
          </div>
          <ChatWidget />
        </AuthProvider>
      </body>
    </html>
  );
}
