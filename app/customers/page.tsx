"use client";

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import {
    Search,
    Download,
    Plus,
    Eye,
    Trash2,
    Users,
    UserCheck,
    TrendingUp,
    DollarSign,
    MoreHorizontal,
    MoreVertical,
    ArrowUpDown,
    ArrowUp,
    ArrowDown,
    Zap,
    ChevronDown,
    Wallet
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Customer } from '@/lib/types';
import { customerService } from '@/lib/services/customerService';
import { orderService } from '@/lib/services/orderService';
import { supabase } from '@/lib/supabase';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { ToastContainer, ToastMessage } from '@/components/ui/Toast';
import { LoadingBar } from '@/components/ui/LoadingBar';

type SortConfig = {
    key: keyof Customer | '';
    direction: 'asc' | 'desc';
};

export default function CustomersPage() {
    const router = useRouter();
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState<'all' | 'active' | 'inactive'>('all');
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [customerToDelete, setCustomerToDelete] = useState<string | null>(null);
    const [sortConfig, setSortConfig] = useState<SortConfig>({ key: '', direction: 'asc' });
    const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
    const [isDebtModalOpen, setIsDebtModalOpen] = useState(false);
    const [debtModalType, setDebtModalType] = useState<'add' | 'subtract'>('add');
    const [debtAmount, setDebtAmount] = useState('');
    const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
    const [isRecalcConfirmOpen, setIsRecalcConfirmOpen] = useState(false);
    const [toasts, setToasts] = useState<ToastMessage[]>([]);
    const showToast = (message: string, type: ToastMessage['type'] = 'success') => {
        setToasts(prev => [...prev, { id: Date.now().toString(), message, type }]);
    };

    // Dropdown & Tabs Ref State
    const [isActionsOpen, setIsActionsOpen] = useState(false);
    const actionsRef = useRef<HTMLDivElement>(null);
    const allTabRef = useRef<HTMLButtonElement>(null);
    const activeTabRef = useRef<HTMLButtonElement>(null);
    const inactiveTabRef = useRef<HTMLButtonElement>(null);
    const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });

    // Row Menu Portal State
    const [rowMenu, setRowMenu] = useState<{ customerId: string; top: number; left: number } | null>(null);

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

    const handleOpenRowMenu = (customerId: string, e: React.MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        const rect = e.currentTarget.getBoundingClientRect();
        setRowMenu({
            customerId,
            top: rect.bottom + 4,
            left: Math.max(10, rect.right - 180)
        });
    };

    useEffect(() => {
        loadCustomers();
    }, []);

    const loadCustomers = async () => {
        try {
            setIsLoading(true);

            const [customersData, ordersData, paymentsData] = await Promise.all([
                customerService.getAll(),
                orderService.getAll(),
                supabase.from('customer_payments').select('*')
            ]);

            const customersWithRealDebt = customersData.map(customer => {
                const customerOrders = ordersData.filter(o => o.customer_id === customer.id);
                const totalSpent = customerOrders.reduce((sum, order) => sum + order.total, 0);

                const customerPayments = paymentsData.data?.filter(p => p.customer_id === customer.id) || [];
                const totalPaid = customerPayments.reduce((sum, payment) => sum + payment.amount, 0);

                const ordersDebt = totalSpent - totalPaid;
                const realDebt = ordersDebt + (customer.standalone_debt || 0);

                return {
                    ...customer,
                    totalDebt: realDebt,
                    totalSpent: totalSpent
                };
            });

            setCustomers(customersWithRealDebt);
        } catch (error) {
            console.error('Error loading customers:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const activeCustomersCount = useMemo(() => customers.filter(c => c.status === 'Ativo').length, [customers]);
    const inactiveCustomersCount = useMemo(() => customers.filter(c => c.status !== 'Ativo').length, [customers]);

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
    }, [activeTab, customers.length, activeCustomersCount, inactiveCustomersCount]);

    // Handle outside click for Actions Dropdown
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (actionsRef.current && !actionsRef.current.contains(event.target as Node)) {
                setIsActionsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSort = (key: keyof Customer) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const renderSortIcon = (key: keyof Customer) => {
        if (sortConfig.key !== key) return <ArrowUpDown size={12} color="var(--text-muted)" />;
        return sortConfig.direction === 'asc'
            ? <ArrowUp size={12} color="#f97316" />
            : <ArrowDown size={12} color="#f97316" />;
    };

    const handleDelete = (id: string) => {
        setCustomerToDelete(id);
        setIsConfirmOpen(true);
    };

    const confirmDelete = async () => {
        if (customerToDelete) {
            try {
                await customerService.delete(customerToDelete);
                setCustomers(customers.filter(c => c.id !== customerToDelete));
                setIsConfirmOpen(false);
                setCustomerToDelete(null);
            } catch (error) {
                console.error('Error deleting customer:', error);
                showToast('Erro ao excluir cliente.', 'error');
            }
        }
    };

    const handleRecalculate = async () => {
        try {
            setIsLoading(true);
            const custs = await customerService.getAll();
            for (const c of custs) {
                await orderService.updateCustomerStats(c.id);
            }
            await loadCustomers();
        } catch (err) {
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddDebt = (customerId: string) => {
        setSelectedCustomerId(customerId);
        setDebtModalType('add');
        setDebtAmount('');
        setIsDebtModalOpen(true);
        setOpenDropdownId(null);
    };

    const handleSubtractDebt = (customerId: string) => {
        setSelectedCustomerId(customerId);
        setDebtModalType('subtract');
        setDebtAmount('');
        setIsDebtModalOpen(true);
        setOpenDropdownId(null);
    };

    const confirmDebtOperation = async () => {
        if (!selectedCustomerId || !debtAmount || isNaN(parseFloat(debtAmount))) {
            showToast('Por favor, digite um valor válido.', 'error');
            return;
        }

        try {
            const customer = customers.find(c => c.id === selectedCustomerId);
            if (!customer) return;

            let newStandaloneDebt: number;
            if (debtModalType === 'add') {
                newStandaloneDebt = (customer.standalone_debt || 0) + parseFloat(debtAmount);
            } else {
                newStandaloneDebt = Math.max(0, (customer.standalone_debt || 0) - parseFloat(debtAmount));
            }

            await customerService.update(selectedCustomerId, { standalone_debt: newStandaloneDebt });
            await loadCustomers();

            setIsDebtModalOpen(false);
            setDebtAmount('');
            setSelectedCustomerId(null);
        } catch (error) {
            console.error('Error updating debt:', error);
            showToast('Erro ao atualizar dívida.', 'error');
        }
    };

    const filteredCustomers = useMemo(() => {
        let result = customers.filter(c => {
            const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                c.document.includes(searchTerm);

            if (activeTab === 'active') return matchesSearch && c.status === 'Ativo';
            if (activeTab === 'inactive') return matchesSearch && c.status !== 'Ativo';
            return matchesSearch;
        });

        if (sortConfig.key) {
            result.sort((a, b) => {
                const aValue = a[sortConfig.key as keyof Customer];
                const bValue = b[sortConfig.key as keyof Customer];

                if (aValue === undefined || bValue === undefined) return 0;

                if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
                if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
                return 0;
            });
        }

        return result;
    }, [customers, searchTerm, activeTab, sortConfig]);

    const totalSpent = customers.reduce((acc, c) => acc + c.totalSpent, 0);
    const totalDebt = customers.reduce((acc, c) => acc + (c.totalDebt || 0), 0);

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
                            <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>TOTAL DE CLIENTES</span>
                            <Users size={14} color="var(--text-muted)" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                            <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em' }}>{customers.length}</span>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>cadastrados</span>
                        </div>
                    </div>

                    <div style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.06)', paddingLeft: '1.25rem', cursor: 'pointer' }} onClick={() => setActiveTab('active')}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>CLIENTES ATIVOS</span>
                            <UserCheck size={14} color="var(--text-muted)" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                            <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em' }}>{activeCustomersCount}</span>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                                {customers.length > 0 ? ((activeCustomersCount / customers.length) * 100).toFixed(0) : 0}% da base
                            </span>
                        </div>
                    </div>

                    <div style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.06)', paddingLeft: '1.25rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>RECEITA TOTAL (LTV)</span>
                            <DollarSign size={14} color="var(--text-muted)" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                            <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em' }}>
                                R$ {totalSpent.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </span>
                        </div>
                    </div>

                    <div style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.06)', paddingLeft: '1.25rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>TOTAL DEVEDOR</span>
                            <Wallet size={14} color="#f59e0b" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                            <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em', color: '#f59e0b' }}>
                                R$ {totalDebt.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Unified Toolbar Row (Tabs + Search + Orange Actions + Add Button) */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    marginBottom: '1.25rem'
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
                            Todos ({customers.length})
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
                            Ativos ({activeCustomersCount})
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
                            Inativos ({inactiveCustomersCount})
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
                            placeholder="Buscar cliente por nome, e-mail ou CPF/CNPJ..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="search-input-field"
                        />
                    </div>

                    {/* Right: Actions Button + New Customer Button */}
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
                                    <button
                                        onClick={() => {
                                            setIsActionsOpen(false);
                                            setIsRecalcConfirmOpen(true);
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
                                        <TrendingUp size={15} color="var(--text-muted)" />
                                        <span>Recalcular</span>
                                    </button>
                                </div>
                            )}
                        </div>

                        <button
                            className="btn-add-product"
                            onClick={() => router.push('/customers/new')}
                        >
                            <Plus size={18} /> Novo Cliente
                        </button>
                    </div>
                </div>

                {/* Table Section */}
                <div className="table-wrapper">
                    <table className="products-table">
                        <thead>
                            <tr>
                                <th onClick={() => handleSort('name')} style={{ cursor: 'pointer' }}>
                                    <div className="sortable-header">
                                        CLIENTE {renderSortIcon('name')}
                                    </div>
                                </th>
                                <th onClick={() => handleSort('document')} style={{ cursor: 'pointer' }}>
                                    <div className="sortable-header">
                                        DOCUMENTO {renderSortIcon('document')}
                                    </div>
                                </th>
                                <th onClick={() => handleSort('type')} style={{ cursor: 'pointer' }}>
                                    <div className="sortable-header">
                                        TIPO {renderSortIcon('type')}
                                    </div>
                                </th>
                                <th onClick={() => handleSort('totalOrders')} style={{ cursor: 'pointer' }}>
                                    <div className="sortable-header">
                                        PEDIDOS {renderSortIcon('totalOrders')}
                                    </div>
                                </th>
                                <th onClick={() => handleSort('totalSpent')} style={{ cursor: 'pointer' }}>
                                    <div className="sortable-header">
                                        TOTAL GASTO {renderSortIcon('totalSpent')}
                                    </div>
                                </th>
                                <th onClick={() => handleSort('totalDebt')} style={{ cursor: 'pointer' }}>
                                    <div className="sortable-header">
                                        TOTAL DEVEDOR {renderSortIcon('totalDebt')}
                                    </div>
                                </th>
                                <th onClick={() => handleSort('totalOverdue')} style={{ cursor: 'pointer' }}>
                                    <div className="sortable-header">
                                        TOTAL ATRASADO {renderSortIcon('totalOverdue')}
                                    </div>
                                </th>
                                <th>STATUS</th>
                                <th className="text-right-header">AÇÕES</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredCustomers.map(customer => (
                                <tr
                                    key={customer.id}
                                    onClick={() => router.push(`/customers/${customer.id}`)}
                                    style={{ cursor: 'pointer' }}
                                >
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                                            <div style={{ width: '36px', height: '36px', borderRadius: '10px', overflow: 'hidden', backgroundColor: 'rgba(255, 255, 255, 0.05)' }}>
                                                <img src={customer.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(customer.name)}&background=222&color=fff`} alt={customer.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            </div>
                                            <div>
                                                <span style={{ fontWeight: 500, fontSize: '14px', color: 'var(--text-primary)', display: 'block' }}>{customer.name}</span>
                                                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{customer.email}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <span style={{ color: 'var(--text-secondary)', fontWeight: 400, fontSize: '13px' }}>{customer.document}</span>
                                    </td>
                                    <td>
                                        <span style={{
                                            padding: '2px 6px',
                                            borderRadius: '4px',
                                            fontSize: '10px',
                                            fontWeight: 600,
                                            backgroundColor: customer.type === 'PJ' ? 'rgba(59, 130, 246, 0.1)' : 'rgba(168, 85, 247, 0.1)',
                                            color: customer.type === 'PJ' ? '#3b82f6' : '#a855f7'
                                        }}>
                                            {customer.type}
                                        </span>
                                    </td>
                                    <td>
                                        <span style={{ fontWeight: 400, fontSize: '14px' }}>{customer.totalOrders}</span>
                                    </td>
                                    <td>
                                        <span style={{ color: 'var(--text-primary)', fontWeight: 500, fontSize: '14px' }}>R$ {customer.totalSpent.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                                    </td>
                                    <td>
                                        <span style={{ color: (customer.totalDebt || 0) > 0 ? '#f59e0b' : 'var(--text-muted)', fontWeight: (customer.totalDebt || 0) > 0 ? 500 : 400, fontSize: '14px' }}>
                                            R$ {(customer.totalDebt || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                        </span>
                                    </td>
                                    <td>
                                        <span style={{ color: (customer.totalOverdue || 0) > 0 ? '#ef4444' : 'var(--text-muted)', fontWeight: (customer.totalOverdue || 0) > 0 ? 500 : 400, fontSize: '14px' }}>
                                            R$ {(customer.totalOverdue || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`status-pill ${customer.status === 'Ativo' ? 'status-active' : 'status-draft'}`}>
                                            {customer.status}
                                        </span>
                                    </td>
                                    <td onClick={(e) => e.stopPropagation()}>
                                        <div className="actions-cell">
                                            <button
                                                className="icon-btn"
                                                title="Mais opções"
                                                onClick={(e) => handleOpenRowMenu(customer.id, e)}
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
                            minWidth: '170px',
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
                                const id = rowMenu.customerId;
                                setRowMenu(null);
                                router.push(`/customers/${id}`);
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
                                const id = rowMenu.customerId;
                                setRowMenu(null);
                                handleAddDebt(id);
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
                            <Plus size={15} color="#f97316" />
                            <span>Adicionar Dívida</span>
                        </button>

                        <button
                            onClick={() => {
                                const id = rowMenu.customerId;
                                setRowMenu(null);
                                handleSubtractDebt(id);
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
                            <DollarSign size={15} color="#22c55e" />
                            <span>Abater Dívida</span>
                        </button>

                        <div style={{ height: '1px', backgroundColor: 'rgba(255, 255, 255, 0.08)', margin: '2px 0' }} />

                        <button
                            onClick={() => {
                                const id = rowMenu.customerId;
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

                <ConfirmModal
                    isOpen={isConfirmOpen}
                    onClose={() => setIsConfirmOpen(false)}
                    onConfirm={confirmDelete}
                    title="Excluir Cliente"
                    message="Tem certeza que deseja excluir este cliente? Todos os dados históricos e pedidos associados serão mantidos no sistema."
                />

                <ConfirmModal
                    isOpen={isRecalcConfirmOpen}
                    onClose={() => setIsRecalcConfirmOpen(false)}
                    onConfirm={handleRecalculate}
                    title="Recalcular Estatísticas"
                    message="Deseja recalcular estatísticas de todos os clientes?"
                    confirmText="Recalcular"
                    type="info"
                />

                <ToastContainer toasts={toasts} onClose={id => setToasts(prev => prev.filter(t => t.id !== id))} />

                {/* Debt Management Modal */}
                {isDebtModalOpen && (
                    <div className="overlay modal-backdrop-animate-in" onClick={() => setIsDebtModalOpen(false)}>
                        <div className="modal-content modal-content-animate-in" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '450px', backgroundColor: '#131315', borderRadius: '16px', border: 'none' }}>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
                                    {debtModalType === 'add' ? 'Adicionar Dívida' : 'Abater Dívida'}
                                </h3>
                                <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                                    {debtModalType === 'add'
                                        ? 'Digite o valor que deseja adicionar à dívida do cliente.'
                                        : 'Digite o valor que deseja abater da dívida do cliente.'}
                                </p>
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label className="label" style={{ marginBottom: '0.5rem', display: 'block', fontSize: '12px' }}>
                                    Valor (R$)
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    className="search-input-field"
                                    value={debtAmount}
                                    onChange={(e) => setDebtAmount(e.target.value)}
                                    placeholder="0,00"
                                    autoFocus
                                    style={{ width: '100%', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '10px', padding: '0.75rem 1rem' }}
                                />
                            </div>

                            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                                <button
                                    onClick={() => setIsDebtModalOpen(false)}
                                    className="btn-action-outline"
                                    style={{ height: '42px', padding: '0 1.25rem' }}
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={confirmDebtOperation}
                                    className="btn-add-product"
                                    style={{ height: '42px', padding: '0 1.25rem' }}
                                >
                                    {debtModalType === 'add' ? 'Adicionar' : 'Abater'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
