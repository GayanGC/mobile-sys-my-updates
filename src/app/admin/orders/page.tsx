import type { Metadata } from 'next';
import AdminGuard from '@/components/AdminGuard';
import OrdersPage from '@/components/admin/OrdersPage';

export const metadata: Metadata = {
  title: 'Order & Billing Management | Mobixa Admin',
  description: 'View, edit, void, and manage all Mobixa customer orders and invoices across POS, Online, and Showroom channels.',
};

export default function Page() {
  return (
    <AdminGuard>
      <OrdersPage />
    </AdminGuard>
  );
}
