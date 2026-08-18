import type { Metadata } from 'next';
import AdminGuard from '@/components/AdminGuard';
import ProductsPage from '@/components/admin/ProductsPage';

export const metadata: Metadata = {
  title: 'Products & IMEI Inventory | Mobixa Admin',
  description: 'Manage product catalog, IMEI tracking, suppliers and stock receiving.',
};

export default function Page() {
  return (
    <AdminGuard>
      <ProductsPage />
    </AdminGuard>
  );
}
