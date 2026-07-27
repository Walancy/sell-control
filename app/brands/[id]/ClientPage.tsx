"use client";

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { AppLayout } from '@/components/layout/AppLayout';
import { brandService } from '@/lib/services/brandService';
import { Brand } from '@/lib/types';
import { ProductList } from '@/components/products/ProductList';
import { LoadingBar } from '@/components/ui/LoadingBar';

export default function BrandDetailsClientPage() {
    const router = useRouter();
    const params = useParams();
    const brandId = params.id as string;

    const [brand, setBrand] = useState<Brand | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function loadBrand() {
            try {
                setIsLoading(true);
                const data = await brandService.getById(brandId);
                setBrand(data || null);
            } catch (error) {
                console.error('Error loading brand:', error);
            } finally {
                setIsLoading(false);
            }
        }
        if (brandId) loadBrand();
    }, [brandId]);

    useEffect(() => {
        if (brand) {
            window.dispatchEvent(new CustomEvent('set-header-title', {
                detail: {
                    title: brand.name,
                    logo: brand.logo
                }
            }));
        }
    }, [brand]);

    if (isLoading) {
        return (
            <AppLayout>
                <LoadingBar />
            </AppLayout>
        );
    }

    if (!brand) {
        return (
            <AppLayout>
                <div style={{ textAlign: 'center', padding: '4rem' }}>
                    <h2 style={{ color: 'var(--text-muted)' }}>Marca não encontrada.</h2>
                    <button onClick={() => router.push('/brands')} className="btn-action-outline" style={{ marginTop: '1rem' }}>
                        Voltar para Marcas
                    </button>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout>
            <div className="animate-fade-in w-full">
                <ProductList brandFilter={brand.name} />
            </div>
        </AppLayout>
    );
}
