"use client";

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { AppLayout } from '@/components/layout/AppLayout';
import {
    Tag,
    Plus,
    Search,
    Download,
    TrendingUp,
    TrendingDown,
    Package,
    BarChart3,
    DollarSign,
    ArrowUpRight,
    Eye,
    Trash2,
    ArrowUpDown,
    ArrowUp,
    ArrowDown,
    Zap,
    ChevronDown,
    SlidersHorizontal,
    Upload,
    MoreVertical,
    Power,
    PowerOff
} from 'lucide-react';
import { brandService } from '@/lib/services/brandService';
import { Brand } from '@/lib/types';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { ToastContainer, ToastMessage } from '@/components/ui/Toast';
import { LoadingBar } from '@/components/ui/LoadingBar';

type SortConfig = {
    key: keyof Brand | '';
    direction: 'asc' | 'desc';
};

export default function BrandsPage() {
    const router = useRouter();
    const [brands, setBrands] = useState<Brand[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState<'all' | 'active' | 'inactive'>('all');
    const [kpiPeriod, setKpiPeriod] = useState('30');
    const [sortConfig, setSortConfig] = useState<SortConfig>({ key: '', direction: 'asc' });
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [brandToDelete, setBrandToDelete] = useState<string | null>(null);
    const [isBulkDeleteConfirmOpen, setIsBulkDeleteConfirmOpen] = useState(false);
    const [toasts, setToasts] = useState<ToastMessage[]>([]);
    const showToast = (message: string, type: ToastMessage['type'] = 'success') => {
        setToasts(prev => [...prev, { id: Date.now().toString(), message, type }]);
    };

    // Selection & Bulk Actions State
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [isBulkActionsDropdownOpen, setIsBulkActionsDropdownOpen] = useState(false);
    const bulkDropdownRef = useRef<HTMLDivElement>(null);

    // Dropdown & Tabs Ref State
    const [isActionsOpen, setIsActionsOpen] = useState(false);
    const actionsRef = useRef<HTMLDivElement>(null);
    const allTabRef = useRef<HTMLButtonElement>(null);
    const activeTabRef = useRef<HTMLButtonElement>(null);
    const inactiveTabRef = useRef<HTMLButtonElement>(null);
    const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });

    // Row Menu Portal State
    const [rowMenu, setRowMenu] = useState<{ brandId: string; top: number; left: number } | null>(null);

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

    const handleOpenRowMenu = (brandId: string, e: React.MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        const rect = e.currentTarget.getBoundingClientRect();
        setRowMenu({
            brandId,
            top: rect.bottom + 4,
            left: Math.max(10, rect.right - 180)
        });
    };

    useEffect(() => {
        loadBrands();
    }, []);

    const loadBrands = async () => {
        try {
            setIsLoading(true);
            const data = await brandService.getAll();
            setBrands(data);
        } catch (error) {
            console.error('Error loading brands:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const activeBrandsCount = useMemo(() => brands.filter(b => b.status === 'Ativo').length, [brands]);
    const inactiveBrandsCount = useMemo(() => brands.filter(b => b.status !== 'Ativo').length, [brands]);

    // Animated Tab Indicator
    useEffect(() => {
        let targetBtn = allTabRef.current;
        if (activeTab === 'active') targetBtn = activeTabRef.current;
        if (activeTab === 'inactive') targetBtn = inactiveTabRef.current;

        if (targetBtn) {
            setIndicatorStyle({
                left: targetBtn.offsetLeft,
                width: targetBtn.offsetWidth
            });
        }
    }, [activeTab, brands.length, activeBrandsCount, inactiveBrandsCount]);

    // Handle outside click for Actions Dropdowns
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

    const handleSort = (key: keyof Brand) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const renderSortIcon = (key: keyof Brand) => {
        if (sortConfig.key !== key) return <ArrowUpDown size={12} color="var(--text-muted)" />;
        return sortConfig.direction === 'asc'
            ? <ArrowUp size={12} color="#f97316" />
            : <ArrowDown size={12} color="#f97316" />;
    };

    const handleDelete = (id: string) => {
        setBrandToDelete(id);
        setIsConfirmOpen(true);
    };

    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            const allIds = new Set(filteredBrands.map(b => b.id));
            setSelectedIds(allIds);
        } else {
            setSelectedIds(new Set());
        }
    };

    const handleSelectBrand = (id: string) => {
        setSelectedIds(prev => {
            const next = new Set(prev);
            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }
            return next;
        });
    };

    const [statusConfirmModal, setStatusConfirmModal] = useState<{
        brand: Brand;
        nextStatus: 'Ativo' | 'Inativo';
    } | null>(null);

    const [bulkStatusConfirmModal, setBulkStatusConfirmModal] = useState<'Ativo' | 'Inativo' | null>(null);

    const requestToggleBrandStatus = (brand: Brand) => {
        const nextStatus = brand.status === 'Ativo' ? 'Inativo' : 'Ativo';
        setStatusConfirmModal({ brand, nextStatus });
    };

    const confirmToggleBrandStatus = async () => {
        if (!statusConfirmModal) return;
        const { brand, nextStatus } = statusConfirmModal;
        try {
            setIsLoading(true);
            await brandService.toggleStatus(brand.id, nextStatus);
            await loadBrands();
        } catch (error) {
            console.error('Error toggling brand status:', error);
            showToast('Erro ao alterar status da marca.', 'error');
        } finally {
            setIsLoading(false);
            setStatusConfirmModal(null);
        }
    };

    const requestBulkStatusChange = (nextStatus: 'Ativo' | 'Inativo') => {
        if (selectedIds.size === 0) return;
        setBulkStatusConfirmModal(nextStatus);
    };

    const confirmBulkStatusChange = async () => {
        if (!bulkStatusConfirmModal || selectedIds.size === 0) return;
        try {
            setIsLoading(true);
            await brandService.bulkUpdateStatus(Array.from(selectedIds), bulkStatusConfirmModal);
            await loadBrands();
            setSelectedIds(new Set());
            setIsBulkActionsDropdownOpen(false);
        } catch (error) {
            console.error('Error in bulk status update:', error);
            showToast('Erro ao atualizar marcas em lote.', 'error');
        } finally {
            setIsLoading(false);
            setBulkStatusConfirmModal(null);
        }
    };

    const handleBulkDelete = () => {
        if (selectedIds.size === 0) return;
        setIsBulkDeleteConfirmOpen(true);
    };

    const confirmBulkDelete = async () => {
        try {
            setIsLoading(true);
            await Promise.all(Array.from(selectedIds).map(id => brandService.delete(id)));
            await loadBrands();
            setSelectedIds(new Set());
        } catch (error) {
            console.error('Error deleting brands:', error);
            showToast('Erro ao excluir algumas marcas.', 'error');
        } finally {
            setIsLoading(false);
            setIsBulkDeleteConfirmOpen(false);
        }
    };

    const confirmDelete = async () => {
        if (brandToDelete) {
            try {
                await brandService.delete(brandToDelete);
                setBrands(brands.filter(b => b.id !== brandToDelete));
                setBrandToDelete(null);
                setIsConfirmOpen(false);
            } catch (error) {
                console.error('Error deleting brand:', error);
                showToast('Erro ao excluir marca.', 'error');
            }
        }
    };

    const filteredBrands = useMemo(() => {
        let result = brands.filter(b => {
            const matchesSearch = b.name.toLowerCase().includes(searchTerm.toLowerCase());
            if (activeTab === 'active') return matchesSearch && b.status === 'Ativo';
            if (activeTab === 'inactive') return matchesSearch && b.status !== 'Ativo';
            return matchesSearch;
        });

        if (sortConfig.key) {
            result.sort((a, b) => {
                const aValue = a[sortConfig.key as keyof Brand];
                const bValue = b[sortConfig.key as keyof Brand];
                if (aValue === undefined || bValue === undefined) return 0;
                if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
                if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
                return 0;
            });
        }

        return result;
    }, [brands, searchTerm, activeTab, sortConfig]);

    const totalRevenue = brands.reduce((acc, b) => acc + b.revenue, 0);
    const totalSales = brands.reduce((acc, b) => acc + b.totalSales, 0);
    const totalProducts = brands.reduce((acc, b) => acc + b.productCount, 0);

    if (isLoading) {
        return (
            <AppLayout>
                <LoadingBar />
            </AppLayout>
        );
    }

    return (
        <AppLayout>
            <ToastContainer toasts={toasts} onClose={id => setToasts(prev => prev.filter(t => t.id !== id))} />
            <div className="animate-fade-in">
                {/* KPI Metric Strip */}
                <div style={{
                    backgroundColor: 'var(--card-bg)',
                    borderRadius: '16px',
                    padding: '1.1rem 1.5rem',
                    marginBottom: '1.25rem',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    gap: '1.25rem',
                    alignItems: 'center'
                }}>
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>FATURAMENTO TOTAL</span>
                            <DollarSign size={14} color="var(--text-muted)" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                            <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em' }}>
                                R$ {totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </span>
                            <span style={{ fontSize: '11px', color: 'var(--accent-green)', fontWeight: 500, display: 'flex', alignItems: 'center' }}>
                                <ArrowUpRight size={10} /> +15.4%
                            </span>
                        </div>
                    </div>

                    <div style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.06)', paddingLeft: '1.25rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>VENDAS CONSOLIDADAS</span>
                            <BarChart3 size={14} color="var(--text-muted)" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                            <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em' }}>
                                {totalSales.toLocaleString('pt-BR')}
                            </span>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>unidades</span>
                        </div>
                    </div>

                    <div style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.06)', paddingLeft: '1.25rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>PRODUTOS NO CATÁLOGO</span>
                            <Package size={14} color="var(--text-muted)" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                            <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em' }}>
                                {totalProducts}
                            </span>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>itens vinculados</span>
                        </div>
                    </div>

                    <div style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.06)', paddingLeft: '1.25rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>MARCAS PARCEIRAS</span>
                            <Tag size={14} color="var(--text-muted)" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                            <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em' }}>
                                {brands.length}
                            </span>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>cadastradas</span>
                        </div>
                    </div>
                </div>

                {/* Unified Toolbar Row (Tabs + Search + Orange Actions + Add Button) */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    marginBottom: '1.25rem',
                    flexWrap: 'nowrap'
                }}>
                    {/* Left: Tab Selector with Animated Orange Indicator */}
                    <div style={{
                        position: 'relative',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        backgroundColor: 'transparent',
                        paddingBottom: '2px'
                    }}>
                        <button
                            ref={allTabRef}
                            onClick={() => setActiveTab('all')}
                            style={{
                                background: 'none',
                                border: 'none',
                                padding: '0.5rem 0.85rem',
                                fontSize: '13.5px',
                                fontWeight: activeTab === 'all' ? 500 : 400,
                                color: activeTab === 'all' ? '#ffffff' : 'var(--text-muted)',
                                cursor: 'pointer',
                                transition: 'color 0.2s'
                            }}
                        >
                            Todas ({brands.length})
                        </button>
                        <button
                            ref={activeTabRef}
                            onClick={() => setActiveTab('active')}
                            style={{
                                background: 'none',
                                border: 'none',
                                padding: '0.5rem 0.85rem',
                                fontSize: '13.5px',
                                fontWeight: activeTab === 'active' ? 500 : 400,
                                color: activeTab === 'active' ? '#ffffff' : 'var(--text-muted)',
                                cursor: 'pointer',
                                transition: 'color 0.2s'
                            }}
                        >
                            Ativas ({activeBrandsCount})
                        </button>
                        <button
                            ref={inactiveTabRef}
                            onClick={() => setActiveTab('inactive')}
                            style={{
                                background: 'none',
                                border: 'none',
                                padding: '0.5rem 0.85rem',
                                fontSize: '13.5px',
                                fontWeight: activeTab === 'inactive' ? 500 : 400,
                                color: activeTab === 'inactive' ? '#ffffff' : 'var(--text-muted)',
                                cursor: 'pointer',
                                transition: 'color 0.2s'
                            }}
                        >
                            Inativas ({inactiveBrandsCount})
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

                    {/* Center: Search Field */}
                    <div className="search-wrapper" style={{ flex: 1, margin: 0 }}>
                        <Search className="search-icon" size={20} />
                        <input
                            type="text"
                            placeholder="Buscar marca por nome..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="search-input-field"
                        />
                    </div>

                    {/* Right: Actions Button + New Brand Button */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
                        {/* Orange Actions Dropdown */}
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
                                </div>
                            )}
                        </div>

                        <button
                            className="btn-add-product"
                            onClick={() => router.push('/brands/new')}
                        >
                            <Plus size={18} /> Nova Marca
                        </button>
                    </div>
                </div>

                {/* Bulk Actions Bar */}
                {selectedIds.size > 0 && (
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
                                {selectedIds.size} marca(s) selecionada(s)
                            </span>
                            <div style={{ height: '20px', width: '1px', background: 'var(--border)' }} />

                            {/* Popup Dropdown for Bulk Actions */}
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
                                                requestBulkStatusChange('Ativo');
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
                                            <Power size={15} color="#22c55e" />
                                            <span>Ativar Selecionadas</span>
                                        </button>

                                        <button
                                            onClick={() => {
                                                setIsBulkActionsDropdownOpen(false);
                                                requestBulkStatusChange('Inativo');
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
                                            <PowerOff size={15} color="#ef4444" />
                                            <span>Desativar Selecionadas</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <button
                                className="btn-action-outline"
                                style={{ borderColor: '#ef4444', color: '#ef4444' }}
                                onClick={handleBulkDelete}
                            >
                                <Trash2 size={16} /> Excluir Selecionadas
                            </button>
                        </div>
                    </div>
                )}

                {/* Table Section */}
                <div className="table-wrapper">
                    <table className="products-table">
                        <thead>
                            <tr>
                                <th style={{ width: '40px' }}>
                                    <label className="checkbox-container">
                                        <input
                                            type="checkbox"
                                            checked={filteredBrands.length > 0 && selectedIds.size === filteredBrands.length}
                                            onChange={handleSelectAll}
                                        />
                                        <span className="checkmark"></span>
                                    </label>
                                </th>
                                <th onClick={() => handleSort('name')} style={{ cursor: 'pointer' }}>
                                    <div className="sortable-header">
                                        MARCA {renderSortIcon('name')}
                                    </div>
                                </th>
                                <th onClick={() => handleSort('productCount')} style={{ cursor: 'pointer' }}>
                                    <div className="sortable-header">
                                        PRODUTOS {renderSortIcon('productCount')}
                                    </div>
                                </th>
                                <th onClick={() => handleSort('totalSales')} style={{ cursor: 'pointer' }}>
                                    <div className="sortable-header">
                                        VENDAS {renderSortIcon('totalSales')}
                                    </div>
                                </th>
                                <th onClick={() => handleSort('revenue')} style={{ cursor: 'pointer' }}>
                                    <div className="sortable-header">
                                        FATURAMENTO {renderSortIcon('revenue')}
                                    </div>
                                </th>
                                <th onClick={() => handleSort('growth')} style={{ cursor: 'pointer' }}>
                                    <div className="sortable-header">
                                        CRESCIMENTO {renderSortIcon('growth')}
                                    </div>
                                </th>
                                <th>STATUS</th>
                                <th className="text-right-header">AÇÕES</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredBrands.map(brand => (
                                <tr
                                    key={brand.id}
                                    onClick={() => router.push(`/brands/${brand.id}`)}
                                    style={{ cursor: 'pointer' }}
                                >
                                    <td onClick={(e) => e.stopPropagation()}>
                                        <label className="checkbox-container">
                                            <input
                                                type="checkbox"
                                                checked={selectedIds.has(brand.id)}
                                                onChange={() => handleSelectBrand(brand.id)}
                                            />
                                            <span className="checkmark"></span>
                                        </label>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                                            <div style={{
                                                width: '32px',
                                                height: '32px',
                                                borderRadius: '8px',
                                                backgroundColor: brand.logo ? 'transparent' : 'rgba(255, 255, 255, 0.05)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                overflow: 'hidden'
                                            }}>
                                                {brand.logo ? (
                                                    <img src={brand.logo} alt={brand.name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                                                ) : (
                                                    <Tag size={16} color="var(--text-muted)" />
                                                )}
                                            </div>
                                            <span style={{ fontWeight: 500, fontSize: '14px', color: 'var(--text-primary)' }}>{brand.name}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: '13px' }}>{brand.productCount} itens</span>
                                    </td>
                                    <td>
                                        <span style={{ fontWeight: 400, fontSize: '14px' }}>{brand.totalSales.toLocaleString('pt-BR')} un</span>
                                    </td>
                                    <td>
                                        <span style={{ color: 'var(--text-primary)', fontWeight: 500, fontSize: '14px' }}>R$ {brand.revenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: brand.growth >= 0 ? 'var(--accent-green)' : 'var(--accent-red)', fontWeight: 500, fontSize: '13px' }}>
                                            {brand.growth >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                                            {Math.abs(brand.growth)}%
                                        </div>
                                    </td>
                                    <td>
                                        <span
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                requestToggleBrandStatus(brand);
                                            }}
                                            className={`status-pill ${brand.status === 'Ativo' ? 'status-active' : 'status-draft'}`}
                                            style={{ cursor: 'pointer' }}
                                            title="Clique para alterar status da marca"
                                        >
                                            {brand.status}
                                        </span>
                                    </td>
                                    <td onClick={(e) => e.stopPropagation()}>
                                        <div className="actions-cell">
                                            <button
                                                className="icon-btn"
                                                title="Mais opções"
                                                onClick={(e) => handleOpenRowMenu(brand.id, e)}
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
                            minWidth: '180px',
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
                                const id = rowMenu.brandId;
                                setRowMenu(null);
                                router.push(`/brands/${id}`);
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
                            <Eye size={15} color="#f97316" />
                            <span>Ver Detalhes</span>
                        </button>

                        <button
                            onClick={() => {
                                const id = rowMenu.brandId;
                                const brand = brands.find(b => b.id === id);
                                setRowMenu(null);
                                if (brand) {
                                    requestToggleBrandStatus(brand);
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
                            {brands.find(b => b.id === rowMenu.brandId)?.status === 'Ativo' ? (
                                <>
                                    <PowerOff size={15} color="#ef4444" />
                                    <span>Desativar Marca</span>
                                </>
                            ) : (
                                <>
                                    <Power size={15} color="#22c55e" />
                                    <span>Ativar Marca</span>
                                </>
                            )}
                        </button>

                        <div style={{ height: '1px', backgroundColor: 'rgba(255, 255, 255, 0.08)', margin: '2px 0' }} />

                        <button
                            onClick={() => {
                                const id = rowMenu.brandId;
                                setRowMenu(null);
                                handleDelete(id);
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

                {/* Confirmation Modal for Delete Single Brand */}
                <ConfirmModal
                    isOpen={isConfirmOpen}
                    onClose={() => setIsConfirmOpen(false)}
                    onConfirm={confirmDelete}
                    title="Excluir Marca"
                    message="Tem certeza que deseja excluir esta marca? Todos os produtos vinculados a ela continuarão existindo, mas perderão a associação com a marca."
                />

                {/* Confirmation Modal for Single Brand Status Toggle */}
                <ConfirmModal
                    isOpen={!!statusConfirmModal}
                    onClose={() => setStatusConfirmModal(null)}
                    onConfirm={confirmToggleBrandStatus}
                    title={statusConfirmModal?.nextStatus === 'Inativo' ? 'Desativar Marca' : 'Ativar Marca'}
                    message={statusConfirmModal?.nextStatus === 'Inativo'
                        ? `Tem certeza que deseja desativar a marca "${statusConfirmModal?.brand.name}"? Todos os produtos vinculados a esta marca serão ocultados da lista de produtos e do e-commerce.`
                        : `Tem certeza que deseja ativar a marca "${statusConfirmModal?.brand.name}"? Todos os produtos vinculados a esta marca serão reexibidos na lista de produtos e no e-commerce.`}
                    confirmText={statusConfirmModal?.nextStatus === 'Inativo' ? 'Desativar Marca' : 'Ativar Marca'}
                    cancelText="Cancelar"
                    type={statusConfirmModal?.nextStatus === 'Inativo' ? 'danger' : 'info'}
                />

                {/* Confirmation Modal for Bulk Brand Status Toggle */}
                <ConfirmModal
                    isOpen={!!bulkStatusConfirmModal}
                    onClose={() => setBulkStatusConfirmModal(null)}
                    onConfirm={confirmBulkStatusChange}
                    title={bulkStatusConfirmModal === 'Inativo' ? 'Desativar Marcas em Lote' : 'Ativar Marcas em Lote'}
                    message={`Tem certeza que deseja ${bulkStatusConfirmModal === 'Inativo' ? 'desativar' : 'ativar'} as ${selectedIds.size} marca(s) selecionada(s)? Todos os produtos associados serão ${bulkStatusConfirmModal === 'Inativo' ? 'ocultados' : 'exibidos'} na lista de produtos e no e-commerce.`}
                    confirmText={bulkStatusConfirmModal === 'Inativo' ? 'Desativar Selecionadas' : 'Ativar Selecionadas'}
                    cancelText="Cancelar"
                    type={bulkStatusConfirmModal === 'Inativo' ? 'danger' : 'info'}
                />

                {/* Confirmation Modal for Bulk Brand Delete */}
                <ConfirmModal
                    isOpen={isBulkDeleteConfirmOpen}
                    onClose={() => setIsBulkDeleteConfirmOpen(false)}
                    onConfirm={confirmBulkDelete}
                    title="Excluir Marcas em Lote"
                    message={`Deseja excluir ${selectedIds.size} marca(s) selecionada(s)?`}
                    confirmText="Excluir"
                    cancelText="Cancelar"
                    type="danger"
                />
            </div>
        </AppLayout>
    );
}
