"use client";

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
    ChevronLeft,
    Edit,
    Box,
    Package,
    TrendingUp,
    DollarSign,
    Tag,
    Layers,
    Calendar,
    ImageIcon
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Product } from '@/lib/types';
import { productService } from '@/lib/services/productService';

export default function KitDetailsPage() {
    const router = useRouter();
    const params = useParams();
    const [kit, setKit] = useState<Product | null>(null);
    const [kitItems, setKitItems] = useState<(Product & { quantity: number })[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchKitDetails = async () => {
            try {
                const kitData = await productService.getById(params.id as string);
                setKit(kitData);

                if (kitData.kitItems && kitData.kitItems.length > 0) {
                    const items = await Promise.all(
                        kitData.kitItems.map(async (item) => {
                            const product = await productService.getById(item.productId);
                            return { ...product, quantity: item.quantity };
                        })
                    );
                    setKitItems(items);
                }
            } catch (error) {
                console.error('Error fetching kit details:', error);
            } finally {
                setLoading(false);
            }
        };

        if (params.id) {
            fetchKitDetails();
        }
    }, [params.id]);

    if (loading) {
        return (
            <AppLayout>
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
            </AppLayout>
        );
    }

    if (!kit) {
        return (
            <AppLayout>
                <div style={{ textAlign: 'center', marginTop: '4rem' }}>
                    <h2 style={{ fontSize: '20px', fontWeight: 700 }}>Kit não encontrado</h2>
                    <button onClick={() => router.back()} className="btn-primary" style={{ marginTop: '1rem' }}>
                        Voltar
                    </button>
                </div>
            </AppLayout>
        );
    }

    const totalCost = kitItems.reduce((acc, item) => acc + ((item.costPrice || 0) * item.quantity), 0);
    const profit = kit.price - totalCost;
    const margin = kit.price > 0 ? (profit / kit.price) * 100 : 0;

    return (
        <AppLayout>
            <div className="animate-fade-in">
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                        <button
                            onClick={() => router.back()}
                            className="icon-btn"
                            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: '10px', padding: '10px' }}
                        >
                            <ChevronLeft size={20} />
                        </button>
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <h1 style={{ fontSize: '24px', fontWeight: 800, letterSpacing: '-0.02em' }}>{kit.name}</h1>
                                <span style={{
                                    fontSize: '10px',
                                    fontWeight: 700,
                                    textTransform: 'uppercase',
                                    padding: '4px 8px',
                                    borderRadius: '6px',
                                    backgroundColor: kit.status === 'Disponível' ? 'rgba(34, 197, 94, 0.1)' :
                                        kit.status === 'Baixo estoque' ? 'rgba(245, 158, 11, 0.1)' :
                                            kit.status === 'Esgotado' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(255,255,255,0.05)',
                                    color: kit.status === 'Disponível' ? 'var(--accent-green)' :
                                        kit.status === 'Baixo estoque' ? '#f59e0b' :
                                            kit.status === 'Esgotado' ? 'var(--accent-red)' : 'var(--text-muted)',
                                    border: '1px solid var(--border)'
                                }}>
                                    {kit.status}
                                </span>
                            </div>
                            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px' }}>SKU: {kit.sku || 'N/A'} • {kit.brand}</p>
                        </div>
                    </div>
                    <button
                        onClick={() => router.push(`/products/kits/${kit.id}/edit`)}
                        className="btn-primary"
                        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem' }}
                    >
                        <Edit size={16} /> Editar Kit
                    </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
                    {/* Left Column: Kit Items & Description */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

                        {/* Kit Items */}
                        <div className="card">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
                                <Package size={20} style={{ color: 'var(--text-muted)' }} />
                                <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Itens do Kit</h3>
                                <span style={{ marginLeft: 'auto', fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', background: 'rgba(255,255,255,0.05)', padding: '4px 8px', borderRadius: '6px' }}>
                                    {kitItems.length} produtos
                                </span>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {kitItems.map((item) => (
                                    <div key={item.id} style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        padding: '1rem',
                                        background: 'rgba(255,255,255,0.02)',
                                        borderRadius: '12px',
                                        border: '1px solid rgba(255,255,255,0.05)',
                                        gap: '1.5rem'
                                    }}>
                                        <div style={{ width: '60px', height: '60px', borderRadius: '10px', overflow: 'hidden', border: '1px solid var(--border)', background: 'rgba(255,255,255,0.03)', flexShrink: 0 }}>
                                            {item.image ? (
                                                <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                                            ) : (
                                                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                                    <ImageIcon size={24} />
                                                </div>
                                            )}
                                        </div>

                                        <div style={{ flex: 1 }}>
                                            <h4 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>{item.name}</h4>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{item.brand}</span>
                                                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>•</span>
                                                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>SKU: {item.sku}</span>
                                            </div>
                                        </div>

                                        <div style={{ textAlign: 'right' }}>
                                            <span style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '2px' }}>Quantidade</span>
                                            <span style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>{item.quantity}x</span>
                                        </div>

                                        <div style={{ width: '1px', height: '30px', background: 'var(--border)', margin: '0 0.5rem' }}></div>

                                        <div style={{ textAlign: 'right', minWidth: '100px' }}>
                                            <span style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '2px' }}>Valor Unit.</span>
                                            <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>
                                                R$ {item.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Description */}
                        {kit.description && (
                            <div className="card">
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                                    <Layers size={20} style={{ color: 'var(--text-muted)' }} />
                                    <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Descrição</h3>
                                </div>
                                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.6', whiteSpace: 'pre-line' }}>
                                    {kit.description}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Right Column: Financials & Info */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

                        {/* Financial Summary */}
                        <div className="card">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                                <TrendingUp size={20} style={{ color: 'var(--text-muted)' }} />
                                <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Financeiro</h3>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Preço de Venda</span>
                                    <span style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)' }}>
                                        R$ {kit.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                    </span>
                                </div>

                                <div style={{ width: '100%', height: '1px', background: 'var(--border)' }}></div>

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Custo dos Produtos</span>
                                    <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                                        R$ {totalCost.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                    </span>
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Lucro Estimado</span>
                                    <span style={{ fontSize: '14px', fontWeight: 600, color: profit > 0 ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                                        R$ {profit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                    </span>
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Margem</span>
                                    <span style={{ fontSize: '14px', fontWeight: 600, color: margin > 0 ? '#3b82f6' : 'var(--accent-red)' }}>
                                        {margin.toFixed(1)}%
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* General Info */}
                        <div className="card">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                                <Box size={20} style={{ color: 'var(--text-muted)' }} />
                                <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Informações</h3>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                        <Tag size={16} />
                                    </div>
                                    <div>
                                        <span style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Categoria</span>
                                        <span style={{ fontSize: '14px', color: 'var(--text-primary)' }}>{kit.category} / {kit.subcategory}</span>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                        <Box size={16} />
                                    </div>
                                    <div>
                                        <span style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Estoque</span>
                                        <span style={{ fontSize: '14px', color: 'var(--text-primary)' }}>{kit.stock} unidades</span>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                        <Calendar size={16} />
                                    </div>
                                    <div>
                                        <span style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Criado em</span>
                                        <span style={{ fontSize: '14px', color: 'var(--text-primary)' }}>
                                            {/* TODO: Add created_at to product type if needed, or use current date for now */}
                                            {new Date().toLocaleDateString('pt-BR')}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
