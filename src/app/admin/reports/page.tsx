import type { Metadata } from 'next';
import AdminGuard from '@/components/AdminGuard';
import ReportsPage from '@/components/admin/ReportsPage';

export const metadata: Metadata = {
  title: 'Daily Balance Financial Report | Mobixa Admin',
  description: 'Comprehensive daily revenue, income streams, expenditures, and net balance reconciliation.',
};

export default function Page() {
  return (
    <AdminGuard>
      <ReportsPage />
    </AdminGuard>
  );
}
