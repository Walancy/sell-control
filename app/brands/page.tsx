"use client";

import React, { useState, useMemo } from 'react';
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
    MoreHorizontal,
    Eye,
    Trash2,
    ArrowUpDown,
    ArrowUp,
    ArrowDown
} from 'lucide-react';
import { useEffect } from 'react';
import { brandService } from '@/lib/services/brandService';
import { Brand } from '@/lib/types';
import { CustomDropdown } from '@/components/ui/CustomDropdown';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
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
    const [kpiPeriod, setKpiPeriod] = useState('30');
    const [sortConfig, setSortConfig] = useState<SortConfig>({ key: '', direction: 'asc' });
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [brandToDelete, setBrandToDelete] = useState<string | null>(null);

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
            ? <ArrowUp size={12} color="var(--accent-blue)" />
            : <ArrowDown size={12} color="var(--accent-blue)" />;
    };

    const handleDelete = (id: string) => {
        setBrandToDelete(id);
        setIsConfirmOpen(true);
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
                alert('Erro ao excluir marca.');
            }
        }
    };

    const filteredBrands = useMemo(() => {
        let result = brands.filter(b =>
            b.name.toLowerCase().includes(searchTerm.toLowerCase())
        );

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
    }, [brands, searchTerm, sortConfig]);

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
            <div className="animate-fade-in">
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                    <div>
                        <h1 style={{ fontSize: '28px', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '4px' }}>Gestão de Marcas</h1>
                        <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Monitore o desempenho e gerencie suas marcas parceiras</p>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button className="btn-action-outline" style={{ padding: '0.625rem 1.25rem', fontSize: '14px' }}>
                            <Download size={18} /> Exportar
                        </button>
                        <button
                            className="btn-add-product"
                            style={{ padding: '0.625rem 1.25rem', fontSize: '14px' }}
                            onClick={() => router.push('/brands/new')}
                        >
                            <Plus size={18} /> Nova Marca
                        </button>
                    </div>
                </div>

                {/* KPIs Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)' }}>Visão Geral</h2>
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

                {/* KPI Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '2.5rem' }}>
                    <div className="card stat-card-premium">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <p className="label" style={{ margin: 0, fontSize: '10px', letterSpacing: '0.05em' }}>FATURAMENTO TOTAL</p>
                            <DollarSign size={14} color="var(--text-muted)" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                            <h2 style={{ fontSize: '22px', fontWeight: 800, margin: 0 }}>R$ {totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h2>
                            <span style={{ fontSize: '11px', color: 'var(--accent-green)', fontWeight: 600, display: 'flex', alignItems: 'center' }}>
                                <ArrowUpRight size={10} /> 15.4%
                            </span>
                        </div>
                    </div>

                    <div className="card stat-card-premium">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <p className="label" style={{ margin: 0, fontSize: '10px', letterSpacing: '0.05em' }}>VENDAS CONSOLIDADAS</p>
                            <BarChart3 size={14} color="var(--text-muted)" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                            <h2 style={{ fontSize: '22px', fontWeight: 800, margin: 0 }}>{totalSales.toLocaleString('pt-BR')}</h2>
                            <span style={{ fontSize: '11px', color: 'var(--accent-green)', fontWeight: 600 }}>+120 este mês</span>
                        </div>
                    </div>

                    <div className="card stat-card-premium">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <p className="label" style={{ margin: 0, fontSize: '10px', letterSpacing: '0.05em' }}>PRODUTOS NO CATÁLOGO</p>
                            <Package size={14} color="var(--text-muted)" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                            <h2 style={{ fontSize: '22px', fontWeight: 800, margin: 0 }}>{totalProducts}</h2>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>Em {brands.length} marcas</span>
                        </div>
                    </div>
                </div>

                {/* Filters Section */}
                <div className="filters-container">
                    <div className="search-wrapper" style={{ maxWidth: '400px' }}>
                        <Search size={18} className="search-icon" />
                        <input
                            type="text"
                            placeholder="Buscar marcas parceiras..."
                            className="search-input-field"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {/* Table Section */}
                <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Lista de Marcas</h3>
                    <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{filteredBrands.length} marcas encontradas</p>
                </div>

                <div className="table-wrapper">
                    <table className="products-table">
                        <thead>
                            <tr>
                                <th onClick={() => handleSort('name')} style={{ cursor: 'pointer' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        MARCA
                                        {renderSortIcon('name')}
                                    </div>
                                </th>
                                <th onClick={() => handleSort('productCount')} style={{ cursor: 'pointer' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        PRODUTOS
                                        {renderSortIcon('productCount')}
                                    </div>
                                </th>
                                <th onClick={() => handleSort('totalSales')} style={{ cursor: 'pointer' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        VENDAS
                                        {renderSortIcon('totalSales')}
                                    </div>
                                </th>
                                <th onClick={() => handleSort('revenue')} style={{ cursor: 'pointer' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        FATURAMENTO
                                        {renderSortIcon('revenue')}
                                    </div>
                                </th>
                                <th onClick={() => handleSort('growth')} style={{ cursor: 'pointer' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        CRESCIMENTO
                                        {renderSortIcon('growth')}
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
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                            <div style={{ width: '28px', height: '28px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <img src={brand.logo} alt={brand.name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                                            </div>
                                            <span style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)' }}>{brand.name}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <span style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: '13px' }}>{brand.productCount} itens</span>
                                    </td>
                                    <td>
                                        <span style={{ fontWeight: 600, fontSize: '14px' }}>{brand.totalSales.toLocaleString('pt-BR')} un</span>
                                    </td>
                                    <td>
                                        <span style={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: '14px' }}>R$ {brand.revenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: brand.growth >= 0 ? 'var(--accent-green)' : 'var(--accent-red)', fontWeight: 700, fontSize: '13px' }}>
                                            {brand.growth >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                                            {Math.abs(brand.growth)}%
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`status-pill ${brand.status === 'Ativo' ? 'status-active' : 'status-draft'}`}>
                                            {brand.status}
                                        </span>
                                    </td>
                                    <td onClick={(e) => e.stopPropagation()}>
                                        <div className="actions-cell">
                                            <button className="icon-btn" title="Ver Detalhes" onClick={() => router.push(`/brands/${brand.id}`)}>
                                                <Eye size={16} />
                                            </button>
                                            <button className="icon-btn" title="Excluir" onClick={() => handleDelete(brand.id)}>
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <ConfirmModal
                    isOpen={isConfirmOpen}
                    onClose={() => setIsConfirmOpen(false)}
                    onConfirm={confirmDelete}
                    title="Excluir Marca"
                    message="Tem certeza que deseja excluir esta marca? Todos os produtos vinculados a ela continuarão existindo, mas perderão a associação com a marca."
                />
            </div>
        </AppLayout>
    );
}
