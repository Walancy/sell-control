"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AppLayout } from '@/components/layout/AppLayout';
import { productService } from '@/lib/services/productService';
import { Product } from '@/lib/types';
import {
    ChevronLeft,
    TrendingUp,
    DollarSign,
    BarChart3,
    Image as ImageIcon,
    Save,
    Settings,
    Layout,
    Plus,
    Check,
    ArrowUpRight,
    Wallet,
    PieChart,
    Pencil,
    FileText
} from 'lucide-react';
import { CustomDropdown } from '@/components/ui/CustomDropdown';

export default function ProductDetailsClientPage() {
    const { id } = useParams();
    const router = useRouter();
    const [product, setProduct] = useState<Product | null>(null);
    const [activeTab, setActiveTab] = useState<'precos' | 'config' | 'fiscal'>('config');
    const [kpiPeriod, setKpiPeriod] = useState('30');
    const [isHovered, setIsHovered] = useState(false);
    const [taxes, setTaxes] = useState({
        icms: 0,
        ipi: 0,
        pis: 0,
        cofins: 0,
        others: 0
    });
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setProduct(prev => prev ? { ...prev, image: reader.result as string } : null);
            };
            reader.readAsDataURL(file);
        }
    };

    const [brands, setBrands] = useState<{ id: string; name: string }[]>([]);

    useEffect(() => {
        async function loadBrands() {
            try {
                const { brandService } = await import('@/lib/services/brandService');
                const data = await brandService.getAll();
                setBrands(data);
            } catch (error) {
                console.error('Erro ao carregar marcas:', error);
            }
        }
        loadBrands();
    }, []);

    const handleCreateBrand = async () => {
        const name = prompt('Nome da nova marca:');
        if (name) {
            try {
                const { brandService } = await import('@/lib/services/brandService');
                const newBrand = await brandService.create({
                    name,
                    status: 'Ativo',
                    productCount: 0,
                    totalSales: 0,
                    revenue: 0,
                    growth: 0
                });
                setBrands(prev => [...prev, newBrand]);
                setProduct(prev => prev ? { ...prev, brand: newBrand.name } : null);
            } catch (error) {
                console.error('Erro ao criar marca:', error);
                alert('Erro ao criar marca.');
            }
        }
    };

    useEffect(() => {
        async function loadProduct() {
            if (typeof id === 'string') {
                try {
                    const data = await productService.getById(id);
                    setProduct(data);
                } catch (error) {
                    console.error('Error loading product:', error);
                    // alert('Erro ao carregar produto.');
                }
            }
        }
        loadProduct();
    }, [id]);

    const handleSave = async () => {
        if (!product) return;
        try {
            await productService.update(product.id, product);
            alert('Produto atualizado com sucesso!');
            router.push('/products');
        } catch (error) {
            console.error('Error updating product:', error);
            alert('Erro ao atualizar produto.');
        }
    };

    if (!product) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', color: 'var(--text-muted)' }}>Carregando...</div>;

    return (
        <AppLayout>
            <div className="product-details-page">
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
                    <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                        <button
                            onClick={() => router.back()}
                            style={{
                                background: 'transparent',
                                border: 'none',
                                color: 'var(--text-muted)',
                                cursor: 'pointer',
                                padding: '4px'
                            }}
                        >
                            <ChevronLeft size={24} />
                        </button>
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
                                <h1 style={{ fontSize: '28px', fontWeight: 700, letterSpacing: '-0.02em' }}>{product.name}</h1>
                                <span style={{
                                    backgroundColor: product.status === 'Disponível' ? 'rgba(34, 197, 94, 0.1)' :
                                        product.status === 'Baixo estoque' ? 'rgba(245, 158, 11, 0.1)' :
                                            product.status === 'Esgotado' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(102, 102, 102, 0.1)',
                                    color: product.status === 'Disponível' ? 'var(--accent-green)' :
                                        product.status === 'Baixo estoque' ? '#f59e0b' :
                                            product.status === 'Esgotado' ? 'var(--accent-red)' : 'var(--text-muted)',
                                    padding: '2px 8px',
                                    borderRadius: '12px',
                                    fontSize: '11px',
                                    fontWeight: 700
                                }}>
                                    {product.status}
                                </span>
                            </div>
                            <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
                                SKU: {product.sku} • {product.category}
                            </p>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            background: 'rgba(255,255,255,0.03)',
                            padding: '6px 12px',
                            borderRadius: '20px',
                            border: '1px solid var(--border)',
                            marginRight: '0.5rem'
                        }}>
                            <span style={{ fontSize: '12px', fontWeight: 600, color: product.active ? 'var(--accent-green)' : 'var(--text-muted)' }}>
                                {product.active ? 'Habilitado' : 'Desabilitado'}
                            </span>
                            <button
                                onClick={() => setProduct(prev => prev ? { ...prev, active: !prev.active } : null)}
                                style={{
                                    width: '36px',
                                    height: '20px',
                                    borderRadius: '10px',
                                    background: product.active ? 'var(--accent-green)' : 'var(--border)',
                                    border: 'none',
                                    position: 'relative',
                                    cursor: 'pointer',
                                    transition: 'all 0.3s ease'
                                }}
                            >
                                <div style={{
                                    width: '14px',
                                    height: '14px',
                                    borderRadius: '50%',
                                    background: 'white',
                                    position: 'absolute',
                                    top: '3px',
                                    left: product.active ? '19px' : '3px',
                                    transition: 'all 0.3s ease'
                                }} />
                            </button>
                        </div>
                        <button onClick={handleSave} className="btn-add-product" style={{ padding: '0.625rem 1.25rem', fontSize: '14px' }}>
                            <Save size={18} /> Salvar Alterações
                        </button>
                    </div>
                </div>

                {/* Product KPIs */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)' }}>Desempenho do Produto</h2>
                    <div style={{ width: '160px' }}>
                        <CustomDropdown
                            value={kpiPeriod}
                            onChange={setKpiPeriod}
                            options={[
                                { label: 'Últimos 7 dias', value: '7' },
                                { label: 'Últimos 30 dias', value: '30' },
                                { label: 'Últimos 90 dias', value: '90' },
                                { label: 'Todo o período', value: 'all' }
                            ]}
                        />
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
                    <div className="card stat-card-premium" style={{ padding: '1rem 1.25rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)', position: 'relative', overflow: 'hidden' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <p className="label" style={{ margin: 0, fontSize: '10px', letterSpacing: '0.05em' }}>VENDAS ({kpiPeriod === 'all' ? 'TOTAL' : `${kpiPeriod}D`})</p>
                            <BarChart3 size={14} color="var(--text-muted)" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                            <h2 style={{ fontSize: '20px', fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>{product.sales30d}</h2>
                            <span style={{ fontSize: '11px', color: 'var(--accent-green)', fontWeight: 600, display: 'flex', alignItems: 'center' }}>
                                <ArrowUpRight size={10} /> 12%
                            </span>
                        </div>
                    </div>

                    <div className="card stat-card-premium" style={{ padding: '1rem 1.25rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)', position: 'relative', overflow: 'hidden' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <p className="label" style={{ margin: 0, fontSize: '10px', letterSpacing: '0.05em' }}>FATURAMENTO</p>
                            <Wallet size={14} color="var(--text-muted)" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                            <h2 style={{ fontSize: '20px', fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>R$ {(product.sales30d * product.price).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h2>
                            <span style={{ fontSize: '11px', color: 'var(--accent-green)', fontWeight: 600, display: 'flex', alignItems: 'center' }}>
                                <ArrowUpRight size={10} /> 8.5%
                            </span>
                        </div>
                    </div>

                    <div className="card stat-card-premium" style={{ padding: '1rem 1.25rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)', position: 'relative', overflow: 'hidden' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <p className="label" style={{ margin: 0, fontSize: '10px', letterSpacing: '0.05em' }}>LUCRO ESTIMADO</p>
                            <PieChart size={14} color="var(--text-muted)" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                            <h2 style={{ fontSize: '20px', fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>R$ {(product.sales30d * product.price * 0.15).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h2>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>15% margem</span>
                        </div>
                    </div>
                </div>

                {/* Status Bar Card */}
                <div className="card" style={{
                    backgroundColor: 'var(--card-bg)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '1.25rem 2rem',
                    marginBottom: '2.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '2.5rem'
                }}>
                    <div style={{ position: 'relative', flex: '0 0 64px', height: '64px' }}>
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleImageUpload}
                            accept="image/*"
                            style={{ display: 'none' }}
                        />
                        <div
                            onClick={() => fileInputRef.current?.click()}
                            onMouseEnter={() => setIsHovered(true)}
                            onMouseLeave={() => setIsHovered(false)}
                            style={{
                                width: '64px',
                                height: '64px',
                                borderRadius: '12px',
                                overflow: 'hidden',
                                border: '1px solid var(--border)',
                                cursor: 'pointer',
                                position: 'relative',
                                backgroundColor: 'rgba(255,255,255,0.02)'
                            }}
                        >
                            {product.image ? (
                                <img src={product.image} alt={product.name} style={{ maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto', objectFit: 'contain' }} />
                            ) : (
                                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                    <ImageIcon size={24} />
                                </div>
                            )}
                            <div style={{
                                position: 'absolute',
                                inset: 0,
                                backgroundColor: 'rgba(0,0,0,0.4)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                opacity: isHovered ? 1 : 0,
                                transition: 'opacity 0.2s',
                                color: 'white'
                            }} className="image-hover-overlay">
                                <Pencil size={16} />
                            </div>
                        </div>
                    </div>

                    <div style={{ flex: 1, display: 'flex', gap: '1.5rem' }}>
                        <div style={{ flex: 1 }}>
                            <label className="label" style={{ display: 'block', marginBottom: '0.75rem' }}>SKU</label>
                            <input
                                className="input"
                                value={product.sku || ''}
                                onChange={(e) => setProduct(prev => prev ? { ...prev, sku: e.target.value } : null)}
                                style={{ width: '100%', background: 'transparent', borderRadius: 'var(--radius)' }}
                            />
                        </div>
                        <div style={{ flex: 1 }}>
                            <label className="label" style={{ display: 'block', marginBottom: '0.75rem' }}>Estoque</label>
                            <input
                                className="input"
                                value={product.stock || 0}
                                onChange={(e) => {
                                    const newStock = parseInt(e.target.value) || 0;
                                    const minStock = product.minStock || 10;
                                    let newStatus: 'Disponível' | 'Baixo estoque' | 'Esgotado' = 'Disponível';

                                    if (newStock === 0) newStatus = 'Esgotado';
                                    else if (newStock < minStock) newStatus = 'Baixo estoque';

                                    setProduct(prev => prev ? { ...prev, stock: newStock, status: newStatus } : null);
                                }}
                                style={{ width: '100%', background: 'transparent', borderRadius: 'var(--radius)' }}
                            />
                        </div>
                        <div style={{ flex: 1 }}>
                            <label className="label" style={{ display: 'block', marginBottom: '0.75rem' }}>Mínimo</label>
                            <input
                                className="input"
                                value={product.minStock || 0}
                                onChange={(e) => {
                                    const newMinStock = parseInt(e.target.value) || 0;
                                    const stock = product.stock;
                                    let newStatus: 'Disponível' | 'Baixo estoque' | 'Esgotado' = 'Disponível';

                                    if (stock === 0) newStatus = 'Esgotado';
                                    else if (stock < newMinStock) newStatus = 'Baixo estoque';

                                    setProduct(prev => prev ? { ...prev, minStock: newMinStock, status: newStatus } : null);
                                }}
                                style={{ width: '100%', background: 'transparent', borderRadius: 'var(--radius)' }}
                            />
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="tabs" style={{ display: 'flex', gap: '2.5rem', borderBottom: '1px solid var(--border)', marginBottom: '2.5rem' }}>
                    <button onClick={() => setActiveTab('config')} className={`tab-button ${activeTab === 'config' ? 'active' : ''}`} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Settings size={18} /> Configurações
                    </button>
                    <button onClick={() => setActiveTab('precos')} className={`tab-button ${activeTab === 'precos' ? 'active' : ''}`} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <DollarSign size={18} /> Preços e Lucro
                    </button>
                    <button onClick={() => setActiveTab('fiscal')} className={`tab-button ${activeTab === 'fiscal' ? 'active' : ''}`} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <FileText size={18} /> Dados Fiscais
                    </button>
                </div>

                {/* Tab Content */}
                <div className="tab-content">

                    {activeTab === 'precos' && (
                        <div className="animate-fade-in">
                            <div className="card">
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                                    <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Definição de Preços</h3>

                                    {/* Compact Profitability Summary */}
                                    <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '0.75rem 1.25rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Lucro Líquido:</span>
                                            <span style={{ fontSize: '14px', fontWeight: 700, color: (product.price - ((product.costPrice || 0) + (product.price * (taxes.icms + taxes.ipi + taxes.pis + taxes.cofins) / 100) + taxes.others)) > 0 ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                                                R$ {(product.price - ((product.costPrice || 0) + (product.price * (taxes.icms + taxes.ipi + taxes.pis + taxes.cofins) / 100) + taxes.others)).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                            </span>
                                        </div>
                                        <div style={{ width: '1px', height: '16px', background: 'var(--border)' }}></div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Margem:</span>
                                            <span style={{ fontSize: '14px', fontWeight: 700, color: '#3b82f6' }}>
                                                {product.price > 0 ? ((product.price - ((product.costPrice || 0) + (product.price * (taxes.icms + taxes.ipi + taxes.pis + taxes.cofins) / 100) + taxes.others)) / product.price * 100).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : '0'}%
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem' }}>
                                    <div>
                                        <label className="label">Preço Atual (R$)</label>
                                        <div style={{ position: 'relative' }}>
                                            <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '14px' }}>R$</span>
                                            <input className="input" value={product.price || 0} onChange={(e) => setProduct(prev => prev ? { ...prev, price: parseFloat(e.target.value) || 0 } : null)} style={{ width: '100%', paddingLeft: '36px', borderRadius: 'var(--radius)' }} />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="label">Custo do Produto</label>
                                        <div style={{ position: 'relative' }}>
                                            <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '14px' }}>R$</span>
                                            <input
                                                className="input"
                                                type="number"
                                                value={product.costPrice || ''}
                                                onChange={(e) => setProduct(prev => prev ? { ...prev, costPrice: parseFloat(e.target.value) || 0 } : null)}
                                                placeholder="0,00"
                                                style={{ width: '100%', paddingLeft: '36px', borderRadius: 'var(--radius)' }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="card" style={{ marginTop: '1.5rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                                    <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Custos Adicionais & Taxas</h3>

                                    {/* Compact Taxes Summary */}
                                    <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '0.75rem 1.25rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Impostos:</span>
                                            <span style={{ fontSize: '14px', fontWeight: 700 }}>
                                                {(taxes.icms + taxes.ipi + taxes.pis + taxes.cofins).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}%
                                            </span>
                                        </div>
                                        <div style={{ width: '1px', height: '16px', background: 'var(--border)' }}></div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Valor Total:</span>
                                            <span style={{ fontSize: '14px', fontWeight: 700 }}>
                                                R$ {(product.price * (taxes.icms + taxes.ipi + taxes.pis + taxes.cofins) / 100 + taxes.others).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '1.5rem' }}>
                                    <div>
                                        <label className="label">ICMS (%)</label>
                                        <input
                                            className="input"
                                            type="number"
                                            value={taxes.icms || ''}
                                            onChange={(e) => setTaxes(prev => ({ ...prev, icms: parseFloat(e.target.value) || 0 }))}
                                            placeholder="0"
                                            style={{ width: '100%', borderRadius: 'var(--radius)' }}
                                        />
                                    </div>
                                    <div>
                                        <label className="label">IPI (%)</label>
                                        <input
                                            className="input"
                                            type="number"
                                            value={taxes.ipi || ''}
                                            onChange={(e) => setTaxes(prev => ({ ...prev, ipi: parseFloat(e.target.value) || 0 }))}
                                            placeholder="0"
                                            style={{ width: '100%', borderRadius: 'var(--radius)' }}
                                        />
                                    </div>
                                    <div>
                                        <label className="label">PIS (%)</label>
                                        <input
                                            className="input"
                                            type="number"
                                            value={taxes.pis || ''}
                                            onChange={(e) => setTaxes(prev => ({ ...prev, pis: parseFloat(e.target.value) || 0 }))}
                                            placeholder="0"
                                            style={{ width: '100%', borderRadius: 'var(--radius)' }}
                                        />
                                    </div>
                                    <div>
                                        <label className="label">COFINS (%)</label>
                                        <input
                                            className="input"
                                            type="number"
                                            value={taxes.cofins || ''}
                                            onChange={(e) => setTaxes(prev => ({ ...prev, cofins: parseFloat(e.target.value) || 0 }))}
                                            placeholder="0"
                                            style={{ width: '100%', borderRadius: 'var(--radius)' }}
                                        />
                                    </div>
                                    <div>
                                        <label className="label">Outros (R$)</label>
                                        <div style={{ position: 'relative' }}>
                                            <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '12px' }}>R$</span>
                                            <input
                                                className="input"
                                                type="number"
                                                value={taxes.others || ''}
                                                onChange={(e) => setTaxes(prev => ({ ...prev, others: parseFloat(e.target.value) || 0 }))}
                                                placeholder="0"
                                                style={{ width: '100%', paddingLeft: '30px', borderRadius: 'var(--radius)' }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'config' && (
                        <div className="animate-fade-in">
                            <div className="card">
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2.5rem' }}>
                                    <div style={{ color: 'var(--text-muted)' }}><Settings size={20} /></div>
                                    <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Informações Básicas</h3>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                                    <div>
                                        <label className="label">Nome do Produto</label>
                                        <input
                                            className="input"
                                            value={product.name || ''}
                                            onChange={(e) => setProduct(prev => prev ? { ...prev, name: e.target.value } : null)}
                                            style={{ width: '100%' }}
                                        />
                                    </div>

                                    <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
                                        <div style={{ flex: 1 }}>
                                            <CustomDropdown
                                                label="Marca"
                                                value={product.brand}
                                                onChange={(val) => setProduct(prev => prev ? { ...prev, brand: val } : null)}
                                                options={brands.map(b => ({ label: b.name, value: b.name }))}
                                            />
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <CustomDropdown
                                                label="Categoria"
                                                value={product.category}
                                                onChange={(val) => setProduct(prev => prev ? { ...prev, category: val as any } : null)}
                                                options={[
                                                    { label: 'Cabelos', value: 'Cabelos' },
                                                    { label: 'Elétricos', value: 'Elétricos' },
                                                    { label: 'Móveis', value: 'Móveis' },
                                                    { label: 'Linhas', value: 'Linhas' }
                                                ]}
                                            />
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <CustomDropdown
                                                label="Subcategoria"
                                                value={product.subcategory}
                                                onChange={(val) => setProduct(prev => prev ? { ...prev, subcategory: val } : null)}
                                                searchable={true}
                                                options={[
                                                    // Cabelos
                                                    { label: 'Matizadores', value: 'Matizadores' },
                                                    { label: 'Progressivas', value: 'Progressivas' },
                                                    { label: 'Tratamentos', value: 'Tratamentos' },
                                                    { label: 'Lavatório', value: 'Lavatório' },
                                                    { label: 'Home Care', value: 'Home Care' },
                                                    { label: 'Finalizadores', value: 'Finalizadores' },
                                                    { label: 'Shampoos', value: 'Shampoos' },
                                                    { label: 'Condicionadores', value: 'Condicionadores' },
                                                    { label: 'Máscaras', value: 'Máscaras' },
                                                    { label: 'Coloração', value: 'Coloração' },
                                                    { label: 'Tonalizante', value: 'Tonalizante' },
                                                    { label: 'Descolorantes', value: 'Descolorantes' },
                                                    { label: 'Tônicos', value: 'Tônicos' },
                                                    { label: 'Ampolas', value: 'Ampolas' },
                                                    { label: 'Óleos Capilares', value: 'Óleos Capilares' },
                                                    // Elétricos
                                                    { label: 'Secadores', value: 'Secadores' },
                                                    { label: 'Pranchas', value: 'Pranchas' },
                                                    { label: 'Babyliss', value: 'Babyliss' },
                                                    { label: 'Modeladores', value: 'Modeladores' },
                                                    { label: 'Chapinhas', value: 'Chapinhas' },
                                                    { label: 'Escovas Rotativas', value: 'Escovas Rotativas' },
                                                    { label: 'Difusores', value: 'Difusores' },
                                                    // Móveis
                                                    { label: 'Cadeiras', value: 'Cadeiras' },
                                                    { label: 'Lavatórios', value: 'Lavatórios' },
                                                    { label: 'Espelhos', value: 'Espelhos' },
                                                    { label: 'Carrinhos', value: 'Carrinhos' },
                                                    { label: 'Bancadas', value: 'Bancadas' },
                                                    { label: 'Poltronas', value: 'Poltronas' },
                                                    { label: 'Armários', value: 'Armários' },
                                                    // Linhas
                                                    { label: 'Esmaltes', value: 'Esmaltes' },
                                                    { label: 'Bases', value: 'Bases' },
                                                    { label: 'Removedores', value: 'Removedores' },
                                                    { label: 'Alicates', value: 'Alicates' },
                                                    { label: 'Lixas', value: 'Lixas' },
                                                    { label: 'Palitos', value: 'Palitos' },
                                                    { label: 'Adesivos', value: 'Adesivos' },
                                                    { label: 'Gel', value: 'Gel' },
                                                    { label: 'Acrílico', value: 'Acrílico' }
                                                ]}
                                            />
                                        </div>
                                        {product.category === 'Cabelos' && (product.subcategory === 'Coloração' || product.subcategory === 'Tonalizante') && (
                                            <div className="animate-fade-in" style={{ width: '140px' }}>
                                                <label className="label">Numeração</label>
                                                <input
                                                    className="input"
                                                    value={product.coloration || ''}
                                                    onChange={(e) => setProduct(prev => prev ? { ...prev, coloration: e.target.value } : null)}
                                                    placeholder="Ex: 7.1"
                                                    style={{ width: '100%' }}
                                                />
                                            </div>
                                        )}
                                    </div>

                                    <div>
                                        <label className="label">Descrição</label>
                                        <textarea className="input" defaultValue={product.description} style={{ width: '100%', minHeight: '120px', resize: 'vertical' }} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'fiscal' && (
                        <div className="animate-fade-in">
                            <div className="card" style={{ padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                                    <div style={{ color: 'var(--text-muted)' }}><FileText size={20} /></div>
                                    <div style={{ flex: 1 }}>
                                        <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Informações Fiscais</h3>
                                        <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>Dados necessários para emissão de Nota Fiscal Eletrônica (NF-e)</p>
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem' }}>
                                    <div>
                                        <label className="label">NCM (Nomenclatura Comum do Mercosul)</label>
                                        <input
                                            className="input"
                                            value={product.ncm || ''}
                                            onChange={(e) => {
                                                const value = e.target.value.replace(/\D/g, '').slice(0, 8);
                                                setProduct(prev => prev ? { ...prev, ncm: value } : null);
                                            }}
                                            placeholder="00000000"
                                            maxLength={8}
                                            style={{ width: '100%', fontSize: '14px', fontFamily: 'monospace' }}
                                        />
                                        <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--text-muted)' }}></span>
                                            Código de 8 dígitos numéricos
                                        </p>
                                    </div>

                                    <div>
                                        <label className="label">CFOP (Código Fiscal de Operações)</label>
                                        <CustomDropdown
                                            value={product.cfop || '5102'}
                                            onChange={(val) => setProduct(prev => prev ? { ...prev, cfop: val } : null)}
                                            options={[
                                                { label: '5102 - Venda dentro do estado', value: '5102' },
                                                { label: '6102 - Venda fora do estado', value: '6102' },
                                                { label: '5405 - Venda de bem do ativo (dentro)', value: '5405' },
                                                { label: '6404 - Venda de bem do ativo (fora)', value: '6404' }
                                            ]}
                                        />
                                        <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--accent-blue)' }}></span>
                                            Padrão: 5102 (venda dentro do estado)
                                        </p>
                                    </div>

                                    <div>
                                        <label className="label">Unidade de Medida</label>
                                        <CustomDropdown
                                            value={product.unit || 'UN'}
                                            onChange={(val) => setProduct(prev => prev ? { ...prev, unit: val } : null)}
                                            options={[
                                                { label: 'UN - Unidade', value: 'UN' },
                                                { label: 'KG - Quilograma', value: 'KG' },
                                                { label: 'G - Grama', value: 'G' },
                                                { label: 'L - Litro', value: 'L' },
                                                { label: 'ML - Mililitro', value: 'ML' },
                                                { label: 'M - Metro', value: 'M' },
                                                { label: 'CM - Centímetro', value: 'CM' },
                                                { label: 'CX - Caixa', value: 'CX' },
                                                { label: 'PC - Peça', value: 'PC' }
                                            ]}
                                        />
                                        <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--text-muted)' }}></span>
                                            Como o produto é comercializado
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Card informativo */}
                            <div className="card" style={{ padding: '1.25rem', borderRadius: '12px', border: '1px solid rgba(59, 130, 246, 0.2)', background: 'rgba(59, 130, 246, 0.05)', marginTop: '1.5rem' }}>
                                <div style={{ display: 'flex', gap: '1rem' }}>
                                    <div style={{ color: 'var(--accent-blue)', paddingTop: '2px' }}>
                                        <FileText size={18} />
                                    </div>
                                    <div>
                                        <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--accent-blue)', marginBottom: '6px' }}>Sobre os dados fiscais</h4>
                                        <ul style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.6', paddingLeft: '1.25rem', margin: 0 }}>
                                            <li style={{ marginBottom: '4px' }}><strong>NCM:</strong> Consulte a tabela NCM oficial da Receita Federal para encontrar o código correto do seu produto</li>
                                            <li style={{ marginBottom: '4px' }}><strong>CFOP:</strong> O código 5102 é usado para vendas dentro do estado. Para vendas interestaduais, use 6102</li>
                                            <li><strong>Unidade:</strong> Defina como o produto é vendido (unidade, kg, litro, etc.)</li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
