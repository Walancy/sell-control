"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useRouter, useParams } from 'next/navigation';
import {
    ChevronLeft,
    Plus,
    Search,
    Package,
    BarChart3,
    DollarSign,
    ArrowUpRight,
    Box,
    Eye,
    EyeOff,
    Trash2,
    ExternalLink,
    Wallet,
    PieChart,
    ArrowUpDown,
    ArrowUp,
    ArrowDown,
    Pencil,
    Copy,
    ShoppingCart,
    AlertCircle,
    AlertTriangle,
    MoreVertical,
    Tag,
    X,
    Upload,
    Download
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { CustomDropdown } from '@/components/ui/CustomDropdown';
import { brandService } from '@/lib/services/brandService';
import { productService } from '@/lib/services/productService';
import { Brand, Product } from '@/lib/types';
import { Modal } from '@/components/ui/Modal';
import { ProductForm } from '@/components/products/ProductForm';
import { LoadingBar } from '@/components/ui/LoadingBar';

type SortConfig = {
    key: keyof Product | '';
    direction: 'asc' | 'desc';
};

export default function BrandDetailsClientPage() {
    const router = useRouter();
    const params = useParams();
    const brandId = params.id as string;

    const [brand, setBrand] = useState<Brand | null>(null);
    const [brandProducts, setBrandProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [sortConfig, setSortConfig] = useState<SortConfig>({ key: '', direction: 'asc' });

    // Filters
    const [activeTab, setActiveTab] = useState<'active' | 'hidden'>('active');
    const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
    const [selectedSubcategories, setSelectedSubcategories] = useState<string[]>([]);
    const [selectedColorations, setSelectedColorations] = useState<string[]>([]);
    const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
    const [kpiPeriod, setKpiPeriod] = useState('30');

    // Menu Portal State
    const [activeMenu, setActiveMenu] = useState<{ id: string; top: number; left: number } | null>(null);
    const [mounted, setMounted] = useState(false);

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [duplicatingProduct, setDuplicatingProduct] = useState<Product | null>(null);

    // Bulk Action States
    const [isPriceAdjustmentOpen, setIsPriceAdjustmentOpen] = useState(false);
    const [isStockAdjustmentOpen, setIsStockAdjustmentOpen] = useState(false);

    useEffect(() => {
        setMounted(true);
        loadBrandData();
    }, [brandId]);

    // Close menu when clicking outside
    useEffect(() => {
        if (!activeMenu) return;

        const handleClickOutside = () => setActiveMenu(null);
        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, [activeMenu]);

    const loadBrandData = async () => {
        try {
            setIsLoading(true);
            const brandData = await brandService.getById(brandId);
            setBrand(brandData);

            if (brandData) {
                const productsData = await productService.getByBrand(brandData.name);
                setBrandProducts(productsData);
            }
        } catch (error) {
            console.error('Error loading brand data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreate = async (data: Omit<Product, 'id'> | Omit<Product, 'id'>[]) => {
        try {
            if (Array.isArray(data)) {
                await Promise.all(data.map(product => productService.create(product)));
            } else {
                await productService.create(data);
            }
            await loadBrandData();
            setIsModalOpen(false);
            setDuplicatingProduct(null);
        } catch (error) {
            console.error('Error creating product:', error);
            alert('Erro ao criar produto.');
        }
    };

    const handleUpdate = async (data: Omit<Product, 'id'> | Omit<Product, 'id'>[]) => {
        if (!editingProduct) return;

        if (Array.isArray(data)) {
            console.warn('Batch update not supported yet');
            return;
        }

        try {
            await productService.update(editingProduct.id, data);
            await loadBrandData();
            setIsModalOpen(false);
            setEditingProduct(null);
        } catch (error) {
            console.error('Error updating product:', error);
            alert('Erro ao atualizar produto.');
        }
    };

    const handleSort = (key: keyof Product) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const renderSortIcon = (key: keyof Product) => {
        if (sortConfig.key !== key) return <ArrowUpDown size={12} color="var(--text-muted)" />;
        return sortConfig.direction === 'asc'
            ? <ArrowUp size={12} color="var(--accent-blue)" />
            : <ArrowDown size={12} color="var(--accent-blue)" />;
    };

    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setSelectedIds(new Set(filteredProducts.map(p => p.id)));
        } else {
            setSelectedIds(new Set());
        }
    };

    const handleSelectProduct = (id: string) => {
        const newSelected = new Set(selectedIds);
        if (newSelected.has(id)) {
            newSelected.delete(id);
        } else {
            newSelected.add(id);
        }
        setSelectedIds(newSelected);
    };

    const removeFilter = (type: 'category' | 'subcategory' | 'coloration' | 'status', value: string) => {
        switch (type) {
            case 'category': setSelectedCategories(prev => prev.filter(v => v !== value)); break;
            case 'subcategory': setSelectedSubcategories(prev => prev.filter(v => v !== value)); break;
            case 'coloration': setSelectedColorations(prev => prev.filter(v => v !== value)); break;
            case 'status': setSelectedStatuses(prev => prev.filter(v => v !== value)); break;
        }
    };

    const toggleProductActive = async (product: Product) => {
        try {
            const nextState = product.active === false;
            await productService.update(product.id, { active: nextState });

            // Optimistic update
            setBrandProducts(prev => prev.map(p =>
                p.id === product.id ? { ...p, active: nextState } : p
            ));
        } catch (error) {
            console.error('Error toggling product status:', error);
            alert('Erro ao alterar status do produto.');
        }
    };

    const handleBulkVisibilityToggle = async () => {
        if (selectedIds.size === 0) return;
        const action = activeTab === 'active' ? 'ocultar' : 'exibir';
        if (confirm(`Deseja ${action} ${selectedIds.size} produtos selecionados?`)) {
            try {
                setIsLoading(true);
                const newActiveStatus = activeTab === 'hidden';

                await Promise.all(Array.from(selectedIds).map(id => productService.update(id, { active: newActiveStatus })));

                await loadBrandData();
                setSelectedIds(new Set());
                alert(`Produtos ${action === 'ocultar' ? 'ocultados' : 'exibidos'} com sucesso!`);
            } catch (error) {
                console.error(`Error toggling visibility:`, error);
                alert(`Erro ao ${action} produtos.`);
            } finally {
                setIsLoading(false);
            }
        }
    };

    const handleBulkDelete = async () => {
        if (selectedIds.size === 0) return;
        if (confirm(`Deseja excluir ${selectedIds.size} produtos selecionados?`)) {
            try {
                await Promise.all(Array.from(selectedIds).map(id => productService.delete(id)));
                await loadBrandData();
                setSelectedIds(new Set());
            } catch (error) {
                console.error('Error deleting products:', error);
                alert('Erro ao excluir alguns produtos.');
            }
        }
    };

    const filteredProducts = useMemo(() => {
        let result = brandProducts.filter(p => {
            // Filter by active tab
            if (activeTab === 'active' && p.active === false) return false;
            if (activeTab === 'hidden' && p.active !== false) return false;

            const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (p.coloration && p.coloration.toLowerCase().includes(searchTerm.toLowerCase()));

            const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes('Todas') || selectedCategories.includes(p.category);
            const matchesSubcategory = selectedSubcategories.length === 0 || selectedSubcategories.includes('Todas') || selectedSubcategories.includes(p.subcategory);
            const matchesColoration = selectedColorations.length === 0 || selectedColorations.includes('Todas') || (p.coloration && selectedColorations.includes(p.coloration));

            let effectiveStatus = p.status;
            if (p.stock === 0) effectiveStatus = 'Esgotado';
            else if (p.stock < p.minStock) effectiveStatus = 'Baixo estoque';

            const matchesStatus = selectedStatuses.length === 0 || selectedStatuses.includes('Todas') || selectedStatuses.includes(effectiveStatus);

            return matchesSearch && matchesCategory && matchesSubcategory && matchesColoration && matchesStatus;
        });

        if (sortConfig.key) {
            result.sort((a, b) => {
                const aValue = a[sortConfig.key as keyof Product];
                const bValue = b[sortConfig.key as keyof Product];

                if (aValue === undefined || bValue === undefined) return 0;

                if (sortConfig.key === 'coloration') {
                    const aNum = parseFloat(aValue as string);
                    const bNum = parseFloat(bValue as string);
                    if (!isNaN(aNum) && !isNaN(bNum)) {
                        return sortConfig.direction === 'asc' ? aNum - bNum : bNum - aNum;
                    }
                }

                if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
                if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
                return 0;
            });
        }

        return result;
    }, [brandProducts, searchTerm, selectedCategories, selectedSubcategories, selectedColorations, selectedStatuses, sortConfig, activeTab]);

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

    const kpiProducts = brandProducts.filter(p => p.active !== false);
    const activeProductsCount = kpiProducts.length;
    const hiddenProductsCount = brandProducts.length - activeProductsCount;

    return (
        <AppLayout>
            <div className="animate-fade-in">
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2.5rem' }}>
                    <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                        <button
                            onClick={() => router.push('/brands')}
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
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                            <div style={{ width: '48px', height: '48px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <img src={brand.logo} alt={brand.name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                            </div>
                            <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
                                    <h1 style={{ fontSize: '28px', fontWeight: 700, letterSpacing: '-0.02em' }}>{brand.name}</h1>
                                    <span style={{
                                        backgroundColor: brand.status === 'Ativo' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(255,255,255,0.05)',
                                        color: brand.status === 'Ativo' ? 'var(--accent-green)' : 'var(--text-muted)',
                                        padding: '2px 8px',
                                        borderRadius: '12px',
                                        fontSize: '11px',
                                        fontWeight: 700
                                    }}>
                                        {brand.status.toUpperCase()}
                                    </span>
                                </div>
                                <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
                                    {brandProducts.length} produtos vinculados • {brand.productCount} ativos no catálogo
                                </p>
                            </div>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <button
                            className="btn-action-outline"
                            style={{ padding: '0.625rem 1.25rem', fontSize: '14px' }}
                            onClick={() => router.push(`/brands/${brandId}/edit`)}
                        >
                            Editar Marca
                        </button>
                        <button
                            className="btn-add-product"
                            style={{ padding: '0.625rem 1.25rem', fontSize: '14px' }}
                            onClick={() => router.push(`/products/new?brand=${brand.name}`)}
                        >
                            <Plus size={18} /> Novo Produto
                        </button>
                    </div>
                </div>

                {/* Performance Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h2 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Visão Geral da Marca</h2>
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

                {/* Performance Stats */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
                    <div className="card stat-card-premium" style={{ position: 'relative', overflow: 'hidden' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <p className="label" style={{ margin: 0, fontSize: '10px', letterSpacing: '0.05em' }}>TOTAL DE PRODUTOS</p>
                            <Box size={14} color="var(--text-muted)" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                            <h2 style={{ fontSize: '20px', fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>{activeProductsCount}</h2>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>Itens ativos</span>
                        </div>
                    </div>

                    <div className="card stat-card-premium" style={{ position: 'relative', overflow: 'hidden' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <p className="label" style={{ margin: 0, fontSize: '10px', letterSpacing: '0.05em' }}>VENDAS ({kpiPeriod === 'all' ? 'TOTAL' : `${kpiPeriod}D`})</p>
                            <BarChart3 size={14} color="var(--text-muted)" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                            <h2 style={{ fontSize: '20px', fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>
                                {kpiProducts.reduce((acc, p) => acc + (p.sales30d || 0), 0)}
                            </h2>
                            <span style={{ fontSize: '11px', color: 'var(--accent-green)', fontWeight: 600, display: 'flex', alignItems: 'center' }}>
                                <ArrowUpRight size={10} /> 12%
                            </span>
                        </div>
                    </div>

                    <div className="card stat-card-premium" style={{ position: 'relative', overflow: 'hidden' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <p className="label" style={{ margin: 0, fontSize: '10px', letterSpacing: '0.05em' }}>VALOR EM ESTOQUE</p>
                            <Wallet size={14} color="var(--text-muted)" />
                        </div>
                        <div>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                                <h2 style={{ fontSize: '20px', fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>
                                    R$ {kpiProducts.reduce((acc, p) => acc + (p.stock * (p.costPrice || 0)), 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </h2>
                                <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Custo</span>
                            </div>
                            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px', fontWeight: 500 }}>
                                Venda: <span style={{ color: 'var(--foreground)' }}>R$ {kpiProducts.reduce((acc, p) => acc + (p.stock * p.price), 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                            </div>
                        </div>
                    </div>

                    <div className="card stat-card-premium" style={{ position: 'relative', overflow: 'hidden' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <p className="label" style={{ margin: 0, fontSize: '10px', letterSpacing: '0.05em' }}>PRODUTOS ESGOTADOS</p>
                            <AlertCircle size={14} color="var(--accent-red)" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                            <h2 style={{ fontSize: '20px', fontWeight: 800, margin: 0, letterSpacing: '-0.02em', color: 'var(--accent-red)' }}>
                                {kpiProducts.filter(p => p.stock === 0).length}
                            </h2>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>Reposição urgente</span>
                        </div>
                    </div>

                    <div className="card stat-card-premium" style={{ position: 'relative', overflow: 'hidden' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <p className="label" style={{ margin: 0, fontSize: '10px', letterSpacing: '0.05em' }}>BAIXO ESTOQUE</p>
                            <AlertTriangle size={14} color="#f59e0b" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                            <h2 style={{ fontSize: '20px', fontWeight: 800, margin: 0, letterSpacing: '-0.02em', color: '#f59e0b' }}>
                                {kpiProducts.filter(p => p.stock > 0 && p.stock < (p.minStock || 0)).length}
                            </h2>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>Atenção necessária</span>
                        </div>
                    </div>
                </div>

                {/* Tabs Section */}
                <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
                    <button
                        onClick={() => setActiveTab('active')}
                        style={{
                            background: 'none',
                            border: 'none',
                            padding: '0.5rem 0',
                            fontSize: '14px',
                            fontWeight: activeTab === 'active' ? 600 : 500,
                            color: activeTab === 'active' ? 'var(--text-primary)' : 'var(--text-muted)',
                            borderBottom: activeTab === 'active' ? '2px solid var(--accent-blue)' : '2px solid transparent',
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                        }}
                    >
                        Ativos ({activeProductsCount})
                    </button>
                    <button
                        onClick={() => setActiveTab('hidden')}
                        style={{
                            background: 'none',
                            border: 'none',
                            padding: '0.5rem 0',
                            fontSize: '14px',
                            fontWeight: activeTab === 'hidden' ? 600 : 500,
                            color: activeTab === 'hidden' ? 'var(--text-primary)' : 'var(--text-muted)',
                            borderBottom: activeTab === 'hidden' ? '2px solid var(--accent-blue)' : '2px solid transparent',
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                        }}
                    >
                        Ocultos ({hiddenProductsCount})
                    </button>
                </div>

                {/* Filters Section */}
                {/* Active Filters Tags */}
                {
                    (selectedCategories.length > 0 || selectedSubcategories.length > 0 || selectedColorations.length > 0 || selectedStatuses.length > 0) && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
                            {selectedCategories.map(cat => (
                                <div key={`cat-${cat}`} className="filter-tag" style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 10px', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '20px', fontSize: '12px', color: 'var(--accent-green)' }}>
                                    <span>Categoria: {cat}</span>
                                    <button onClick={() => removeFilter('category', cat)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', color: 'currentColor' }}><X size={12} /></button>
                                </div>
                            ))}
                            {selectedSubcategories.map(sub => (
                                <div key={`sub-${sub}`} className="filter-tag" style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 10px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '20px', fontSize: '12px', color: 'var(--accent-red)' }}>
                                    <span>Subcategoria: {sub}</span>
                                    <button onClick={() => removeFilter('subcategory', sub)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', color: 'currentColor' }}><X size={12} /></button>
                                </div>
                            ))}
                            {selectedColorations.map(color => (
                                <div key={`color-${color}`} className="filter-tag" style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 10px', background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.2)', borderRadius: '20px', fontSize: '12px', color: '#f59e0b' }}>
                                    <span>Cor: {color}</span>
                                    <button onClick={() => removeFilter('coloration', color)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', color: 'currentColor' }}><X size={12} /></button>
                                </div>
                            ))}
                            {selectedStatuses.map(status => (
                                <div key={`status-${status}`} className="filter-tag" style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 10px', background: 'rgba(107, 114, 128, 0.1)', border: '1px solid rgba(107, 114, 128, 0.2)', borderRadius: '20px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                                    <span>Status: {status}</span>
                                    <button onClick={() => removeFilter('status', status)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', color: 'currentColor' }}><X size={12} /></button>
                                </div>
                            ))}
                        </div>
                    )
                }

                <div className="filters-container">
                    <div className="search-wrapper">
                        <Search size={18} color="var(--text-muted)" />
                        <input
                            type="text"
                            placeholder="Buscar por nome, SKU ou coloração..."
                            className="search-input-field"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="filter-divider" />

                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                        <div className="filter-item" style={{ minWidth: '160px' }}>
                            <CustomDropdown
                                label="Categoria"
                                value={selectedCategories}
                                onChange={setSelectedCategories}
                                multiple={true}
                                placeholder="Categoria"
                                options={[
                                    { label: 'Cabelos', value: 'Cabelos' },
                                    { label: 'Elétricos', value: 'Elétricos' },
                                    { label: 'Móveis', value: 'Móveis' },
                                    { label: 'Linhas', value: 'Linhas' },
                                    { label: 'Kits', value: 'Kits' }
                                ]}
                            />
                        </div>

                        <div className="filter-item" style={{ minWidth: '160px' }}>
                            <CustomDropdown
                                label="Subcategoria"
                                value={selectedSubcategories}
                                onChange={setSelectedSubcategories}
                                multiple={true}
                                placeholder="Subcategoria"
                                options={[
                                    ...Array.from(new Set(brandProducts.map(p => p.subcategory))).sort().map(s => ({ label: s, value: s }))
                                ]}
                            />
                        </div>

                        {/* Coloration Filter - Only show if relevant products exist */}
                        {brandProducts.some(p => p.coloration) && (
                            <div className="filter-item" style={{ minWidth: '160px' }}>
                                <CustomDropdown
                                    label="Coloração"
                                    value={selectedColorations}
                                    onChange={setSelectedColorations}
                                    multiple={true}
                                    placeholder="Coloração"
                                    options={[
                                        ...Array.from(new Set(brandProducts
                                            .filter(p => p.coloration && (selectedSubcategories.includes(p.subcategory)))
                                            .map(p => p.coloration)))
                                            .sort()
                                            .map(c => ({ label: c as string, value: c as string }))
                                    ]}
                                />
                            </div>
                        )}

                        <div className="filter-item" style={{ minWidth: '160px' }}>
                            <CustomDropdown
                                label="Status"
                                value={selectedStatuses}
                                onChange={setSelectedStatuses}
                                multiple={true}
                                placeholder="Status"
                                options={[
                                    { label: 'Disponível', value: 'Disponível' },
                                    { label: 'Esgotado', value: 'Esgotado' },
                                    { label: 'Baixo estoque', value: 'Baixo estoque' }
                                ]}
                            />
                        </div>
                    </div>
                </div>

                {/* Bulk Actions Bar */}
                {
                    selectedIds.size > 0 && (
                        <div className="card stat-card-premium animate-fade-in" style={{
                            marginBottom: '1rem',
                            padding: '1rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            position: 'relative',
                            overflow: 'hidden'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <span style={{ fontWeight: 600, color: 'var(--foreground)' }}>
                                    {selectedIds.size} produtos selecionados
                                </span>
                                <div style={{ height: '20px', width: '1px', background: 'var(--border)' }} />
                                <button
                                    className="btn-action-outline"
                                    onClick={() => setIsPriceAdjustmentOpen(true)}
                                >
                                    <DollarSign size={16} /> Ajustar Preço
                                </button>
                                <button
                                    className="btn-action-outline"
                                    onClick={() => setIsStockAdjustmentOpen(true)}
                                >
                                    <Box size={16} /> Ajustar Estoque
                                </button>
                                <button
                                    className="btn-action-outline"
                                    onClick={() => router.push(`/products/orders/new?ids=${Array.from(selectedIds).join(',')}`)}
                                >
                                    <ShoppingCart size={16} /> Gerar Pedido
                                </button>
                                <button
                                    className="btn-action-outline"
                                    onClick={handleBulkVisibilityToggle}
                                >
                                    {activeTab === 'active' ? <EyeOff size={16} /> : <Eye size={16} />}
                                    {activeTab === 'active' ? 'Ocultar Selecionados' : 'Exibir Selecionados'}
                                </button>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <button
                                    className="btn-action-outline"
                                    style={{ borderColor: '#ef4444', color: '#ef4444' }}
                                    onClick={handleBulkDelete}
                                >
                                    <Trash2 size={16} /> Excluir Selecionados
                                </button>
                            </div>
                        </div>
                    )
                }

                {/* Products Table Section */}
                <div className="table-wrapper">
                    <table className="products-table">
                        <thead>
                            <tr>
                                <th className="col-check">
                                    <label className="checkbox-container">
                                        <input
                                            type="checkbox"
                                            onChange={handleSelectAll}
                                            checked={filteredProducts.length > 0 && selectedIds.size === filteredProducts.length}
                                        />
                                        <span className="checkmark"></span>
                                    </label>
                                </th>
                                <th onClick={() => handleSort('name')}><div className="sortable-header">PRODUTO {renderSortIcon('name')}</div></th>
                                <th onClick={() => handleSort('coloration')}><div className="sortable-header">NUMERAÇÃO {renderSortIcon('coloration')}</div></th>
                                <th onClick={() => handleSort('category')}><div className="sortable-header">CATEGORIA {renderSortIcon('category')}</div></th>
                                <th onClick={() => handleSort('price')}><div className="sortable-header">PREÇO {renderSortIcon('price')}</div></th>
                                <th onClick={() => handleSort('stock')}>
                                    <div className="sortable-header">
                                        ESTOQUE ({filteredProducts.reduce((acc, p) => acc + p.stock, 0)}) {renderSortIcon('stock')}
                                    </div>
                                </th>
                                <th onClick={() => handleSort('sales30d')}><div className="sortable-header">VENDAS (30D) {renderSortIcon('sales30d')}</div></th>
                                <th onClick={() => handleSort('status')}><div className="sortable-header">STATUS {renderSortIcon('status')}</div></th>
                                <th className="text-right-header">AÇÕES</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredProducts.map(product => (
                                <tr
                                    key={product.id}
                                    className={selectedIds.has(product.id) ? 'row-selected' : ''}
                                    onClick={() => router.push(`/products/${product.id}`)}
                                    style={{ cursor: 'pointer' }}
                                >
                                    <td onClick={(e) => e.stopPropagation()}>
                                        <label className="checkbox-container">
                                            <input
                                                type="checkbox"
                                                checked={selectedIds.has(product.id)}
                                                onChange={() => handleSelectProduct(product.id)}
                                            />
                                            <span className="checkmark"></span>
                                        </label>
                                    </td>
                                    <td>
                                        <div className="product-info-cell">
                                            {product.image ? (
                                                <img src={product.image} alt={product.name} className="product-img-small" />
                                            ) : (
                                                <div className="product-img-placeholder"><Box size={16} /></div>
                                            )}
                                            <div className="product-details">
                                                <span className="product-name-text">
                                                    {product.name}
                                                </span>
                                                <span className="product-sku-text">{product.brand} • {product.sku}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>
                                            {product.coloration || '-'}
                                        </div>
                                    </td>
                                    <td>
                                        <div className="category-cell">
                                            <span className="cat-main">{product.category}</span>
                                            <span className="cat-sub">{product.subcategory}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div className="price-cell-table" style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                            <span className="price-now-white">R$ {product.price.toFixed(2).replace('.', ',')}</span>
                                            {product.costPrice !== undefined && product.costPrice > 0 && (
                                                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                                                    Custo: R$ {product.costPrice.toFixed(2).replace('.', ',')}
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td>
                                        <div className="stock-cell">
                                            <span className="stock-count">{product.stock} un</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div className="sales-cell">
                                            <span className="sales-count">{product.sales30d} vendas</span>
                                            <div className="progress-bar-bg">
                                                <div
                                                    className="progress-bar-fill"
                                                    style={{ width: `${Math.min((product.sales30d / 200) * 100, 100)}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        {product.stock === 0 ? (
                                            <span className="status-pill status-out">
                                                Esgotado
                                            </span>
                                        ) : product.stock < (product.minStock || 0) ? (
                                            <span className="status-pill status-low">
                                                Baixo estoque
                                            </span>
                                        ) : (
                                            <span className={`status-pill ${product.status === 'Disponível' ? 'status-active' :
                                                product.status === 'Baixo estoque' ? 'status-low' :
                                                    product.status === 'Esgotado' ? 'status-out' : 'status-draft'
                                                }`}>
                                                {product.status}
                                            </span>
                                        )}
                                    </td>
                                    <td onClick={(e) => e.stopPropagation()}>
                                        <div className="actions-cell" style={{ position: 'relative' }}>
                                            <button
                                                className="icon-btn"
                                                title="Editar"
                                                onClick={() => {
                                                    if (product.category === 'Kits') {
                                                        router.push(`/products/kits/${product.id}/edit`);
                                                    } else {
                                                        setEditingProduct(product);
                                                        setDuplicatingProduct(null);
                                                        setIsModalOpen(true);
                                                    }
                                                }}
                                            >
                                                <Pencil size={16} />
                                            </button>
                                            <button
                                                className="icon-btn"
                                                title="Duplicar"
                                                onClick={() => {
                                                    setDuplicatingProduct(product);
                                                    setEditingProduct(null);
                                                    setIsModalOpen(true);
                                                }}
                                            >
                                                <Copy size={16} />
                                            </button>
                                            <button
                                                className="icon-btn"
                                                title="Excluir"
                                                onClick={() => {
                                                    if (confirm('Deseja excluir este produto?')) {
                                                        productService.delete(product.id).then(() => loadBrandData());
                                                    }
                                                }}
                                            >
                                                <Trash2 size={16} />
                                            </button>

                                            <button
                                                className="icon-btn"
                                                title="Mais opções"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    const rect = e.currentTarget.getBoundingClientRect();
                                                    setActiveMenu(activeMenu?.id === product.id ? null : {
                                                        id: product.id,
                                                        top: rect.bottom + 5,
                                                        left: rect.right - 140
                                                    });
                                                }}
                                            >
                                                <MoreVertical size={16} />
                                            </button>

                                        </div>

                                    </td>
                                </tr>
                            ))}
                            {filteredProducts.length === 0 && (
                                <tr>
                                    <td colSpan={9} style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                                            <Package size={32} style={{ opacity: 0.2 }} />
                                            <p style={{ fontSize: '14px', fontWeight: 500 }}>Nenhum produto encontrado.</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setEditingProduct(null);
                    setDuplicatingProduct(null);
                }}
                title={editingProduct ? 'Editar Produto' : duplicatingProduct ? 'Duplicar Produto' : 'Novo Produto'}
                maxWidth="650px"
            >
                <ProductForm
                    initialData={editingProduct || duplicatingProduct}
                    onSubmit={editingProduct ? handleUpdate : handleCreate}
                    onCancel={() => {
                        setIsModalOpen(false);
                        setEditingProduct(null);
                        setDuplicatingProduct(null);
                    }}
                />
            </Modal>

            {
                mounted && activeMenu && createPortal(
                    <div
                        className="action-menu-dropdown"
                        style={{
                            position: 'fixed',
                            top: `${activeMenu.top}px`,
                            left: `${activeMenu.left}px`,
                            backgroundColor: 'var(--card-bg)',
                            border: '1px solid var(--border)',
                            borderRadius: '8px',
                            padding: '4px',
                            zIndex: 99999,
                            minWidth: '140px',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '2px'
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            className="custom-dropdown-item"
                            style={{ fontSize: '13px', padding: '6px 12px' }}
                            onClick={(e) => {
                                e.stopPropagation();
                                const product = brandProducts.find(p => p.id === activeMenu.id);
                                if (product) toggleProductActive(product);
                                setActiveMenu(null);
                            }}
                        >
                            {brandProducts.find(p => p.id === activeMenu.id)?.active === false ? (
                                <>
                                    <Eye size={14} style={{ marginRight: '8px' }} />
                                    Exibir
                                </>
                            ) : (
                                <>
                                    <EyeOff size={14} style={{ marginRight: '8px' }} />
                                    Ocultar
                                </>
                            )}
                        </button>
                    </div>,
                    document.body
                )
            }
        </AppLayout>
    );
}
