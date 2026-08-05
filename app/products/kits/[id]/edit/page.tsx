"use client";

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useRouter, useParams } from 'next/navigation';
import {
    Save,
    Search,
    Box,
    Plus,
    Minus,
    Trash2,
    Settings,
    Layout,
    TrendingUp,
    Package
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { CustomDropdown } from '@/components/ui/CustomDropdown';
import { Product } from '@/lib/types';
import { productService } from '@/lib/services/productService';
import { LoadingBar } from '@/components/ui/LoadingBar';
import { ToastContainer, ToastMessage } from '@/components/ui/Toast';

export default function EditKitPage() {
    const router = useRouter();
    const params = useParams();
    const [mounted, setMounted] = useState(false);
    const [activeTab, setActiveTab] = useState<'composicao' | 'precos' | 'config'>('composicao');
    const [searchTerm, setSearchTerm] = useState('');
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [toasts, setToasts] = useState<ToastMessage[]>([]);
    const showToast = (message: string, type: ToastMessage['type'] = 'success') => {
        setToasts(prev => [...prev, { id: Date.now().toString(), message, type }]);
    };

    // Tab refs for animated orange indicator
    const composicaoTabRef = useRef<HTMLButtonElement>(null);
    const precosTabRef = useRef<HTMLButtonElement>(null);
    const configTabRef = useRef<HTMLButtonElement>(null);
    const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });

    // Kit State
    const [kitData, setKitData] = useState({
        name: '',
        status: 'Disponível',
        promoActive: false,
        sku: '',
        stock: 0,
        minStock: 0,
        description: '',
        brand: '',
        category: 'Kits',
        subcategory: 'Capilar',
        price: 0
    });

    const [selectedProducts, setSelectedProducts] = useState<(Product & { quantity: number })[]>([]);

    useEffect(() => {
        setMounted(true);
        const loadData = async () => {
            try {
                setLoading(true);
                const [allProducts, kit] = await Promise.all([
                    productService.getAll(),
                    productService.getById(params.id as string)
                ]);

                setProducts(allProducts);

                if (kit) {
                    setKitData({
                        name: kit.name,
                        status: kit.status,
                        promoActive: false,
                        sku: kit.sku,
                        stock: kit.stock,
                        minStock: kit.minStock,
                        description: kit.description,
                        brand: kit.brand,
                        category: kit.category,
                        subcategory: kit.subcategory,
                        price: kit.price
                    });

                    window.dispatchEvent(new CustomEvent('set-header-title', {
                        detail: { title: `Editar ${kit.name}` }
                    }));

                    if (kit.kitItems && kit.kitItems.length > 0) {
                        const items = await Promise.all(
                            kit.kitItems.map(async (item) => {
                                const product = await productService.getById(item.productId);
                                return { ...product, quantity: item.quantity };
                            })
                        );
                        setSelectedProducts(items);
                    }
                }
            } catch (error) {
                console.error('Error loading kit data:', error);
                showToast('Erro ao carregar dados do kit.', 'error');
            } finally {
                setLoading(false);
            }
        };

        if (params.id) {
            loadData();
        }
    }, [params.id]);

    useEffect(() => {
        let targetBtn = composicaoTabRef.current;
        if (activeTab === 'precos') targetBtn = precosTabRef.current;
        if (activeTab === 'config') targetBtn = configTabRef.current;

        if (targetBtn) {
            setIndicatorStyle({
                left: targetBtn.offsetLeft,
                width: targetBtn.offsetWidth
            });
        }
    }, [activeTab]);

    const { uniqueBrands } = useMemo(() => {
        const brands = new Set<string>();
        products.forEach(p => { if (p.brand) brands.add(p.brand); });
        return { uniqueBrands: Array.from(brands).sort() };
    }, [products]);

    const filteredProducts = useMemo(() => {
        return products.filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
            const isNotSelected = !selectedProducts.find(sp => sp.id === p.id);
            return matchesSearch && isNotSelected;
        });
    }, [searchTerm, selectedProducts, products]);

    const kitTotalCost = useMemo(() => {
        return selectedProducts.reduce((acc, p) => acc + ((p.costPrice || 0) * p.quantity), 0);
    }, [selectedProducts]);

    const handleAddProduct = (product: Product) => {
        const existing = selectedProducts.find(p => p.id === product.id);
        if (existing) {
            setSelectedProducts(selectedProducts.map(p =>
                p.id === product.id ? { ...p, quantity: p.quantity + 1 } : p
            ));
        } else {
            setSelectedProducts([...selectedProducts, { ...product, quantity: 1 }]);
        }
    };

    const handleUpdateQuantity = (id: string, delta: number) => {
        setSelectedProducts(selectedProducts.map(p => {
            if (p.id === id) {
                const newQty = Math.max(1, p.quantity + delta);
                return { ...p, quantity: newQty };
            }
            return p;
        }));
    };

    const handleRemoveProduct = (id: string) => {
        setSelectedProducts(selectedProducts.filter(p => p.id !== id));
    };

    const handleSave = async () => {
        if (!kitData.name) {
            showToast('Por favor, informe o nome do kit.', 'error');
            return;
        }

        try {
            setIsSaving(true);
            await productService.update(params.id as string, {
                name: kitData.name,
                brand: kitData.brand,
                sku: kitData.sku,
                category: kitData.category as any,
                subcategory: kitData.subcategory,
                price: kitData.price,
                costPrice: kitTotalCost,
                description: kitData.description,
                stock: kitData.stock,
                minStock: kitData.minStock,
                status: kitData.status as any,
                kitItems: selectedProducts.map(p => ({ productId: p.id, quantity: p.quantity }))
            });
            showToast('Kit atualizado com sucesso!', 'success');
            setTimeout(() => router.push('/products'), 500);
        } catch (error) {
            console.error('Error updating kit:', error);
            showToast('Erro ao atualizar kit.', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    if (loading) {
        return (
            <AppLayout>
                <LoadingBar />
            </AppLayout>
        );
    }

    return (
        <AppLayout>
            <div className="product-details-page">
                {/* Top Name Input Card (Igual Novo Produto) */}
                <div style={{
                    backgroundColor: 'var(--card-bg)',
                    borderRadius: '16px',
                    padding: '1.1rem 1.5rem',
                    marginBottom: '1.25rem'
                }}>
                    <label className="label" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '13px', fontWeight: 500 }}>
                        Nome do Kit <span style={{ color: 'var(--accent-red)' }}>*</span>
                    </label>
                    <input
                        className="input"
                        placeholder="Ex: Kit Cronograma Capilar Completo..."
                        value={kitData.name}
                        onChange={(e) => setKitData({ ...kitData, name: e.target.value })}
                        style={{ width: '100%', height: '42px', borderRadius: '10px' }}
                    />
                </div>

                {/* Tabs Bar with Animated Orange Indicator */}
                <div style={{
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '1.75rem',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
                    paddingBottom: '6px'
                }}>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <button
                            ref={composicaoTabRef}
                            onClick={() => setActiveTab('composicao')}
                            style={{
                                background: 'none',
                                border: 'none',
                                padding: '0.6rem 1rem',
                                fontSize: '13.5px',
                                fontWeight: activeTab === 'composicao' ? 500 : 400,
                                color: activeTab === 'composicao' ? '#ffffff' : 'var(--text-muted)',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                transition: 'color 0.2s'
                            }}
                        >
                            <Layout size={16} /> Composição do Kit
                        </button>

                        <button
                            ref={precosTabRef}
                            onClick={() => setActiveTab('precos')}
                            style={{
                                background: 'none',
                                border: 'none',
                                padding: '0.6rem 1rem',
                                fontSize: '13.5px',
                                fontWeight: activeTab === 'precos' ? 500 : 400,
                                color: activeTab === 'precos' ? '#ffffff' : 'var(--text-muted)',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                transition: 'color 0.2s'
                            }}
                        >
                            <TrendingUp size={16} /> Preços e Lucro
                        </button>

                        <button
                            ref={configTabRef}
                            onClick={() => setActiveTab('config')}
                            style={{
                                background: 'none',
                                border: 'none',
                                padding: '0.6rem 1rem',
                                fontSize: '13.5px',
                                fontWeight: activeTab === 'config' ? 500 : 400,
                                color: activeTab === 'config' ? '#ffffff' : 'var(--text-muted)',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                transition: 'color 0.2s'
                            }}
                        >
                            <Settings size={16} /> Configurações
                        </button>

                        {/* Sliding Orange Indicator */}
                        <div
                            style={{
                                position: 'absolute',
                                bottom: '-6px',
                                left: `${indicatorStyle.left}px`,
                                width: `${indicatorStyle.width}px`,
                                height: '2px',
                                backgroundColor: '#f97316',
                                transition: 'left 0.25s cubic-bezier(0.4, 0, 0.2, 1), width 0.25s cubic-bezier(0.4, 0, 0.2, 1)'
                            }}
                        />
                    </div>
                </div>

                {/* Frameless Tab Content */}
                <div>
                    {activeTab === 'composicao' && (
                        <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1.8fr 1fr', gap: '2.5rem' }}>
                            {/* Left: Product Selection */}
                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                                    <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)' }}>Adicionar Produtos ao Kit</h3>
                                    <div className="search-wrapper" style={{ width: '260px', height: '38px' }}>
                                        <Search size={16} className="search-icon" style={{ color: 'var(--text-muted)' }} />
                                        <input
                                            className="search-input-field"
                                            placeholder="Buscar produtos..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '420px', overflowY: 'auto', paddingRight: '4px' }}>
                                    {filteredProducts.map(p => (
                                        <div key={p.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                                                <div style={{ width: '36px', height: '36px', borderRadius: '8px', overflow: 'hidden', background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    {p.image ? <img src={p.image} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Package size={18} color="var(--text-muted)" />}
                                                </div>
                                                <div>
                                                    <p style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text-primary)' }}>{p.name}</p>
                                                    <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{p.brand} • R$ {p.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                                </div>
                                            </div>
                                            <button onClick={() => handleAddProduct(p)} className="btn-action-outline" style={{ padding: '4px 12px', fontSize: '12px', height: '32px' }}>
                                                <Plus size={14} /> Adicionar
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Right: Selected Products in Kit */}
                            <div>
                                <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '1.25rem' }}>Produtos no Kit ({selectedProducts.length})</h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                    {selectedProducts.map(p => (
                                        <div key={p.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1rem', background: 'rgba(249, 115, 22, 0.04)', borderRadius: '10px', border: '1px solid rgba(249, 115, 22, 0.15)' }}>
                                            <div style={{ flex: 1 }}>
                                                <p style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text-primary)' }}>{p.name}</p>
                                                <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>R$ {p.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} un</p>
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'rgba(255,255,255,0.04)', padding: '2px 6px', borderRadius: '6px' }}>
                                                    <button onClick={() => handleUpdateQuantity(p.id, -1)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><Minus size={12} /></button>
                                                    <span style={{ fontSize: '12px', fontWeight: 600, width: '20px', textAlign: 'center' }}>{p.quantity}</span>
                                                    <button onClick={() => handleUpdateQuantity(p.id, 1)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><Plus size={12} /></button>
                                                </div>
                                                <button onClick={() => handleRemoveProduct(p.id)} style={{ background: 'none', border: 'none', color: 'var(--accent-red)', cursor: 'pointer', padding: '4px' }}>
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                    {selectedProducts.length === 0 && (
                                        <p style={{ fontSize: '13px', color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
                                            Nenhum produto adicionado ao kit.
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'precos' && (
                        <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                            <div>
                                <label className="label" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '13px', fontWeight: 500 }}>
                                    Preço de Venda do Kit (R$)
                                </label>
                                <input
                                    className="input"
                                    type="number"
                                    step="0.01"
                                    value={kitData.price || ''}
                                    onChange={(e) => setKitData({ ...kitData, price: parseFloat(e.target.value) || 0 })}
                                    placeholder="0,00"
                                    style={{ width: '100%', height: '42px', borderRadius: '10px' }}
                                />
                            </div>
                            <div>
                                <label className="label" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '13px', fontWeight: 500 }}>
                                    Custo Estimado dos Itens (R$)
                                </label>
                                <input
                                    className="input"
                                    type="number"
                                    value={kitTotalCost.toFixed(2)}
                                    disabled
                                    style={{ width: '100%', height: '42px', borderRadius: '10px', opacity: 0.6 }}
                                />
                            </div>
                        </div>
                    )}

                    {activeTab === 'config' && (
                        <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                            <div>
                                <label className="label" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '13px', fontWeight: 500 }}>
                                    SKU do Kit
                                </label>
                                <input
                                    className="input"
                                    value={kitData.sku}
                                    onChange={(e) => setKitData({ ...kitData, sku: e.target.value })}
                                    placeholder="Ex: KIT-CAPILAR-01"
                                    style={{ width: '100%', height: '42px', borderRadius: '10px' }}
                                />
                            </div>
                            <div>
                                <label className="label" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '13px', fontWeight: 500 }}>
                                    Marca Principal
                                </label>
                                <CustomDropdown
                                    value={kitData.brand}
                                    onChange={(val) => setKitData({ ...kitData, brand: val })}
                                    options={uniqueBrands.map(b => ({ label: b, value: b }))}
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Fixed App Footer Bar */}
            {mounted && typeof document !== 'undefined' && document.getElementById('app-footer-container') ? createPortal(
                <>
                    <button
                        type="button"
                        onClick={() => router.back()}
                        style={{
                            backgroundColor: 'transparent',
                            color: 'var(--text-secondary)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            borderRadius: '10px',
                            height: '40px',
                            padding: '0 1.25rem',
                            fontSize: '13px',
                            fontWeight: 500,
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                        Cancelar
                    </button>

                    <button
                        type="button"
                        onClick={handleSave}
                        className="btn-add-product"
                        disabled={isSaving}
                        style={{
                            height: '40px',
                            padding: '0 1.5rem',
                            opacity: isSaving ? 0.6 : 1,
                            cursor: isSaving ? 'not-allowed' : 'pointer',
                            transition: 'all 0.2s ease'
                        }}
                    >
                        <Save size={18} /> {isSaving ? 'Salvando...' : 'Salvar Alterações'}
                    </button>
                </>,
                document.getElementById('app-footer-container')!
            ) : null}

            <ToastContainer toasts={toasts} onClose={id => setToasts(prev => prev.filter(t => t.id !== id))} />
        </AppLayout>
    );
}
