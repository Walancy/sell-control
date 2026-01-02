"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import {
    Search,
    Download,
    Upload,
    Box,
    Plus,
    Copy,
    Pencil,
    Eye,
    EyeOff,
    MoreVertical,
    Tag,
    Trash2,
    ArrowUpDown,
    ArrowUp,
    ArrowDown,
    BarChart3,
    ArrowUpRight,
    ShoppingCart,
    Wallet,
    AlertCircle,
    AlertTriangle,
    DollarSign,
    X
} from 'lucide-react';
import { Product } from '@/lib/types';
import { productService } from '@/lib/services/productService';
import { Modal } from '@/components/ui/Modal';
import { ProductForm } from './ProductForm';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { CustomDropdown } from '@/components/ui/CustomDropdown';
import { LoadingBar } from '@/components/ui/LoadingBar';

type SortConfig = {
    key: keyof Product | '';
    direction: 'asc' | 'desc';
};

export function ProductList() {
    const router = useRouter();
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [productToDelete, setProductToDelete] = useState<string | null>(null);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [duplicatingProduct, setDuplicatingProduct] = useState<Product | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [sortConfig, setSortConfig] = useState<SortConfig>({ key: '', direction: 'asc' });

    useEffect(() => {
        loadProducts();
    }, []);

    const loadProducts = async () => {
        try {
            setIsLoading(true);
            const data = await productService.getAll();
            setProducts(data);
        } catch (error: any) {
            console.error('Error loading products:', error);
        } finally {
            setIsLoading(false);
        }
    };

    // Filters
    // Filters
    const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
    const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
    const [selectedSubcategories, setSelectedSubcategories] = useState<string[]>([]);
    const [selectedColorations, setSelectedColorations] = useState<string[]>([]);
    const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
    const [kpiPeriod, setKpiPeriod] = useState('30');
    const [brands, setBrands] = useState<{ id: string; name: string }[]>([]);

    useEffect(() => {
        loadBrands();
    }, []);

    const loadBrands = async () => {
        try {
            const { brandService } = await import('@/lib/services/brandService');
            const data = await brandService.getAll();
            setBrands(data);
        } catch (error) {
            console.error('Erro ao carregar marcas:', error);
        }
    };

    const handleSort = (key: keyof Product) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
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



    const [activeMenu, setActiveMenu] = useState<{ id: string; top: number; left: number } | null>(null);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);



    // Close menu when clicking outside
    useEffect(() => {
        if (!activeMenu) return;

        const handleClickOutside = () => setActiveMenu(null);
        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, [activeMenu]);

    const toggleProductActive = async (product: Product) => {
        try {
            const newActive = product.active === false ? true : false; // Default to true if undefined, so toggle makes it false
            // Actually if it's undefined it's treated as true usually. 
            // Let's be explicit: if active is explicitly false, set to true. Otherwise set to false.
            const nextState = product.active === false;

            await productService.update(product.id, { active: nextState });

            // Update local state
            setProducts(products.map(p =>
                p.id === product.id ? { ...p, active: nextState } : p
            ));
        } catch (error) {
            console.error('Error toggling product status:', error);
            alert('Erro ao alterar status do produto.');
        }
    };

    const handleViewBrand = (brandName: string) => {
        setSelectedBrands([brandName]);
        setSearchTerm('');
        setSelectedCategories([]);
        setSelectedSubcategories([]);
        setSelectedColorations([]);
        setSelectedStatuses([]);
        // Ensure we are on the tab that shows the product? 
        // If the user clicks "View Brand" on a hidden product, they might want to see hidden products of that brand too.
        // But 'active' tab is default. Let's leave tab as is.
    };

    const handleCreate = async (data: Omit<Product, 'id'> | Omit<Product, 'id'>[]) => {
        try {
            if (Array.isArray(data)) {
                // Batch creation
                await Promise.all(data.map(product => productService.create(product)));
            } else {
                // Single creation
                // Check for duplicate (name + brand)
                const isDuplicate = products.some(p =>
                    p.name.toLowerCase() === data.name.toLowerCase() &&
                    p.brand.toLowerCase() === data.brand.toLowerCase()
                );

                if (isDuplicate) {
                    alert('Já existe um produto com este nome para esta marca.');
                    return;
                }

                await productService.create(data);
            }

            await loadProducts();
            setIsModalOpen(false);
            setDuplicatingProduct(null);
        } catch (error) {
            console.error('Error creating product:', error);
            alert('Erro ao criar produto.');
        }
    };

    const handleUpdate = async (data: Omit<Product, 'id'> | Omit<Product, 'id'>[]) => {
        console.log('handleUpdate called with:', data);
        if (!editingProduct) return;

        if (Array.isArray(data)) {
            console.warn('Batch update not supported yet');
            return;
        }

        try {
            await productService.update(editingProduct.id, data);
            await loadProducts();
            setIsModalOpen(false);
            setEditingProduct(null);
        } catch (error) {
            console.error('Error updating product:', error);
            alert('Erro ao atualizar produto.');
        }
    };



    // Bulk Action States
    const [isPriceAdjustmentOpen, setIsPriceAdjustmentOpen] = useState(false);
    const [isStockAdjustmentOpen, setIsStockAdjustmentOpen] = useState(false);
    const [priceAdjustmentType, setPriceAdjustmentType] = useState<'percentage' | 'fixed'>('percentage');
    const [priceAdjustmentTarget, setPriceAdjustmentTarget] = useState<'price' | 'costPrice'>('price');
    const [priceAdjustmentOperation, setPriceAdjustmentOperation] = useState<'increase' | 'decrease'>('increase');
    const [priceAdjustmentValue, setPriceAdjustmentValue] = useState<number>(0);
    const [stockAdjustmentOperation, setStockAdjustmentOperation] = useState<'add' | 'subtract'>('add');
    const [stockAdjustmentValue, setStockAdjustmentValue] = useState<number>(0);

    const handleBulkPriceUpdate = async () => {
        console.log('handleBulkPriceUpdate called');
        if (selectedIds.size === 0 || !priceAdjustmentValue || priceAdjustmentValue <= 0) {
            console.log('Validation failed:', { size: selectedIds.size, val: priceAdjustmentValue });
            return;
        }

        try {
            setIsLoading(true);
            const productsToUpdate = products.filter(p => selectedIds.has(p.id));
            console.log('Updating products:', productsToUpdate.length);

            await Promise.all(productsToUpdate.map(product => {
                const currentPrice = priceAdjustmentTarget === 'price' ? product.price : (product.costPrice || 0);
                let newPrice = currentPrice;

                if (priceAdjustmentType === 'percentage') {
                    const factor = 1 + (priceAdjustmentValue / 100);
                    newPrice = priceAdjustmentOperation === 'increase'
                        ? currentPrice * factor
                        : currentPrice / factor;
                } else {
                    newPrice = priceAdjustmentOperation === 'increase'
                        ? currentPrice + priceAdjustmentValue
                        : Math.max(0, currentPrice - priceAdjustmentValue);
                }

                const updateData = priceAdjustmentTarget === 'price'
                    ? { price: Number(newPrice.toFixed(2)) }
                    : { costPrice: Number(newPrice.toFixed(2)) };

                return productService.update(product.id, updateData);
            }));

            await loadProducts();
            setIsPriceAdjustmentOpen(false);
            setPriceAdjustmentValue(0);
            setSelectedIds(new Set());
            alert('Preços atualizados com sucesso!');
        } catch (error) {
            console.error('Error updating prices:', error);
            alert('Erro ao atualizar preços.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleBulkStockUpdate = async () => {
        console.log('handleBulkStockUpdate called');
        if (selectedIds.size === 0 || !stockAdjustmentValue || stockAdjustmentValue <= 0) {
            console.log('Validation failed:', { size: selectedIds.size, val: stockAdjustmentValue });
            return;
        }

        try {
            setIsLoading(true);
            const productsToUpdate = products.filter(p => selectedIds.has(p.id));
            console.log('Updating products:', productsToUpdate.length);

            await Promise.all(productsToUpdate.map(product => {
                let newStock = product.stock;

                if (stockAdjustmentOperation === 'add') {
                    newStock += stockAdjustmentValue;
                } else {
                    newStock = Math.max(0, product.stock - stockAdjustmentValue);
                }

                return productService.update(product.id, { stock: newStock });
            }));

            await loadProducts();
            setIsStockAdjustmentOpen(false);
            setStockAdjustmentValue(0);
            setSelectedIds(new Set());
            alert('Estoque atualizado com sucesso!');
        } catch (error) {
            console.error('Error updating stock:', error);
            alert('Erro ao atualizar estoque.');
        } finally {
            setIsLoading(false);
        }
    };

    const confirmDelete = async () => {
        if (productToDelete) {
            try {
                await productService.delete(productToDelete);
                await loadProducts();
                setSelectedIds(prev => {
                    const next = new Set(prev);
                    next.delete(productToDelete);
                    return next;
                });
                setProductToDelete(null);
            } catch (error) {
                console.error('Error deleting product:', error);
                alert('Erro ao excluir produto.');
            }
        }
    };

    const handleBulkVisibilityToggle = async () => {
        if (selectedIds.size === 0) return;
        const action = activeTab === 'active' ? 'ocultar' : 'exibir';
        if (confirm(`Deseja ${action} ${selectedIds.size} produtos selecionados?`)) {
            try {
                setIsLoading(true);
                const newActiveStatus = activeTab === 'hidden'; // If hidden, make active (true). If active, make inactive (false).

                await Promise.all(Array.from(selectedIds).map(id => productService.update(id, { active: newActiveStatus })));

                await loadProducts();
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
                await loadProducts();
                setSelectedIds(new Set());
            } catch (error) {
                console.error('Error deleting products:', error);
                alert('Erro ao excluir alguns produtos.');
            }
        }
    };

    const [activeTab, setActiveTab] = useState<'active' | 'hidden'>('active');

    const filteredProducts = useMemo(() => {
        let result = products.filter(p => {
            // Filter by active tab
            if (activeTab === 'active' && p.active === false) return false;
            if (activeTab === 'hidden' && p.active !== false) return false;

            const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (p.coloration && p.coloration.toLowerCase().includes(searchTerm.toLowerCase()));

            const matchesBrand = selectedBrands.length === 0 || selectedBrands.includes('Todas') || selectedBrands.some(b => p.brand.includes(b));
            const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes('Todas') || selectedCategories.includes(p.category);
            const matchesSubcategory = selectedSubcategories.length === 0 || selectedSubcategories.includes('Todas') || selectedSubcategories.includes(p.subcategory);
            const matchesColoration = selectedColorations.length === 0 || selectedColorations.includes('Todas') || (p.coloration && selectedColorations.includes(p.coloration));

            let effectiveStatus = p.status;
            if (p.stock === 0) effectiveStatus = 'Esgotado';
            else if (p.stock < p.minStock) effectiveStatus = 'Baixo estoque';

            const matchesStatus = selectedStatuses.length === 0 || selectedStatuses.includes('Todas') || selectedStatuses.includes(effectiveStatus);

            return matchesSearch && matchesBrand && matchesCategory && matchesSubcategory && matchesColoration && matchesStatus;
        });

        if (sortConfig.key) {
            result.sort((a, b) => {
                const aValue = a[sortConfig.key as keyof Product];
                const bValue = b[sortConfig.key as keyof Product];

                if (aValue === undefined || bValue === undefined) return 0;

                // Numeric sort for coloration if possible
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
    }, [products, searchTerm, selectedBrands, selectedCategories, selectedSubcategories, selectedColorations, selectedStatuses, sortConfig, activeTab]);

    const removeFilter = (type: 'brand' | 'category' | 'subcategory' | 'coloration' | 'status', value: string) => {
        switch (type) {
            case 'brand': setSelectedBrands(prev => prev.filter(v => v !== value)); break;
            case 'category': setSelectedCategories(prev => prev.filter(v => v !== value)); break;
            case 'subcategory': setSelectedSubcategories(prev => prev.filter(v => v !== value)); break;
            case 'coloration': setSelectedColorations(prev => prev.filter(v => v !== value)); break;
            case 'status': setSelectedStatuses(prev => prev.filter(v => v !== value)); break;
        }
    };

    const renderSortIcon = (key: keyof Product) => {
        if (sortConfig.key !== key) return <ArrowUpDown size={12} color="var(--text-muted)" />;
        return sortConfig.direction === 'asc'
            ? <ArrowUp size={12} color="var(--accent-blue)" />
            : <ArrowDown size={12} color="var(--accent-blue)" />;
    };

    if (isLoading) {
        return <LoadingBar />;
    }

    const kpiProducts = products.filter(p => p.active !== false);
    const activeProductsCount = kpiProducts.length;
    const hiddenProductsCount = products.length - activeProductsCount;

    return (
        <div className="product-list-container">
            {/* Header Section */}
            <div className="product-list-header">
                <div>
                    <h1 className="page-title-main">Gerenciar Produtos</h1>
                    <p className="page-subtitle">Gerencie seu catálogo de produtos</p>
                </div>
                <div className="header-actions">
                    <button className="btn-action-outline">
                        <Download size={16} /> Exportar
                    </button>
                    <button className="btn-action-outline">
                        <Upload size={16} /> Importar
                    </button>
                    <button
                        className="btn-action-outline"
                        onClick={() => router.push('/products/kits/new')}
                    >
                        <Box size={16} /> Criar Kit
                    </button>
                    <button
                        className="btn-add-product"
                        onClick={() => router.push('/products/new')}
                    >
                        <Plus size={18} /> Novo Produto
                    </button>
                </div>
            </div>

            {/* KPIs Section */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Visão Geral do Catálogo</h2>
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
                    onClick={() => {
                        console.log('Clicked Active Tab');
                        setActiveTab('active');
                    }}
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
                    onClick={() => {
                        console.log('Clicked Hidden Tab');
                        setActiveTab('hidden');
                    }}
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
                (selectedBrands.length > 0 || selectedCategories.length > 0 || selectedSubcategories.length > 0 || selectedColorations.length > 0 || selectedStatuses.length > 0) && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
                        {selectedBrands.map(brand => (
                            <div key={`brand-${brand}`} className="filter-tag" style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 10px', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.2)', borderRadius: '20px', fontSize: '12px', color: 'var(--accent-blue)' }}>
                                <span>Marca: {brand}</span>
                                <button onClick={() => removeFilter('brand', brand)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', color: 'currentColor' }}><X size={12} /></button>
                            </div>
                        ))}
                        {selectedCategories.map(cat => (
                            <div key={`cat-${cat}`} className="filter-tag" style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 10px', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '20px', fontSize: '12px', color: 'var(--accent-green)' }}>
                                <span>Categoria: {cat}</span>
                                <button onClick={() => removeFilter('category', cat)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', color: 'currentColor' }}><X size={12} /></button>
                            </div>
                        ))}
                        {selectedSubcategories.map(sub => (
                            <div key={`sub-${sub}`} className="filter-tag" style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 10px', background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.2)', borderRadius: '20px', fontSize: '12px', color: '#f59e0b' }}>
                                <span>Sub: {sub}</span>
                                <button onClick={() => removeFilter('subcategory', sub)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', color: 'currentColor' }}><X size={12} /></button>
                            </div>
                        ))}
                        {selectedColorations.map(col => (
                            <div key={`col-${col}`} className="filter-tag" style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 10px', background: 'rgba(236, 72, 153, 0.1)', border: '1px solid rgba(236, 72, 153, 0.2)', borderRadius: '20px', fontSize: '12px', color: '#ec4899' }}>
                                <span>Cor: {col}</span>
                                <button onClick={() => removeFilter('coloration', col)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', color: 'currentColor' }}><X size={12} /></button>
                            </div>
                        ))}
                        {selectedStatuses.map(stat => (
                            <div key={`stat-${stat}`} className="filter-tag" style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 10px', background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.2)', borderRadius: '20px', fontSize: '12px', color: '#6366f1' }}>
                                <span>Status: {stat}</span>
                                <button onClick={() => removeFilter('status', stat)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', color: 'currentColor' }}><X size={12} /></button>
                            </div>
                        ))}
                        <button
                            onClick={() => {
                                setSelectedBrands([]);
                                setSelectedCategories([]);
                                setSelectedSubcategories([]);
                                setSelectedColorations([]);
                                setSelectedStatuses([]);
                            }}
                            style={{ fontSize: '12px', color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}
                        >
                            Limpar todos
                        </button>
                    </div>
                )
            }

            {/* Filters Section */}
            <div className="filters-container">
                <div className="search-wrapper">
                    <Search className="search-icon" size={20} />
                    <input
                        type="text"
                        placeholder="Buscar por nome, SKU ou numeração..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input-field"
                    />
                </div>

                <div className="filter-divider"></div>

                <div className="filters-row">
                    <div className="filter-item">
                        <CustomDropdown
                            label="Marca"
                            value={selectedBrands}
                            onChange={setSelectedBrands}
                            searchable={true}
                            multiple={true}
                            placeholder="Marcas"
                            options={brands.map(b => ({ label: b.name, value: b.name }))}
                        />
                    </div>

                    <div className="filter-item" style={{ minWidth: '160px' }}>
                        <CustomDropdown
                            label="Categoria"
                            value={selectedCategories}
                            onChange={setSelectedCategories}
                            multiple={true}
                            placeholder="Categorias"
                            options={[
                                { label: 'Cabelos', value: 'Cabelos' },
                                { label: 'Elétricos', value: 'Elétricos' },
                                { label: 'Móveis', value: 'Móveis' },
                                { label: 'Linhas', value: 'Linhas' }
                            ]}
                        />
                    </div>

                    <div className="filter-item" style={{ minWidth: '160px' }}>
                        <CustomDropdown
                            label="Subcategoria"
                            value={selectedSubcategories}
                            onChange={setSelectedSubcategories}
                            searchable={true}
                            multiple={true}
                            placeholder="Subcategorias"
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

                    {(selectedSubcategories.includes('Coloração') || selectedSubcategories.includes('Tonalizante')) && (
                        <div className="filter-item" style={{ minWidth: '120px' }}>
                            <CustomDropdown
                                label="Numeração"
                                value={selectedColorations}
                                onChange={setSelectedColorations}
                                searchable={true}
                                multiple={true}
                                placeholder="Numeração"
                                options={[
                                    ...Array.from(new Set(products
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

            {/* Table Section */}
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
                                onClick={() => {
                                    if (product.category === 'Kits') {
                                        router.push(`/products/kits/${product.id}`);
                                    } else {
                                        router.push(`/products/${product.id}`);
                                    }
                                }}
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
                                        {product.category === 'Kits' && product.kitItems && product.kitItems.length > 0 ? (
                                            <div style={{ position: 'relative', width: '40px', height: '40px', marginRight: '8px' }}>
                                                {product.kitItems.slice(0, 3).map((item, index) => {
                                                    const itemProduct = products.find(p => p.id === item.productId);
                                                    if (!itemProduct?.image) return null;
                                                    return (
                                                        <img
                                                            key={item.productId}
                                                            src={itemProduct.image}
                                                            alt=""
                                                            style={{
                                                                position: 'absolute',
                                                                top: 0,
                                                                left: `${index * 4}px`,
                                                                width: '40px',
                                                                height: '40px',
                                                                borderRadius: '6px',
                                                                objectFit: 'contain',
                                                                backgroundColor: '#222',
                                                                border: '1px solid #222',
                                                                zIndex: 3 - index,
                                                                boxShadow: '2px 0 5px rgba(0,0,0,0.2)'
                                                            }}
                                                        />
                                                    );
                                                })}
                                                {/* Fallback if no images found in kit items */}
                                                {product.kitItems.every(item => !products.find(p => p.id === item.productId)?.image) && (
                                                    <div className="product-img-placeholder"><Box size={16} /></div>
                                                )}
                                            </div>
                                        ) : product.image ? (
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
                                    {product.coloration ? (
                                        <span style={{
                                            fontSize: '13px',
                                            fontWeight: 600,
                                            color: 'var(--foreground)',
                                            backgroundColor: 'rgba(255,255,255,0.05)',
                                            padding: '4px 8px',
                                            borderRadius: '4px'
                                        }}>
                                            {product.coloration}
                                        </span>
                                    ) : (
                                        <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>-</span>
                                    )}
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
                                        <span className="sales-count">{product.sales30d || 0} vendas</span>
                                        <div className="progress-bar-bg">
                                            <div
                                                className="progress-bar-fill"
                                                style={{ width: `${Math.min(((product.sales30d || 0) / 200) * 100, 100)}%` }}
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
                                                console.log('Duplicate button clicked', product);
                                                setDuplicatingProduct(product);
                                                setEditingProduct(null);
                                                setIsModalOpen(true);
                                                console.log('Modal state set to true');
                                            }}
                                        >
                                            <Copy size={16} />
                                        </button>

                                        <button
                                            className="icon-btn"
                                            title="Excluir"
                                            onClick={() => {
                                                setProductToDelete(product.id);
                                                setIsConfirmOpen(true);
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
                    </tbody>
                </table>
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

            <ConfirmModal
                isOpen={isConfirmOpen}
                onClose={() => setIsConfirmOpen(false)}
                onConfirm={confirmDelete}
                title="Excluir Produto"
                message="Tem certeza que deseja excluir este produto? Esta ação não pode ser desfeita."
            />

            {/* Price Adjustment Modal */}
            <Modal
                isOpen={isPriceAdjustmentOpen}
                onClose={() => setIsPriceAdjustmentOpen(false)}
                title="Ajustar Preços em Massa"
                maxWidth="400px"
            >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div>
                        <label className="label">Alvo do Ajuste</label>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <label className="radio-label">
                                <input
                                    type="radio"
                                    checked={priceAdjustmentTarget === 'price'}
                                    onChange={() => setPriceAdjustmentTarget('price')}
                                />
                                Preço de Venda
                            </label>
                            <label className="radio-label">
                                <input
                                    type="radio"
                                    checked={priceAdjustmentTarget === 'costPrice'}
                                    onChange={() => setPriceAdjustmentTarget('costPrice')}
                                />
                                Preço de Custo
                            </label>
                        </div>
                    </div>

                    <div>
                        <label className="label">Tipo de Ajuste</label>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <label className="radio-label">
                                <input
                                    type="radio"
                                    checked={priceAdjustmentType === 'percentage'}
                                    onChange={() => setPriceAdjustmentType('percentage')}
                                />
                                Porcentagem (%)
                            </label>
                            <label className="radio-label">
                                <input
                                    type="radio"
                                    checked={priceAdjustmentType === 'fixed'}
                                    onChange={() => setPriceAdjustmentType('fixed')}
                                />
                                Valor Fixo (R$)
                            </label>
                        </div>
                    </div>

                    <div>
                        <label className="label">Operação</label>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <label className="radio-label">
                                <input
                                    type="radio"
                                    checked={priceAdjustmentOperation === 'increase'}
                                    onChange={() => setPriceAdjustmentOperation('increase')}
                                />
                                Aumentar
                            </label>
                            <label className="radio-label">
                                <input
                                    type="radio"
                                    checked={priceAdjustmentOperation === 'decrease'}
                                    onChange={() => setPriceAdjustmentOperation('decrease')}
                                />
                                Diminuir
                            </label>
                        </div>
                    </div>

                    <div>
                        <label className="label">Valor</label>
                        <input
                            type="number"
                            className="input"
                            value={priceAdjustmentValue}
                            onChange={(e) => setPriceAdjustmentValue(parseFloat(e.target.value))}
                            placeholder="0.00"
                            style={{ width: '100%' }}
                        />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                        <button className="btn-secondary" onClick={() => setIsPriceAdjustmentOpen(false)}>Cancelar</button>
                        <button className="btn-primary" onClick={handleBulkPriceUpdate}>Confirmar Ajuste</button>
                    </div>
                </div>
            </Modal>

            {/* Stock Adjustment Modal */}
            <Modal
                isOpen={isStockAdjustmentOpen}
                onClose={() => setIsStockAdjustmentOpen(false)}
                title="Ajustar Estoque em Massa"
                maxWidth="400px"
            >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div>
                        <label className="label">Operação</label>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <label className="radio-label">
                                <input
                                    type="radio"
                                    checked={stockAdjustmentOperation === 'add'}
                                    onChange={() => setStockAdjustmentOperation('add')}
                                />
                                Adicionar
                            </label>
                            <label className="radio-label">
                                <input
                                    type="radio"
                                    checked={stockAdjustmentOperation === 'subtract'}
                                    onChange={() => setStockAdjustmentOperation('subtract')}
                                />
                                Remover
                            </label>
                        </div>
                    </div>

                    <div>
                        <label className="label">Quantidade</label>
                        <input
                            type="number"
                            className="input"
                            value={stockAdjustmentValue}
                            onChange={(e) => setStockAdjustmentValue(parseInt(e.target.value))}
                            placeholder="0"
                            style={{ width: '100%' }}
                        />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                        <button className="btn-secondary" onClick={() => setIsStockAdjustmentOpen(false)}>Cancelar</button>
                        <button className="btn-primary" onClick={handleBulkStockUpdate}>Confirmar Ajuste</button>
                    </div>
                </div>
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
                            onClick={(e) => {
                                e.stopPropagation();
                                const product = products.find(p => p.id === activeMenu.id);
                                if (product) toggleProductActive(product);
                                setActiveMenu(null);
                            }}
                            className="menu-item-btn"
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '8px 12px',
                                border: 'none',
                                background: 'transparent',
                                color: 'var(--text-primary)',
                                fontSize: '13px',
                                cursor: 'pointer',
                                textAlign: 'left',
                                width: '100%',
                                borderRadius: '4px'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = 'var(--hover-bg)'}
                            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                        >
                            {products.find(p => p.id === activeMenu.id)?.active === false ? <Eye size={14} /> : <EyeOff size={14} />}
                            {products.find(p => p.id === activeMenu.id)?.active === false ? 'Exibir' : 'Ocultar'}
                        </button>

                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                const product = products.find(p => p.id === activeMenu.id);
                                if (product) handleViewBrand(product.brand);
                                setActiveMenu(null);
                            }}
                            className="menu-item-btn"
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '8px 12px',
                                border: 'none',
                                background: 'transparent',
                                color: 'var(--text-primary)',
                                fontSize: '13px',
                                cursor: 'pointer',
                                textAlign: 'left',
                                width: '100%',
                                borderRadius: '4px'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = 'var(--hover-bg)'}
                            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                        >
                            <Tag size={14} />
                            Ver marca
                        </button>
                    </div>,
                    document.body
                )
            }
        </div >
    );
}
