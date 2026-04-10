import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Admin Console | Unlisted Assets',
  description: 'Data management console for Unlisted Assets platform.',
};

import { AdminSidebar } from '@/components/admin/AdminSidebar/AdminSidebar';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  // We use calc(100vh - var(--navbar-height)) to perfectly fit the screen without double scrollbars
  return (
    <div className="admin-root" style={{ display: 'flex', minHeight: 'calc(100vh - var(--navbar-height))', background: 'var(--color-bg-secondary)' }}>
      <AdminSidebar />
      <main style={{ flexGrow: 1, padding: '32px', height: 'calc(100vh - var(--navbar-height))', overflowY: 'auto' }}>
        {children}
      </main>
    </div>
  );
}
