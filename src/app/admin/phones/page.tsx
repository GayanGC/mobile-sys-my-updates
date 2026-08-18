import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

export const metadata: Metadata = {
  title: 'Mobile Phones & IMEI | Mobixa Admin',
};

// /admin/phones just redirects to the products page which has the IMEI tab
export default function Page() {
  redirect('/admin/products');
}
