"use client";

import { AppLayout } from '@/components/layout/AppLayout';
import { ProductList } from '@/components/products/ProductList';

export default function Home() {
  return (
    <AppLayout>
      <div className="animate-fade-in w-full">
        <ProductList />
      </div>
    </AppLayout>
  );
}
