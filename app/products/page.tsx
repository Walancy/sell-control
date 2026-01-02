"use client";

import { AppLayout } from '@/components/layout/AppLayout';
import { ProductList } from '@/components/products/ProductList';

export default function ProductsPage() {
    return (
        <AppLayout>
            <ProductList />
        </AppLayout>
    );
}
