"use client";

import React, { useState, useMemo, useEffect, useRef } from 'react';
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
    SlidersHorizontal,
    ChevronDown,
    Zap,
    ShoppingBag,
    X
} from 'lucide-react';
import { Product } from '@/lib/types';
import { productService } from '@/lib/services/productService';
import { brandService } from '@/lib/services/brandService';
import { Modal } from '@/components/ui/Modal';
import { ProductForm } from './ProductForm';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { ToastContainer, ToastMessage } from '@/components/ui/Toast';
import { CustomDropdown } from '@/components/ui/CustomDropdown';
import { LoadingBar } from '@/components/ui/LoadingBar';

type SortConfig = {
    key: keyof Product | '';
    direction: 'asc' | 'desc';
};

interface ProductListProps {
    brandFilter?: string;
    brandId?: string;
}

export function ProductList({ brandFilter, brandId }: ProductListProps = {}) {
    const router = useRouter();
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'active' | 'hidden'>('active');

    const kpiProducts = useMemo(() => products.filter(p => p.active !== false), [products]);
    const activeProductsCount = kpiProducts.length;
    const hiddenProductsCount = products.length - activeProductsCount;
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [isDeleteBrandModalOpen, setIsDeleteBrandModalOpen] = useState(false);
    const [productToDelete, setProductToDelete] = useState<string | null>(null);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [duplicatingProduct, setDuplicatingProduct] = useState<Product | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [sortConfig, setSortConfig] = useState<SortConfig>({ key: '', direction: 'asc' });
    const [ecommerceConfirmModal, setEcommerceConfirmModal] = useState<{
        isOpen: boolean;
        targetProducts: Product[];
        targetState: boolean;
    } | null>(null);
    const [isBulkActionsDropdownOpen, setIsBulkActionsDropdownOpen] = useState(false);
    const bulkDropdownRef = useRef<HTMLDivElement>(null);

    const [toasts, setToasts] = useState<ToastMessage[]>([]);
    const showToast = (message: string, type: ToastMessage['type'] = 'success') => {
        setToasts(prev => [...prev, { id: Date.now().toString(), message, type }]);
    };
    const [bulkConfirmState, setBulkConfirmState] = useState<{ isOpen: boolean; title: string; message: string; onConfirm: () => void }>({
        isOpen: false, title: '', message: '', onConfirm: () => {}
    });

    const handleDeleteBrand = async () => {
        try {
            let targetId = brandId;
            if (!targetId && brandFilter) {
                const allBrands = await brandService.getAll();
                const found = allBrands.find(b => b.name.toLowerCase() === brandFilter.toLowerCase());
                if (found) targetId = found.id;
            }
            if (targetId) {
                await brandService.delete(targetId);
                router.push('/brands');
            }
        } catch (error) {
            console.error('Error deleting brand:', error);
            showToast('Erro ao excluir marca.', 'error');
        }
    };

    useEffect(() => {
        loadProducts();
    }, [brandFilter]);

    const loadProducts = async () => {
        try {
            setIsLoading(true);
            const data = brandFilter
                ? await productService.getByBrand(brandFilter)
                : await productService.getAll();
            setProducts(data);
        } catch (error: any) {
            console.error('Error loading products:', error);
        } finally {
            setIsLoading(false);
        }
    };

    // Filters
    const [rowMenu, setRowMenu] = useState<{ product: Product; top: number; left: number } | null>(null);

    useEffect(() => {
        if (!rowMenu) return;
        const handleCloseMenu = () => setRowMenu(null);
        window.addEventListener('click', handleCloseMenu);
        window.addEventListener('scroll', handleCloseMenu, true);
        return () => {
            window.removeEventListener('click', handleCloseMenu);
            window.removeEventListener('scroll', handleCloseMenu, true);
        };
    }, [rowMenu]);

    const handleOpenRowMenu = (product: Product, e: React.MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        const rect = e.currentTarget.getBoundingClientRect();
        setRowMenu({
            product,
            top: rect.bottom + 4,
            left: Math.max(10, rect.right - 190)
        });
    };

    // Filters
    const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
    const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
    const [selectedSubcategories, setSelectedSubcategories] = useState<string[]>([]);
    const [selectedColorations, setSelectedColorations] = useState<string[]>([]);
    const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
    const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
    const [isFilterModalClosing, setIsFilterModalClosing] = useState(false);

    const closeFilterModal = () => {
        setIsFilterModalClosing(true);
        setTimeout(() => {
            setIsFilterModalOpen(false);
            setIsFilterModalClosing(false);
        }, 180);
    };

    const openFilterModal = () => {
        setIsFilterModalClosing(false);
        setIsFilterModalOpen(true);
    };
    const [isActionsOpen, setIsActionsOpen] = useState(false);
    const actionsRef = useRef<HTMLDivElement>(null);
    const activeTabRef = useRef<HTMLButtonElement>(null);
    const hiddenTabRef = useRef<HTMLButtonElement>(null);
    const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });
    const [kpiPeriod, setKpiPeriod] = useState('30');
    const [brands, setBrands] = useState<{ id: string; name: string; logo?: string }[]>([]);

    useEffect(() => {
        const targetBtn = activeTab === 'active' ? activeTabRef.current : hiddenTabRef.current;
        if (targetBtn) {
            setIndicatorStyle({
                left: targetBtn.offsetLeft,
                width: targetBtn.offsetWidth
            });
        }
    }, [activeTab, activeProductsCount, hiddenProductsCount]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (actionsRef.current && !actionsRef.current.contains(event.target as Node)) {
                setIsActionsOpen(false);
            }
            if (bulkDropdownRef.current && !bulkDropdownRef.current.contains(event.target as Node)) {
                setIsBulkActionsDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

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
            showToast('Erro ao alterar status do produto.', 'error');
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
                    showToast('Já existe um produto com este nome para esta marca.', 'error');
                    return;
                }

                await productService.create(data);
            }

            await loadProducts();
            setIsModalOpen(false);
            setDuplicatingProduct(null);
        } catch (error) {
            console.error('Error creating product:', error);
            showToast('Erro ao criar produto.', 'error');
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
            showToast('Erro ao atualizar produto.', 'error');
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
            showToast('Preços atualizados com sucesso!', 'success');
        } catch (error) {
            console.error('Error updating prices:', error);
            showToast('Erro ao atualizar preços.', 'error');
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
            showToast('Estoque atualizado com sucesso!', 'success');
        } catch (error) {
            console.error('Error updating stock:', error);
            showToast('Erro ao atualizar estoque.', 'error');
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
                showToast('Erro ao excluir produto.', 'error');
            }
        }
    };

    const handleBulkVisibilityToggle = async () => {
        if (selectedIds.size === 0) return;
        const action = activeTab === 'active' ? 'ocultar' : 'exibir';
        setBulkConfirmState({
            isOpen: true,
            title: activeTab === 'active' ? 'Ocultar Produtos' : 'Exibir Produtos',
            message: `Deseja ${action} ${selectedIds.size} produtos selecionados?`,
            onConfirm: async () => {
                try {
                    setIsLoading(true);
                    const newActiveStatus = activeTab === 'hidden'; // If hidden, make active (true). If active, make inactive (false).

                    await Promise.all(Array.from(selectedIds).map(id => productService.update(id, { active: newActiveStatus })));

                    await loadProducts();
                    setSelectedIds(new Set());
                    showToast(`Produtos ${action === 'ocultar' ? 'ocultados' : 'exibidos'} com sucesso!`, 'success');
                } catch (error) {
                    console.error(`Error toggling visibility:`, error);
                    showToast(`Erro ao ${action} produtos.`, 'error');
                } finally {
                    setIsLoading(false);
                }
            }
        });
    };

    const handleBulkDelete = async () => {
        if (selectedIds.size === 0) return;
        setBulkConfirmState({
            isOpen: true,
            title: 'Excluir Produtos',
            message: `Deseja excluir ${selectedIds.size} produtos selecionados?`,
            onConfirm: async () => {
                try {
                    await Promise.all(Array.from(selectedIds).map(id => productService.delete(id)));
                    await loadProducts();
                    setSelectedIds(new Set());
                } catch (error) {
                    console.error('Error deleting products:', error);
                    showToast('Erro ao excluir alguns produtos.', 'error');
                }
            }
        });
    };

    const handleBulkEcommerceToggle = async (explicitState?: boolean) => {
        const targetProducts = selectedIds.size > 0 ? products.filter(p => selectedIds.has(p.id)) : products;
        if (targetProducts.length === 0) return;

        const allVisible = targetProducts.every(p => p.showInEcommerce !== false);
        const newState = explicitState !== undefined ? explicitState : !allVisible;

        // Open system confirmation modal
        setEcommerceConfirmModal({
            isOpen: true,
            targetProducts,
            targetState: newState
        });
    };

    const isAllSelectedEcommerceVisible = useMemo(() => {
        if (selectedIds.size === 0) return false;
        const selected = products.filter(p => selectedIds.has(p.id));
        return selected.length > 0 && selected.every(p => p.showInEcommerce !== false);
    }, [selectedIds, products]);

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

    return (
        <div className="product-list-container">
            {/* KPI Metric Strip */}
            <div style={{
                backgroundColor: 'var(--card-bg)',
                borderRadius: '16px',
                padding: '1.1rem 1.5rem',
                marginBottom: '1.25rem',
                display: 'grid',
                gridTemplateColumns: 'repeat(5, 1fr)',
                gap: '1.25rem',
                alignItems: 'center'
            }}>
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                        <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>TOTAL EM ESTOQUE</span>
                        <Box size={14} color="var(--text-muted)" />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                        <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em' }}>
                            {kpiProducts.reduce((acc, p) => acc + (p.stock || 0), 0)}
                        </span>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>unidades</span>
                    </div>
                </div>

                <div style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.06)', paddingLeft: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                        <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>VENDAS ({kpiPeriod === 'all' ? 'TOTAL' : `${kpiPeriod}D`})</span>
                        <BarChart3 size={14} color="var(--text-muted)" />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                        <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em' }}>
                            {kpiProducts.reduce((acc, p) => acc + (p.sales30d || 0), 0)}
                        </span>
                        <span style={{ fontSize: '11px', color: 'var(--accent-green)', display: 'flex', alignItems: 'center' }}>
                            <ArrowUpRight size={10} /> 12%
                        </span>
                    </div>
                </div>

                <div style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.06)', paddingLeft: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                        <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>VALOR EM ESTOQUE</span>
                        <Wallet size={14} color="var(--text-muted)" />
                    </div>
                    <div>
                        <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em' }}>
                            R$ {kpiProducts.reduce((acc, p) => acc + (p.stock * (p.costPrice || 0)), 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                    </div>
                </div>

                <div
                    style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.06)', paddingLeft: '1.25rem', cursor: 'pointer' }}
                    onClick={() => {
                        setActiveTab('active');
                        setSelectedStatuses(['Esgotado']);
                    }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                        <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>ESGOTADOS</span>
                        <AlertCircle size={14} color="var(--accent-red)" />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                        <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--accent-red)' }}>
                            {kpiProducts.filter(p => p.stock === 0).length}
                        </span>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>reposição</span>
                    </div>
                </div>

                <div
                    style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.06)', paddingLeft: '1.25rem', cursor: 'pointer' }}
                    onClick={() => {
                        setActiveTab('active');
                        setSelectedStatuses(['Baixo estoque']);
                    }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                        <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>BAIXO ESTOQUE</span>
                        <AlertTriangle size={14} color="#f59e0b" />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                        <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em', color: '#f59e0b' }}>
                            {kpiProducts.filter(p => p.stock > 0 && p.stock < (p.minStock || 0)).length}
                        </span>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>atenção</span>
                    </div>
                </div>
            </div>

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

            {/* Single Unified Toolbar Row: Tabs + Search + Filtrar + Period + Action Buttons */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem', width: '100%', flexWrap: 'nowrap' }}>
                {/* Left: Tabs with Animated Orange Indicator */}
                <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', flexShrink: 0, position: 'relative', paddingBottom: '4px' }}>
                    <button
                        ref={activeTabRef}
                        onClick={() => setActiveTab('active')}
                        style={{
                            background: 'none',
                            border: 'none',
                            padding: '0.4rem 0',
                            fontSize: '14px',
                            fontWeight: activeTab === 'active' ? 600 : 500,
                            color: activeTab === 'active' ? 'var(--text-primary)' : 'var(--text-muted)',
                            cursor: 'pointer',
                            transition: 'color 0.2s',
                            whiteSpace: 'nowrap'
                        }}
                    >
                        Ativos ({activeProductsCount})
                    </button>
                    <button
                        ref={hiddenTabRef}
                        onClick={() => setActiveTab('hidden')}
                        style={{
                            background: 'none',
                            border: 'none',
                            padding: '0.4rem 0',
                            fontSize: '14px',
                            fontWeight: activeTab === 'hidden' ? 600 : 500,
                            color: activeTab === 'hidden' ? 'var(--text-primary)' : 'var(--text-muted)',
                            cursor: 'pointer',
                            transition: 'color 0.2s',
                            whiteSpace: 'nowrap'
                        }}
                    >
                        Ocultos ({hiddenProductsCount})
                    </button>

                    {/* Animated Orange Tab Indicator */}
                    <div
                        style={{
                            position: 'absolute',
                            bottom: 0,
                            left: `${indicatorStyle.left}px`,
                            width: `${indicatorStyle.width}px`,
                            height: '2px',
                            backgroundColor: '#f97316',
                            borderRadius: '2px',
                            transition: 'left 0.25s cubic-bezier(0.4, 0, 0.2, 1), width 0.25s cubic-bezier(0.4, 0, 0.2, 1)'
                        }}
                    />
                </div>

                {/* Center: Search Field (Fill Content) */}
                <div className="search-wrapper" style={{ flex: '1 1 auto', minWidth: 0, margin: 0 }}>
                    <Search className="search-icon" size={20} />
                    <input
                        type="text"
                        placeholder="Buscar por nome, SKU ou numeração..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input-field"
                    />
                </div>

                {/* Right: Filtrar Button + Actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
                    <button
                        className="btn-action-outline"
                        onClick={openFilterModal}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            height: '42px',
                            padding: '0 1.1rem',
                            fontSize: '13.5px'
                        }}
                    >
                        <SlidersHorizontal size={16} color="#f97316" />
                        <span>Filtrar</span>
                        {(selectedBrands.length + selectedCategories.length + selectedSubcategories.length + selectedColorations.length + selectedStatuses.length + (kpiPeriod !== '30' ? 1 : 0)) > 0 && (
                            <span style={{
                                backgroundColor: 'var(--accent-blue)',
                                color: '#ffffff',
                                fontSize: '11px',
                                fontWeight: 600,
                                borderRadius: '10px',
                                padding: '2px 7px',
                                marginLeft: '2px'
                            }}>
                                {selectedBrands.length + selectedCategories.length + selectedSubcategories.length + selectedColorations.length + selectedStatuses.length + (kpiPeriod !== '30' ? 1 : 0)}
                            </span>
                        )}
                    </button>

                    {/* Orange Actions Dropdown Button (Transparent with Orange Border) */}
                    <div ref={actionsRef} style={{ position: 'relative' }}>
                        <button
                            onClick={() => setIsActionsOpen(!isActionsOpen)}
                            style={{
                                backgroundColor: 'transparent',
                                color: '#ffffff',
                                border: '1px solid #f97316',
                                borderRadius: '10px',
                                height: '42px',
                                padding: '0 1.1rem',
                                fontSize: '13.5px',
                                fontWeight: 500,
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                cursor: 'pointer',
                                transition: 'all 0.2s'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(249, 115, 22, 0.08)'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                        >
                            <Zap size={16} color="#f97316" />
                            <span>Ações</span>
                            <ChevronDown size={14} color="#ffffff" style={{ transform: isActionsOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
                        </button>

                        {isActionsOpen && (
                            <div style={{
                                position: 'absolute',
                                top: 'calc(100% + 6px)',
                                right: 0,
                                backgroundColor: '#18181b',
                                borderRadius: '12px',
                                padding: '6px',
                                minWidth: '160px',
                                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)',
                                zIndex: 100,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '2px'
                            }}>
                                <button
                                    onClick={() => setIsActionsOpen(false)}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        width: '100%',
                                        padding: '8px 12px',
                                        background: 'none',
                                        border: 'none',
                                        borderRadius: '8px',
                                        color: 'var(--text-primary)',
                                        fontSize: '13px',
                                        cursor: 'pointer',
                                        textAlign: 'left'
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)'}
                                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                >
                                    <Download size={15} color="var(--text-muted)" />
                                    <span>Exportar</span>
                                </button>

                                <button
                                    onClick={() => setIsActionsOpen(false)}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        width: '100%',
                                        padding: '8px 12px',
                                        background: 'none',
                                        border: 'none',
                                        borderRadius: '8px',
                                        color: 'var(--text-primary)',
                                        fontSize: '13px',
                                        cursor: 'pointer',
                                        textAlign: 'left'
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)'}
                                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                >
                                    <Upload size={15} color="var(--text-muted)" />
                                    <span>Importar</span>
                                </button>

                                <button
                                    onClick={() => {
                                        setIsActionsOpen(false);
                                        router.push('/products/kits/new');
                                    }}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        width: '100%',
                                        padding: '8px 12px',
                                        background: 'none',
                                        border: 'none',
                                        borderRadius: '8px',
                                        color: 'var(--text-primary)',
                                        fontSize: '13px',
                                        cursor: 'pointer',
                                        textAlign: 'left'
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)'}
                                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                >
                                    <Box size={15} color="var(--text-muted)" />
                                    <span>Criar Kit</span>
                                </button>

                                {(brandFilter || brandId) && (
                                    <>
                                        <div style={{ height: '1px', backgroundColor: 'rgba(255, 255, 255, 0.08)', margin: '4px 0' }} />
                                        <button
                                            onClick={async () => {
                                                setIsActionsOpen(false);
                                                let targetId = brandId;
                                                if (!targetId && brandFilter) {
                                                    const allBrands = await brandService.getAll();
                                                    const found = allBrands.find(b => b.name.toLowerCase() === brandFilter.toLowerCase());
                                                    if (found) targetId = found.id;
                                                }
                                                if (targetId) {
                                                    router.push(`/brands/${targetId}/edit`);
                                                }
                                            }}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '10px',
                                                width: '100%',
                                                padding: '8px 12px',
                                                background: 'none',
                                                border: 'none',
                                                borderRadius: '8px',
                                                color: 'var(--text-primary)',
                                                fontSize: '13px',
                                                cursor: 'pointer',
                                                textAlign: 'left'
                                            }}
                                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)'}
                                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                        >
                                            <Pencil size={15} color="#f97316" />
                                            <span>Editar Marca</span>
                                        </button>

                                        <button
                                            onClick={() => {
                                                setIsActionsOpen(false);
                                                setIsDeleteBrandModalOpen(true);
                                            }}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '10px',
                                                width: '100%',
                                                padding: '8px 12px',
                                                background: 'none',
                                                border: 'none',
                                                borderRadius: '8px',
                                                color: '#ef4444',
                                                fontSize: '13px',
                                                cursor: 'pointer',
                                                textAlign: 'left'
                                            }}
                                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)'}
                                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                        >
                                            <Trash2 size={15} color="#ef4444" />
                                            <span>Excluir Marca</span>
                                        </button>
                                    </>
                                )}
                            </div>
                        )}
                    </div>

                    <button
                        className="btn-add-product"
                        onClick={() => router.push('/products/new')}
                    >
                        <Plus size={18} /> Novo Produto
                    </button>
                </div>
            </div>

            {/* Filter Modal */}
            {isFilterModalOpen && typeof document !== 'undefined' && createPortal(
                <div
                    className={isFilterModalClosing ? 'modal-backdrop-animate-out' : 'modal-backdrop-animate-in'}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        backdropFilter: 'blur(6px)',
                        zIndex: 9999,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '1rem'
                    }}
                    onClick={closeFilterModal}
                >
                    <div
                        className={isFilterModalClosing ? 'modal-content-animate-out' : 'modal-content-animate-in'}
                        style={{
                            backgroundColor: '#131315',
                            borderRadius: '16px',
                            width: '100%',
                            maxWidth: '540px',
                            padding: '1.5rem',
                            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)',
                            border: 'none',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '1.25rem'
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Header */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <SlidersHorizontal size={20} color="var(--accent-blue)" />
                                <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
                                    Filtros Avançados
                                </h3>
                            </div>
                            <button
                                onClick={closeFilterModal}
                                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Modal Body Grid */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.25rem' }}>
                            <div>
                                <CustomDropdown
                                    label="Período"
                                    value={kpiPeriod}
                                    onChange={setKpiPeriod}
                                    placeholder="Selecione o período"
                                    options={[
                                        { label: 'Últimos 7 dias', value: '7' },
                                        { label: 'Últimos 30 dias', value: '30' },
                                        { label: 'Últimos 90 dias', value: '90' },
                                        { label: 'Todo o período', value: 'all' }
                                    ]}
                                />
                            </div>

                            <div>
                                <CustomDropdown
                                    label="Marca"
                                    value={selectedBrands}
                                    onChange={setSelectedBrands}
                                    searchable={true}
                                    multiple={true}
                                    placeholder="Todas as marcas"
                                    options={brands.map(b => ({ label: b.name, value: b.name, icon: b.logo || undefined }))}
                                />
                            </div>

                            <div>
                                <CustomDropdown
                                    label="Categoria"
                                    value={selectedCategories}
                                    onChange={setSelectedCategories}
                                    multiple={true}
                                    placeholder="Todas as categorias"
                                    options={[
                                        { label: 'Cabelos', value: 'Cabelos' },
                                        { label: 'Elétricos', value: 'Elétricos' },
                                        { label: 'Móveis', value: 'Móveis' },
                                        { label: 'Linhas', value: 'Linhas' }
                                    ]}
                                />
                            </div>

                            <div>
                                <CustomDropdown
                                    label="Subcategoria"
                                    value={selectedSubcategories}
                                    onChange={setSelectedSubcategories}
                                    searchable={true}
                                    multiple={true}
                                    placeholder="Todas as subcategorias"
                                    options={[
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
                                        { label: 'Secadores', value: 'Secadores' },
                                        { label: 'Pranchas', value: 'Pranchas' },
                                        { label: 'Babyliss', value: 'Babyliss' },
                                        { label: 'Modeladores', value: 'Modeladores' },
                                        { label: 'Chapinhas', value: 'Chapinhas' },
                                        { label: 'Escovas Rotativas', value: 'Escovas Rotativas' },
                                        { label: 'Difusores', value: 'Difusores' },
                                        { label: 'Cadeiras', value: 'Cadeiras' },
                                        { label: 'Lavatórios', value: 'Lavatórios' },
                                        { label: 'Espelhos', value: 'Espelhos' },
                                        { label: 'Carrinhos', value: 'Carrinhos' },
                                        { label: 'Bancadas', value: 'Bancadas' },
                                        { label: 'Poltronas', value: 'Poltronas' },
                                        { label: 'Armários', value: 'Armários' },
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

                            <div>
                                <CustomDropdown
                                    label="Status"
                                    value={selectedStatuses}
                                    onChange={setSelectedStatuses}
                                    multiple={true}
                                    placeholder="Todos os status"
                                    options={[
                                        { label: 'Disponível', value: 'Disponível' },
                                        { label: 'Esgotado', value: 'Esgotado' },
                                        { label: 'Baixo estoque', value: 'Baixo estoque' }
                                    ]}
                                />
                            </div>

                            {(selectedSubcategories.includes('Coloração') || selectedSubcategories.includes('Tonalizante')) && (
                                <div style={{ gridColumn: 'span 2' }}>
                                    <CustomDropdown
                                        label="Numeração"
                                        value={selectedColorations}
                                        onChange={setSelectedColorations}
                                        searchable={true}
                                        multiple={true}
                                        placeholder="Todas as numerações"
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
                        </div>

                        {/* Footer */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem', paddingTop: '1rem', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
                            <button
                                onClick={() => {
                                    setSelectedBrands([]);
                                    setSelectedCategories([]);
                                    setSelectedSubcategories([]);
                                    setSelectedColorations([]);
                                    setSelectedStatuses([]);
                                }}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    color: 'var(--text-muted)',
                                    fontSize: '13px',
                                    cursor: 'pointer',
                                    textDecoration: 'underline'
                                }}
                            >
                                Limpar Filtros
                            </button>

                            <button
                                onClick={() => setIsFilterModalOpen(false)}
                                style={{
                                    backgroundColor: 'var(--accent-blue)',
                                    color: '#ffffff',
                                    border: 'none',
                                    borderRadius: '8px',
                                    padding: '0.5rem 1.25rem',
                                    fontSize: '13.5px',
                                    fontWeight: 500,
                                    cursor: 'pointer'
                                }}
                            >
                                Aplicar Filtros
                            </button>
                        </div>
                    </div>
                </div>,
                document.body
            )}

            {/* Bulk Actions Bar */}
            {
                selectedIds.size > 0 && (
                    <div className="animate-fade-in" style={{
                        backgroundColor: 'var(--card-bg)',
                        borderRadius: '12px',
                        marginBottom: '1rem',
                        padding: '0.75rem 1.25rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <span style={{ fontWeight: 400, color: 'var(--foreground)', fontSize: '13.5px' }}>
                                {selectedIds.size} produtos selecionados
                            </span>
                            <div style={{ height: '20px', width: '1px', background: 'var(--border)' }} />
                            {/* Popup Dropdown for Bulk Quick Actions */}
                            <div style={{ position: 'relative' }} ref={bulkDropdownRef}>
                                <button
                                    className="btn-action-outline"
                                    onClick={() => setIsBulkActionsDropdownOpen(!isBulkActionsDropdownOpen)}
                                    style={{
                                        borderColor: '#f97316',
                                        color: 'var(--text-primary)',
                                        gap: '6px'
                                    }}
                                >
                                    <Zap size={16} color="#f97316" /> Ações em Lote <ChevronDown size={14} />
                                </button>

                                {isBulkActionsDropdownOpen && (
                                    <div style={{
                                        position: 'absolute',
                                        top: 'calc(100% + 6px)',
                                        left: 0,
                                        backgroundColor: '#18181b',
                                        borderRadius: '12px',
                                        padding: '6px',
                                        minWidth: '220px',
                                        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)',
                                        border: '1px solid rgba(255, 255, 255, 0.08)',
                                        zIndex: 99999,
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '2px'
                                    }}>
                                        <button
                                            onClick={() => {
                                                setIsBulkActionsDropdownOpen(false);
                                                setIsPriceAdjustmentOpen(true);
                                            }}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '10px',
                                                width: '100%',
                                                padding: '8px 12px',
                                                background: 'none',
                                                border: 'none',
                                                borderRadius: '8px',
                                                color: 'var(--text-primary)',
                                                fontSize: '13px',
                                                cursor: 'pointer',
                                                textAlign: 'left'
                                            }}
                                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)'}
                                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                        >
                                            <DollarSign size={15} color="#f97316" />
                                            <span>Ajustar Preço</span>
                                        </button>

                                        <button
                                            onClick={() => {
                                                setIsBulkActionsDropdownOpen(false);
                                                setIsStockAdjustmentOpen(true);
                                            }}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '10px',
                                                width: '100%',
                                                padding: '8px 12px',
                                                background: 'none',
                                                border: 'none',
                                                borderRadius: '8px',
                                                color: 'var(--text-primary)',
                                                fontSize: '13px',
                                                cursor: 'pointer',
                                                textAlign: 'left'
                                            }}
                                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)'}
                                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                        >
                                            <Box size={15} color="#f97316" />
                                            <span>Ajustar Estoque</span>
                                        </button>

                                        <button
                                            onClick={() => {
                                                setIsBulkActionsDropdownOpen(false);
                                                router.push(`/products/orders/new?ids=${Array.from(selectedIds).join(',')}`);
                                            }}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '10px',
                                                width: '100%',
                                                padding: '8px 12px',
                                                background: 'none',
                                                border: 'none',
                                                borderRadius: '8px',
                                                color: 'var(--text-primary)',
                                                fontSize: '13px',
                                                cursor: 'pointer',
                                                textAlign: 'left'
                                            }}
                                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)'}
                                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                        >
                                            <ShoppingCart size={15} color="#f97316" />
                                            <span>Gerar Pedido</span>
                                        </button>

                                        <button
                                            onClick={() => {
                                                setIsBulkActionsDropdownOpen(false);
                                                handleBulkVisibilityToggle();
                                            }}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '10px',
                                                width: '100%',
                                                padding: '8px 12px',
                                                background: 'none',
                                                border: 'none',
                                                borderRadius: '8px',
                                                color: 'var(--text-primary)',
                                                fontSize: '13px',
                                                cursor: 'pointer',
                                                textAlign: 'left'
                                            }}
                                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)'}
                                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                        >
                                            {activeTab === 'active' ? <EyeOff size={15} color="#f97316" /> : <Eye size={15} color="#f97316" />}
                                            <span>{activeTab === 'active' ? 'Ocultar Selecionados' : 'Exibir Selecionados'}</span>
                                        </button>

                                        <div style={{ height: '1px', backgroundColor: 'rgba(255, 255, 255, 0.08)', margin: '2px 0' }} />

                                        <div
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setIsBulkActionsDropdownOpen(false);
                                                handleBulkEcommerceToggle();
                                            }}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'space-between',
                                                gap: '14px',
                                                width: '100%',
                                                padding: '8px 12px',
                                                background: 'none',
                                                borderRadius: '8px',
                                                color: 'var(--text-primary)',
                                                fontSize: '13px',
                                                cursor: 'pointer',
                                                userSelect: 'none'
                                            }}
                                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)'}
                                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <ShoppingBag size={15} color="#f97316" />
                                                <span>E-commerce</span>
                                            </div>
                                            <div
                                                style={{
                                                    width: '34px',
                                                    height: '18px',
                                                    borderRadius: '9px',
                                                    backgroundColor: isAllSelectedEcommerceVisible ? '#f97316' : 'rgba(255, 255, 255, 0.15)',
                                                    position: 'relative',
                                                    transition: 'background-color 0.2s',
                                                    padding: '2px',
                                                    display: 'flex',
                                                    alignItems: 'center'
                                                }}
                                            >
                                                <div style={{
                                                    width: '14px',
                                                    height: '14px',
                                                    borderRadius: '50%',
                                                    backgroundColor: '#ffffff',
                                                    transform: isAllSelectedEcommerceVisible ? 'translateX(16px)' : 'translateX(0px)',
                                                    transition: 'transform 0.2s ease',
                                                    boxShadow: '0 1px 3px rgba(0,0,0,0.3)'
                                                }} />
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>                        </div>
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
                                    ESTOQUE {renderSortIcon('stock')}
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
                                            <div style={{ position: 'relative', width: '40px', height: '40px', marginRight: '8px', flexShrink: 0 }}>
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
                                                    <div className="product-img-placeholder" style={{ width: '100%', height: '100%' }}><Box size={16} /></div>
                                                )}
                                                {product.showInEcommerce !== false && (
                                                    <div
                                                        title="Exibido no E-commerce"
                                                        style={{
                                                            position: 'absolute',
                                                            bottom: '-2px',
                                                            right: '-2px',
                                                            width: '16px',
                                                            height: '16px',
                                                            borderRadius: '50%',
                                                            backgroundColor: '#f97316',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            boxShadow: '0 1px 4px rgba(0,0,0,0.5)',
                                                            zIndex: 10
                                                        }}
                                                    >
                                                        <ShoppingBag size={10} color="#ffffff" />
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            <div style={{ position: 'relative', width: '40px', height: '40px', marginRight: '8px', flexShrink: 0 }}>
                                                {product.image ? (
                                                    <img src={product.image} alt={product.name} className="product-img-small" style={{ width: '100%', height: '100%', margin: 0 }} />
                                                ) : (
                                                    <div className="product-img-placeholder" style={{ width: '100%', height: '100%' }}><Box size={16} /></div>
                                                )}
                                                {product.showInEcommerce !== false && (
                                                    <div
                                                        title="Exibido no E-commerce"
                                                        style={{
                                                            position: 'absolute',
                                                            bottom: '-2px',
                                                            right: '-2px',
                                                            width: '16px',
                                                            height: '16px',
                                                            borderRadius: '50%',
                                                            backgroundColor: '#f97316',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            boxShadow: '0 1px 4px rgba(0,0,0,0.5)',
                                                            zIndex: 10
                                                        }}
                                                    >
                                                        <ShoppingBag size={10} color="#ffffff" />
                                                    </div>
                                                )}
                                            </div>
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
                                    <div className="actions-cell">
                                        <button
                                            className="icon-btn"
                                            title="Mais opções"
                                            onClick={(e) => handleOpenRowMenu(product, e)}
                                        >
                                            <MoreVertical size={16} color="var(--text-muted)" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Row Actions Portal Menu */}
            {rowMenu && typeof document !== 'undefined' && createPortal(
                <div
                    className="modal-backdrop-animate-in"
                    style={{
                        position: 'fixed',
                        top: `${rowMenu.top}px`,
                        left: `${rowMenu.left}px`,
                        backgroundColor: '#18181b',
                        borderRadius: '12px',
                        padding: '6px',
                        minWidth: '190px',
                        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)',
                        border: 'none',
                        zIndex: 99999,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '2px'
                    }}
                    onClick={(e) => e.stopPropagation()}
                >
                    <button
                        onClick={() => {
                            const p = rowMenu.product;
                            setRowMenu(null);
                            if (p.category === 'Kits') {
                                router.push(`/products/kits/${p.id}/edit`);
                            } else {
                                router.push(`/products/${p.id}`);
                            }
                        }}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            width: '100%',
                            padding: '8px 12px',
                            background: 'none',
                            border: 'none',
                            borderRadius: '8px',
                            color: 'var(--text-primary)',
                            fontSize: '13px',
                            cursor: 'pointer',
                            textAlign: 'left'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                        <Pencil size={15} color="#f97316" />
                        <span>Editar</span>
                    </button>

                    <button
                        onClick={() => {
                            const p = rowMenu.product;
                            setRowMenu(null);
                            setDuplicatingProduct(p);
                            setEditingProduct(null);
                            setIsModalOpen(true);
                        }}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            width: '100%',
                            padding: '8px 12px',
                            background: 'none',
                            border: 'none',
                            borderRadius: '8px',
                            color: 'var(--text-primary)',
                            fontSize: '13px',
                            cursor: 'pointer',
                            textAlign: 'left'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                        <Copy size={15} color="#f97316" />
                        <span>Duplicar</span>
                    </button>

                    <button
                        onClick={() => {
                            const p = rowMenu.product;
                            setRowMenu(null);
                            toggleProductActive(p);
                        }}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            width: '100%',
                            padding: '8px 12px',
                            background: 'none',
                            border: 'none',
                            borderRadius: '8px',
                            color: 'var(--text-primary)',
                            fontSize: '13px',
                            cursor: 'pointer',
                            textAlign: 'left'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                        {rowMenu.product.active !== false ? <EyeOff size={15} color="#f97316" /> : <Eye size={15} color="#f97316" />}
                        <span>{rowMenu.product.active !== false ? 'Ocultar' : 'Exibir'}</span>
                    </button>

                    <div
                        onClick={(e) => {
                            e.stopPropagation();
                            const p = rowMenu.product;
                            setRowMenu(null);
                            const newStatus = !(p.showInEcommerce ?? true);
                            setEcommerceConfirmModal({
                                isOpen: true,
                                targetProducts: [p],
                                targetState: newStatus
                            });
                        }}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '14px',
                            width: '100%',
                            padding: '8px 12px',
                            background: 'none',
                            borderRadius: '8px',
                            color: 'var(--text-primary)',
                            fontSize: '13px',
                            cursor: 'pointer',
                            userSelect: 'none'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <ShoppingBag size={15} color="#f97316" />
                            <span>E-commerce</span>
                        </div>
                        <div
                            style={{
                                width: '34px',
                                height: '18px',
                                borderRadius: '9px',
                                backgroundColor: (rowMenu.product.showInEcommerce !== false) ? '#f97316' : 'rgba(255, 255, 255, 0.15)',
                                position: 'relative',
                                transition: 'background-color 0.2s',
                                padding: '2px',
                                display: 'flex',
                                alignItems: 'center'
                            }}
                        >
                            <div style={{
                                width: '14px',
                                height: '14px',
                                borderRadius: '50%',
                                backgroundColor: '#ffffff',
                                transform: (rowMenu.product.showInEcommerce !== false) ? 'translateX(16px)' : 'translateX(0px)',
                                transition: 'transform 0.2s ease',
                                boxShadow: '0 1px 3px rgba(0,0,0,0.3)'
                            }} />
                        </div>
                    </div>

                    <div style={{ height: '1px', backgroundColor: 'rgba(255, 255, 255, 0.08)', margin: '2px 0' }} />

                    <button
                        onClick={() => {
                            const p = rowMenu.product;
                            setRowMenu(null);
                            setProductToDelete(p.id);
                            setIsConfirmOpen(true);
                        }}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            width: '100%',
                            padding: '8px 12px',
                            background: 'none',
                            border: 'none',
                            borderRadius: '8px',
                            color: '#ef4444',
                            fontSize: '13px',
                            cursor: 'pointer',
                            textAlign: 'left'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                        <Trash2 size={15} color="#ef4444" />
                        <span>Excluir</span>
                    </button>
                </div>,
                document.body
            )}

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

            {/* Ecommerce Confirmation Modal */}
            {ecommerceConfirmModal?.isOpen && typeof document !== 'undefined' && createPortal(
                <div
                    className="modal-backdrop-animate-in"
                    style={{
                        position: 'fixed',
                        inset: 0,
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        backdropFilter: 'blur(6px)',
                        zIndex: 999999,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '1rem'
                    }}
                    onClick={() => setEcommerceConfirmModal(null)}
                >
                    <div
                        className="modal-content-animate-in"
                        style={{
                            backgroundColor: '#131315',
                            borderRadius: '16px',
                            width: '100%',
                            maxWidth: '480px',
                            padding: '1.5rem',
                            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)',
                            border: 'none',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '1.25rem'
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{
                                    padding: '10px',
                                    borderRadius: '12px',
                                    backgroundColor: 'rgba(249, 115, 22, 0.12)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    <ShoppingBag size={22} color="#f97316" />
                                </div>
                                <div>
                                    <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
                                        {ecommerceConfirmModal.targetState ? 'Exibir no E-commerce' : 'Ocultar do E-commerce'}
                                    </h3>
                                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Loja Online</span>
                                </div>
                            </div>
                            <button
                                onClick={() => setEcommerceConfirmModal(null)}
                                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: '1.6', margin: 0 }}>
                            {ecommerceConfirmModal.targetState ? (
                                ecommerceConfirmModal.targetProducts.length === 1 ? (
                                    <>Deseja exibir o produto <strong style={{ color: '#ffffff' }}>"{ecommerceConfirmModal.targetProducts[0].name}"</strong> na sua loja virtual do E-commerce?</>
                                ) : (
                                    <>Deseja exibir os <strong style={{ color: '#ffffff' }}>{ecommerceConfirmModal.targetProducts.length} produtos selecionados</strong> na sua loja virtual do E-commerce?</>
                                )
                            ) : (
                                ecommerceConfirmModal.targetProducts.length === 1 ? (
                                    <>Tem certeza que deseja ocultar o produto <strong style={{ color: '#ffffff' }}>"{ecommerceConfirmModal.targetProducts[0].name}"</strong> do E-commerce? Ele deixará de ser exibido na sua loja online para os clientes.</>
                                ) : (
                                    <>Tem certeza que deseja ocultar os <strong style={{ color: '#ffffff' }}>{ecommerceConfirmModal.targetProducts.length} produtos selecionados</strong> do E-commerce? Eles deixarão de ser exibidos na sua loja online para os clientes.</>
                                )
                            )}
                        </p>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                            <button
                                className="btn-action-outline"
                                onClick={() => setEcommerceConfirmModal(null)}
                                style={{ padding: '0.6rem 1.2rem' }}
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={async () => {
                                    const { targetProducts, targetState } = ecommerceConfirmModal;
                                    setEcommerceConfirmModal(null);
                                    try {
                                        setIsLoading(true);
                                        await Promise.all(targetProducts.map(p => productService.update(p.id, { showInEcommerce: targetState })));
                                        await loadProducts();
                                        setSelectedIds(new Set());
                                    } catch (error) {
                                        console.error('Error toggling e-commerce status:', error);
                                        showToast('Erro ao alterar status do E-commerce.', 'error');
                                    } finally {
                                        setIsLoading(false);
                                    }
                                }}
                                style={{
                                    backgroundColor: '#f97316',
                                    color: '#ffffff',
                                    border: 'none',
                                    padding: '0.6rem 1.4rem',
                                    fontWeight: 500,
                                    fontSize: '13px',
                                    borderRadius: '8px',
                                    cursor: 'pointer'
                                }}
                            >
                                Confirmar
                            </button>
                        </div>
                    </div>
                </div>,
                document.body
            )}

            {/* Confirmation Modal for Delete Brand */}
            <ConfirmModal
                isOpen={isDeleteBrandModalOpen}
                onClose={() => setIsDeleteBrandModalOpen(false)}
                onConfirm={handleDeleteBrand}
                title="Excluir Marca"
                message={`Tem certeza que deseja excluir a marca "${brandFilter || ''}"? Esta ação removerá a marca e desvinculará todos os produtos associados no sistema.`}
                confirmText="Excluir Marca"
                cancelText="Cancelar"
                type="danger"
            />

            {/* Confirmation Modal for Bulk Actions */}
            <ConfirmModal
                isOpen={bulkConfirmState.isOpen}
                onClose={() => setBulkConfirmState(prev => ({ ...prev, isOpen: false }))}
                onConfirm={bulkConfirmState.onConfirm}
                title={bulkConfirmState.title}
                message={bulkConfirmState.message}
            />

            <ToastContainer toasts={toasts} onClose={id => setToasts(prev => prev.filter(t => t.id !== id))} />
        </div>
    );
}
