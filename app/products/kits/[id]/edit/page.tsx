"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
    ChevronLeft,
    Save,
    Search,
    Box,
    Plus,
    Minus,
    Trash2,
    Settings,
    Layout,
    ImageIcon,
    TrendingUp,
    AlertCircle,
    DollarSign
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { CustomDropdown } from '@/components/ui/CustomDropdown';
import { Product } from '@/lib/types';
import { productService } from '@/lib/services/productService';

export default function EditKitPage() {
    const router = useRouter();
    const params = useParams();
    const [activeTab, setActiveTab] = useState<'composicao' | 'precos' | 'config'>('composicao');
    const [searchTerm, setSearchTerm] = useState('');
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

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
                        promoActive: false, // TODO: Add to product type if needed
                        sku: kit.sku,
                        stock: kit.stock,
                        minStock: kit.minStock,
                        description: kit.description,
                        brand: kit.brand,
                        category: kit.category,
                        subcategory: kit.subcategory,
                        price: kit.price
                    });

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
                alert('Erro ao carregar dados do kit.');
            } finally {
                setLoading(false);
            }
        };

        if (params.id) {
            loadData();
        }
    }, [params.id]);

    // Derived lists for dropdowns
    const { uniqueCategories, uniqueSubcategories, uniqueBrands } = useMemo(() => {
        const cats = new Set<string>();
        const subs = new Set<string>();
        const brands = new Set<string>();

        products.forEach(p => {
            if (p.category) cats.add(p.category);
            if (p.subcategory) subs.add(p.subcategory);
            if (p.brand) brands.add(p.brand);
        });

        return {
            uniqueCategories: Array.from(cats).sort(),
            uniqueSubcategories: Array.from(subs).sort(),
            uniqueBrands: Array.from(brands).sort()
        };
    }, [products]);

    // Determine available brands from selected products for the settings dropdown
    const selectedProductBrands = useMemo(() => {
        const brands = new Set<string>();
        selectedProducts.forEach(p => brands.add(p.brand));
        return Array.from(brands).sort();
    }, [selectedProducts]);

    // Filters for product selection
    const [filterCategory, setFilterCategory] = useState('Todas');
    const [filterSubcategory, setFilterSubcategory] = useState('Todas');
    const [filterBrand, setFilterBrand] = useState('Todas');

    const filteredProducts = useMemo(() => {
        return products.filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesCategory = filterCategory === 'Todas' || p.category === filterCategory;
            const matchesSubcategory = filterSubcategory === 'Todas' || p.subcategory === filterSubcategory;
            const matchesBrand = filterBrand === 'Todas' || p.brand === filterBrand;
            const isNotSelected = !selectedProducts.find(sp => sp.id === p.id);
            // Exclude the kit itself from being added to itself (recursion prevention)
            const isNotSelf = p.id !== params.id;
            return matchesSearch && matchesCategory && matchesSubcategory && matchesBrand && isNotSelected && isNotSelf;
        });
    }, [searchTerm, filterCategory, filterSubcategory, filterBrand, selectedProducts, products, params.id]);

    const kitTotalPrice = useMemo(() => {
        return selectedProducts.reduce((acc, p) => acc + (p.price * p.quantity), 0);
    }, [selectedProducts]);

    const kitTotalCost = useMemo(() => {
        return selectedProducts.reduce((acc, p) => acc + ((p.costPrice || 0) * p.quantity), 0);
    }, [selectedProducts]);

    const profit = kitData.price - kitTotalCost;
    const profitMargin = kitData.price > 0 ? (profit / kitData.price) * 100 : 0;
    const isAtLoss = kitData.price > 0 && kitData.price < kitTotalCost;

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
            alert('Por favor, informe o nome do kit.');
            return;
        }
        if (selectedProducts.length === 0) {
            alert('Adicione pelo menos um produto ao kit.');
            return;
        }

        try {
            await productService.update(params.id as string, {
                name: kitData.name,
                brand: kitData.brand,
                sku: kitData.sku,
                category: kitData.category as any,
                subcategory: kitData.subcategory,
                price: kitData.price,
                costPrice: kitTotalCost,
                description: kitData.description,
                // image: '', // Keep existing image if not changed
                stock: kitData.stock,
                minStock: kitData.minStock,
                status: kitData.status as any,
                active: true,
                kitItems: selectedProducts.map(p => ({ productId: p.id, quantity: p.quantity }))
            });
            alert('Kit atualizado com sucesso!');
            router.push(`/products/kits/${params.id}`);
        } catch (error) {
            console.error('Error updating kit:', error);
            alert('Erro ao atualizar kit.');
        }
    };

    if (loading) {
        return (
            <AppLayout>
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout>
            <div className="animate-fade-in">
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                        <button
                            onClick={() => router.back()}
                            className="icon-btn"
                            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: '10px', padding: '10px' }}
                        >
                            <ChevronLeft size={20} />
                        </button>
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <h1 style={{ fontSize: '24px', fontWeight: 800, letterSpacing: '-0.02em' }}>Editar Kit</h1>
                            </div>
                            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px' }}>Edite as informações e composição do kit</p>
                        </div>
                    </div>
                    <button
                        onClick={handleSave}
                        className="btn-add-product"
                        style={{ padding: '0.75rem 1.75rem', display: 'flex', alignItems: 'center', gap: '0.75rem', borderRadius: 'var(--radius)' }}
                    >
                        <Save size={18} /> Salvar Alterações
                    </button>
                </div>

                {/* Top Bar Fields */}
                <div className="card" style={{ marginBottom: '2rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem', alignItems: 'end' }}>
                        <div>
                            <label className="label" style={{ fontSize: '10px', marginBottom: '10px', fontWeight: 700 }}>NOME DO KIT <span style={{ color: 'var(--accent-red)' }}>*</span></label>
                            <input
                                className="input"
                                placeholder="Ex: Kit Cronograma Capilar Completo"
                                value={kitData.name}
                                onChange={(e) => setKitData({ ...kitData, name: e.target.value })}
                                style={{ width: '100%', borderRadius: 'var(--radius)' }}
                            />
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div style={{ display: 'flex', gap: '3rem', borderBottom: '1px solid var(--border)', marginBottom: '2.5rem' }}>
                    <button
                        onClick={() => setActiveTab('composicao')}
                        className={`tab-button ${activeTab === 'composicao' ? 'active' : ''}`}
                        style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', paddingBottom: '1.25rem', fontSize: '14px', fontWeight: 600 }}
                    >
                        <Layout size={18} /> Composição do Kit
                    </button>
                    <button
                        onClick={() => setActiveTab('precos')}
                        className={`tab-button ${activeTab === 'precos' ? 'active' : ''}`}
                        style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', paddingBottom: '1.25rem', fontSize: '14px', fontWeight: 600 }}
                    >
                        <TrendingUp size={18} /> Preços e Lucro
                    </button>
                    <button
                        onClick={() => setActiveTab('config')}
                        className={`tab-button ${activeTab === 'config' ? 'active' : ''}`}
                        style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', paddingBottom: '1.25rem', fontSize: '14px', fontWeight: 600 }}
                    >
                        <Settings size={18} /> Configurações
                    </button>
                </div>

                {/* Tab Content */}
                {activeTab === 'composicao' ? (
                    <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1fr', gap: '2.5rem' }}>
                        {/* Left: Product Selection */}
                        <div className="card">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', gap: '2rem' }}>
                                <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Adicionar Produtos ao Kit</h3>
                                <div className="search-wrapper" style={{ width: '300px', height: '38px' }}>
                                    <Search size={16} className="search-icon" style={{ color: 'var(--text-muted)' }} />
                                    <input
                                        className="search-input-field"
                                        placeholder="Buscar produtos..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        style={{ fontSize: '13px' }}
                                    />
                                </div>
                            </div>

                            {/* Filters */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
                                <CustomDropdown
                                    label="CATEGORIA"
                                    value={filterCategory}
                                    onChange={setFilterCategory}
                                    options={[
                                        { label: 'Todas', value: 'Todas' },
                                        ...uniqueCategories.map(c => ({ label: c, value: c }))
                                    ]}
                                />
                                <CustomDropdown
                                    label="SUBCATEGORIA"
                                    value={filterSubcategory}
                                    onChange={setFilterSubcategory}
                                    options={[
                                        { label: 'Todas', value: 'Todas' },
                                        ...uniqueSubcategories.map(s => ({ label: s, value: s }))
                                    ]}
                                />
                                <CustomDropdown
                                    label="MARCA"
                                    value={filterBrand}
                                    onChange={setFilterBrand}
                                    options={[
                                        { label: 'Todas', value: 'Todas' },
                                        ...uniqueBrands.map(b => ({ label: b, value: b }))
                                    ]}
                                />
                            </div>

                            {/* Product List */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                {filteredProducts.map(p => (
                                    <div key={p.id} style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        padding: '1rem 1.25rem',
                                        background: 'rgba(255,255,255,0.02)',
                                        borderRadius: 'var(--radius)',
                                        border: '1px solid rgba(255,255,255,0.05)',
                                        transition: 'all 0.2s'
                                    }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                                            <div style={{ width: '44px', height: '44px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border)', background: 'rgba(255,255,255,0.03)' }}>
                                                {p.image ? (
                                                    <img src={p.image} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                                                ) : (
                                                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                                        <ImageIcon size={20} />
                                                    </div>
                                                )}
                                            </div>
                                            <div>
                                                <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>{p.name}</p>
                                                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>{p.brand} • R$ {p.price.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleAddProduct(p)}
                                            className="btn-action-outline"
                                            style={{ fontSize: '12px', padding: '6px 14px', height: '34px', borderRadius: '8px' }}
                                        >
                                            <Plus size={14} /> Adicionar
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Right: Kit Items Summary */}
                        <div className="card" style={{ height: 'fit-content' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                                <h3 style={{ fontSize: '15px', fontWeight: 700 }}>Itens do Kit</h3>
                                <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>{selectedProducts.length} itens</span>
                            </div>

                            <div style={{
                                minHeight: '200px',
                                border: '2px dashed var(--border)',
                                borderRadius: 'var(--radius)',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: selectedProducts.length === 0 ? 'center' : 'flex-start',
                                padding: '1rem',
                                gap: '0.75rem',
                                marginBottom: '1.5rem',
                                background: 'rgba(255,255,255,0.01)'
                            }}>
                                {selectedProducts.length === 0 ? (
                                    <>
                                        <div style={{ padding: '16px', borderRadius: '16px', backgroundColor: 'rgba(255,255,255,0.03)', color: 'var(--text-muted)' }}>
                                            <Box size={32} />
                                        </div>
                                        <p style={{ color: 'var(--text-muted)', fontSize: '14px', fontWeight: 500 }}>O kit está vazio</p>
                                    </>
                                ) : (
                                    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                        {selectedProducts.map(p => (
                                            <div key={p.id} style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                padding: '0.75rem',
                                                background: 'rgba(255,255,255,0.02)',
                                                borderRadius: '12px',
                                                border: '1px solid rgba(255,255,255,0.05)',
                                                gap: '1rem'
                                            }}>
                                                {/* Product Image with Badge */}
                                                <div style={{ position: 'relative', width: '56px', height: '56px', flexShrink: 0 }}>
                                                    <div style={{ width: '100%', height: '100%', borderRadius: '10px', overflow: 'hidden', border: '1px solid var(--border)', background: 'rgba(255,255,255,0.03)' }}>
                                                        {p.image ? (
                                                            <img src={p.image} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                                                        ) : (
                                                            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                                                <ImageIcon size={24} />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div style={{
                                                        position: 'absolute',
                                                        bottom: '-4px',
                                                        right: '-4px',
                                                        width: '20px',
                                                        height: '20px',
                                                        background: '#000',
                                                        borderRadius: '6px',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        border: '1px solid var(--border)',
                                                        fontSize: '10px',
                                                        fontWeight: 800,
                                                        color: '#fff'
                                                    }}>
                                                        {p.brand.charAt(0)}
                                                    </div>
                                                </div>

                                                {/* Info */}
                                                <div style={{ flex: 1, minWidth: 0 }}>
                                                    <p style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                        {p.name}
                                                    </p>
                                                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                                                        Unit: R$ {p.price.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                    </p>
                                                </div>

                                                {/* Quantity & Actions */}
                                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(255,255,255,0.03)', padding: '4px 6px', borderRadius: '8px', border: '1px solid var(--border)' }}>
                                                        <button
                                                            onClick={() => handleUpdateQuantity(p.id, -1)}
                                                            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'color 0.2s' }}
                                                            onMouseEnter={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
                                                            onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
                                                        >
                                                            <Minus size={14} />
                                                        </button>
                                                        <span style={{ fontSize: '13px', fontWeight: 700, minWidth: '16px', textAlign: 'center', color: 'var(--text-primary)' }}>{p.quantity}</span>
                                                        <button
                                                            onClick={() => handleUpdateQuantity(p.id, 1)}
                                                            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'color 0.2s' }}
                                                            onMouseEnter={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
                                                            onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
                                                        >
                                                            <Plus size={14} />
                                                        </button>
                                                    </div>
                                                    <button
                                                        onClick={() => handleRemoveProduct(p.id)}
                                                        style={{ color: 'var(--accent-red)', background: 'none', border: 'none', cursor: 'pointer', padding: '4px', opacity: 0.6, transition: 'opacity 0.2s' }}
                                                        onMouseEnter={(e) => e.currentTarget.style.opacity = '1'}
                                                        onMouseLeave={(e) => e.currentTarget.style.opacity = '0.6'}
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.25rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                    <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 500 }}>Valor Total do Kit</span>
                                    <span style={{ fontSize: '22px', fontWeight: 800, color: 'var(--accent-green)', letterSpacing: '-0.02em' }}>
                                        R$ {kitTotalPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </span>
                                </div>
                                <p style={{ fontSize: '10px', color: 'var(--text-muted)', textAlign: 'right', letterSpacing: '0.02em' }}>Calculado com base na soma dos produtos</p>
                            </div>
                        </div>
                    </div>
                ) : activeTab === 'precos' ? (
                    <div className="animate-fade-in">
                        <div className="card">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                                <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Definição de Preços do Kit</h3>

                                {/* Compact Profitability Summary */}
                                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '0.75rem 1.25rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Lucro Estimado:</span>
                                        <span style={{ fontSize: '14px', fontWeight: 700, color: profit > 0 ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                                            R$ {profit.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                        </span>
                                    </div>
                                    <div style={{ width: '1px', height: '16px', background: 'var(--border)' }}></div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Margem:</span>
                                        <span style={{ fontSize: '14px', fontWeight: 700, color: profit > 0 ? '#3b82f6' : 'var(--accent-red)' }}>
                                            {profitMargin.toFixed(1)}%
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem' }}>
                                <div>
                                    <label className="label">Preço de Venda do Kit (R$) <span style={{ color: 'var(--accent-red)' }}>*</span></label>
                                    <div style={{ position: 'relative' }}>
                                        <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '14px' }}>R$</span>
                                        <input
                                            type="number"
                                            className="input"
                                            style={{ width: '100%', paddingLeft: '36px', borderRadius: 'var(--radius)', fontWeight: 700, color: isAtLoss ? 'var(--accent-red)' : 'var(--text-primary)', borderColor: isAtLoss ? 'var(--accent-red)' : 'var(--border)' }}
                                            value={kitData.price || ''}
                                            onChange={(e) => setKitData({ ...kitData, price: Number(e.target.value) })}
                                            placeholder="0,00"
                                        />
                                    </div>
                                    {isAtLoss && (
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '12px', color: 'var(--accent-red)' }}>
                                            <AlertCircle size={14} />
                                            <span style={{ fontSize: '11px', fontWeight: 600 }}>Preço abaixo do custo total!</span>
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <label className="label">Soma dos Produtos (R$)</label>
                                    <div style={{ position: 'relative' }}>
                                        <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '14px' }}>R$</span>
                                        <input
                                            className="input"
                                            readOnly
                                            style={{ width: '100%', paddingLeft: '36px', borderRadius: 'var(--radius)', background: 'rgba(255,255,255,0.02)', color: 'var(--text-muted)' }}
                                            value={kitTotalPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="label">Custo Total Estimado (R$)</label>
                                    <div style={{ position: 'relative' }}>
                                        <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '14px' }}>R$</span>
                                        <input
                                            className="input"
                                            readOnly
                                            style={{ width: '100%', paddingLeft: '36px', borderRadius: 'var(--radius)', background: 'rgba(255,255,255,0.02)', color: 'var(--text-muted)' }}
                                            value={kitTotalCost.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div style={{ marginTop: '2.5rem' }}>
                                <div style={{ padding: '1rem', background: 'rgba(59, 130, 246, 0.05)', borderRadius: '10px', border: '1px solid rgba(59, 130, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <div style={{ padding: '8px', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '8px', color: '#3b82f6' }}>
                                            <DollarSign size={16} />
                                        </div>
                                        <div>
                                            <h4 style={{ fontSize: '12px', fontWeight: 700, color: '#3b82f6', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '2px' }}>
                                                Sugestão de Preço (30% Margem)
                                            </h4>
                                            <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                                                Baseado no custo total dos produtos
                                            </p>
                                        </div>
                                    </div>
                                    <strong style={{ fontSize: '18px', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
                                        R$ {(kitTotalCost / 0.7).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </strong>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="card animate-fade-in">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
                            <Box size={20} style={{ color: 'var(--text-muted)' }} />
                            <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Informações Básicas</h3>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
                                <CustomDropdown
                                    label="MARCA"
                                    value={kitData.brand}
                                    onChange={(val) => setKitData({ ...kitData, brand: val })}
                                    options={selectedProductBrands.length > 0 ? selectedProductBrands.map(b => ({ label: b, value: b })) : [{ label: 'Selecione produtos...', value: '' }]}
                                />
                                <CustomDropdown
                                    label="CATEGORIA *"
                                    value={kitData.category}
                                    onChange={(val) => setKitData({ ...kitData, category: val })}
                                    options={[
                                        { label: 'Kits', value: 'Kits' },
                                        ...uniqueCategories.map(c => ({ label: c, value: c }))
                                    ]}
                                />
                                <CustomDropdown
                                    label="SUBCATEGORIA *"
                                    value={kitData.subcategory}
                                    onChange={(val) => setKitData({ ...kitData, subcategory: val })}
                                    options={[
                                        { label: 'Capilar', value: 'Capilar' },
                                        ...uniqueSubcategories.map(s => ({ label: s, value: s }))
                                    ]}
                                />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                                <div>
                                    <label className="label" style={{ fontSize: '10px', fontWeight: 700, marginBottom: '10px', display: 'block' }}>ESTOQUE ATUAL</label>
                                    <input
                                        type="number"
                                        className="input"
                                        style={{ width: '100%', borderRadius: 'var(--radius)' }}
                                        value={kitData.stock}
                                        onChange={(e) => setKitData({ ...kitData, stock: Number(e.target.value) })}
                                    />
                                </div>
                                <div>
                                    <label className="label" style={{ fontSize: '10px', fontWeight: 700, marginBottom: '10px', display: 'block' }}>ESTOQUE MÍNIMO</label>
                                    <input
                                        type="number"
                                        className="input"
                                        style={{ width: '100%', borderRadius: 'var(--radius)' }}
                                        value={kitData.minStock}
                                        onChange={(e) => setKitData({ ...kitData, minStock: Number(e.target.value) })}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="label" style={{ fontSize: '10px', fontWeight: 700, marginBottom: '10px', display: 'block' }}>DESCRIÇÃO</label>
                                <textarea
                                    className="input"
                                    style={{ width: '100%', minHeight: '140px', resize: 'vertical', paddingTop: '12px', borderRadius: 'var(--radius)' }}
                                    value={kitData.description}
                                    onChange={(e) => setKitData({ ...kitData, description: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
