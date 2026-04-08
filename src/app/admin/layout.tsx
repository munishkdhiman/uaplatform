import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Admin Console | Unlisted Assets',
  description: 'Data management console for Unlisted Assets platform.',
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
    </>
  );
}
