import type { Metadata } from 'next';
import AdminGuard from '@/components/AdminGuard';
import ReloadsPage from '@/components/admin/ReloadsPage';

export const metadata: Metadata = {
  title: 'Reloads & Bill Payments | Mobixa Admin',
  description: 'Daily operator reconciliation, reload transaction log, and bill payment management.',
};

export default function Page() {
  return (
    <AdminGuard>
      <ReloadsPage />
    </AdminGuard>
  );
}
