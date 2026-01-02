"use client";

import React, { useState, useMemo } from 'react';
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
    TrendingDown,
    DollarSign,
    MoreHorizontal,
    Mail,
    Phone,
    MapPin,
    ArrowUpDown,
    ArrowUp,
    ArrowDown
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Customer } from '@/lib/types';
import { useEffect } from 'react';
import { customerService } from '@/lib/services/customerService';
import { orderService } from '@/lib/services/orderService';
import { supabase } from '@/lib/supabase';
import { CustomDropdown } from '@/components/ui/CustomDropdown';
import { ConfirmModal } from '@/components/ui/ConfirmModal';

type SortConfig = {
    key: keyof Customer | '';
    direction: 'asc' | 'desc';
};

export default function CustomersPage() {
    const router = useRouter();
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [kpiPeriod, setKpiPeriod] = useState('30');
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [customerToDelete, setCustomerToDelete] = useState<string | null>(null);
    const [sortConfig, setSortConfig] = useState<SortConfig>({ key: '', direction: 'asc' });
    const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
    const [isDebtModalOpen, setIsDebtModalOpen] = useState(false);
    const [debtModalType, setDebtModalType] = useState<'add' | 'subtract'>('add');
    const [debtAmount, setDebtAmount] = useState('');
    const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
    const [orders, setOrders] = useState<any[]>([]);
    const [payments, setPayments] = useState<any[]>([]);

    useEffect(() => {
        loadCustomers();
    }, []);

    const loadCustomers = async () => {
        try {
            setIsLoading(true);

            // Carregar clientes, vendas e pagamentos
            const [customersData, ordersData, paymentsData] = await Promise.all([
                customerService.getAll(),
                orderService.getAll(),
                supabase.from('customer_payments').select('*')
            ]);

            // Calcular totalDebt real para cada cliente
            const customersWithRealDebt = customersData.map(customer => {
                // Total de vendas do cliente
                const customerOrders = ordersData.filter(o => o.customer_id === customer.id);
                const totalSpent = customerOrders.reduce((sum, order) => sum + order.total, 0);

                // Total pago pelo cliente (soma real dos pagamentos)
                const customerPayments = paymentsData.data?.filter(p => p.customer_id === customer.id) || [];
                const totalPaid = customerPayments.reduce((sum, payment) => sum + payment.amount, 0);

                // Dívida de vendas = Total gasto - Total pago
                const ordersDebt = totalSpent - totalPaid;

                // Dívida total = Dívida de vendas + Dívida avulsa
                const realDebt = ordersDebt + (customer.standalone_debt || 0);

                return {
                    ...customer,
                    totalDebt: realDebt,
                    totalSpent: totalSpent
                };
            });

            setCustomers(customersWithRealDebt);
            setOrders(ordersData);
            setPayments(paymentsData.data || []);
        } catch (error) {
            console.error('Error loading customers:', error);
        } finally {
            setIsLoading(false);
        }
    };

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
            ? <ArrowUp size={12} color="var(--accent-blue)" />
            : <ArrowDown size={12} color="var(--accent-blue)" />;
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
                alert('Erro ao excluir cliente.');
            }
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
            alert('Por favor, digite um valor válido.');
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

            // Recarregar clientes para recalcular totalDebt
            await loadCustomers();

            setIsDebtModalOpen(false);
            setDebtAmount('');
            setSelectedCustomerId(null);
        } catch (error) {
            console.error('Error updating debt:', error);
            alert('Erro ao atualizar dívida.');
        }
    };

    const filteredCustomers = useMemo(() => {
        let result = customers.filter(c =>
            c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            c.document.includes(searchTerm)
        );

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
    }, [customers, searchTerm, sortConfig]);

    const totalSpent = customers.reduce((acc, c) => acc + c.totalSpent, 0);
    const activeCustomers = customers.filter(c => c.status === 'Ativo').length;

    if (isLoading) {
        return (
            <AppLayout>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
                    <p style={{ color: 'var(--text-muted)' }}>Carregando clientes...</p>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout>
            <div className="animate-fade-in">
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                    <div>
                        <h1 style={{ fontSize: '28px', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '4px' }}>Gestão de Clientes</h1>
                        <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Monitore o comportamento e gerencie sua base de clientes</p>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button className="btn-action-outline" style={{ padding: '0.625rem 1.25rem', fontSize: '14px' }}>
                            <Download size={18} /> Exportar
                        </button>
                        <button
                            className="btn-action-outline"
                            style={{ padding: '0.625rem 1.25rem', fontSize: '14px' }}
                            onClick={async () => {
                                if (!confirm('Deseja recalcular as estatísticas de todos os clientes? Isso pode levar alguns segundos.')) return;
                                try {
                                    setIsLoading(true);
                                    const customers = await customerService.getAll();
                                    for (const customer of customers) {
                                        await orderService.updateCustomerStats(customer.id);
                                    }
                                    await loadCustomers();
                                    alert('Estatísticas atualizadas com sucesso!');
                                } catch (error) {
                                    console.error(error);
                                    alert('Erro ao atualizar estatísticas');
                                } finally {
                                    setIsLoading(false);
                                }
                            }}
                        >
                            <TrendingUp size={18} /> Recalcular
                        </button>
                        <button
                            className="btn-add-product"
                            style={{ padding: '0.625rem 1.25rem', fontSize: '14px' }}
                            onClick={() => router.push('/customers/new')}
                        >
                            <Plus size={18} /> Novo Cliente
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

                {/* KPIs Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '2.5rem' }}>
                    <div className="card stat-card-premium">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <p className="label" style={{ margin: 0, fontSize: '10px', letterSpacing: '0.05em' }}>TOTAL DE CLIENTES</p>
                            <Users size={14} color="var(--text-muted)" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                            <h2 style={{ fontSize: '22px', fontWeight: 800, margin: 0 }}>{customers.length}</h2>
                            <span style={{ fontSize: '11px', color: 'var(--accent-green)', fontWeight: 600, display: 'flex', alignItems: 'center' }}>
                                <TrendingUp size={10} /> +12 este mês
                            </span>
                        </div>
                    </div>

                    <div className="card stat-card-premium">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <p className="label" style={{ margin: 0, fontSize: '10px', letterSpacing: '0.05em' }}>CLIENTES ATIVOS</p>
                            <UserCheck size={14} color="var(--text-muted)" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                            <h2 style={{ fontSize: '22px', fontWeight: 800, margin: 0 }}>{activeCustomers}</h2>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>{((activeCustomers / customers.length) * 100).toFixed(1)}% da base</span>
                        </div>
                    </div>

                    <div className="card stat-card-premium">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <p className="label" style={{ margin: 0, fontSize: '10px', letterSpacing: '0.05em' }}>RECEITA TOTAL (LTV)</p>
                            <DollarSign size={14} color="var(--text-muted)" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                            <h2 style={{ fontSize: '22px', fontWeight: 800, margin: 0 }}>R$ {totalSpent.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h2>
                            <span style={{ fontSize: '11px', color: 'var(--accent-green)', fontWeight: 600 }}>Ticket Médio: R$ {(totalSpent / customers.length).toFixed(2)}</span>
                        </div>
                    </div>
                </div>

                {/* Filters Section */}
                <div className="filters-container">
                    <div className="search-wrapper" style={{ maxWidth: '400px' }}>
                        <Search size={18} className="search-icon" />
                        <input
                            type="text"
                            placeholder="Buscar por nome, e-mail ou documento..."
                            className="search-input-field"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {/* Table Section */}
                <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Lista de Clientes</h3>
                    <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{filteredCustomers.length} clientes encontrados</p>
                </div>

                <div className="table-wrapper">
                    <table className="products-table">
                        <thead>
                            <tr>
                                <th onClick={() => handleSort('name')} style={{ cursor: 'pointer' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        CLIENTE
                                        {renderSortIcon('name')}
                                    </div>
                                </th>
                                <th onClick={() => handleSort('document')} style={{ cursor: 'pointer' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        DOCUMENTO
                                        {renderSortIcon('document')}
                                    </div>
                                </th>
                                <th onClick={() => handleSort('type')} style={{ cursor: 'pointer' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        TIPO
                                        {renderSortIcon('type')}
                                    </div>
                                </th>
                                <th onClick={() => handleSort('totalOrders')} style={{ cursor: 'pointer' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        PEDIDOS
                                        {renderSortIcon('totalOrders')}
                                    </div>
                                </th>
                                <th onClick={() => handleSort('totalSpent')} style={{ cursor: 'pointer' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        TOTAL GASTO
                                        {renderSortIcon('totalSpent')}
                                    </div>
                                </th>
                                <th onClick={() => handleSort('totalDebt')} style={{ cursor: 'pointer' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        TOTAL DEVEDOR
                                        {renderSortIcon('totalDebt')}
                                    </div>
                                </th>
                                <th onClick={() => handleSort('totalOverdue')} style={{ cursor: 'pointer' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        TOTAL ATRASADO
                                        {renderSortIcon('totalOverdue')}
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
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                            <div style={{ width: '40px', height: '40px', borderRadius: '10px', overflow: 'hidden', background: 'var(--border)', border: '1px solid var(--border)' }}>
                                                <img src={customer.avatar || `https://ui-avatars.com/api/?name=${customer.name}`} alt={customer.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            </div>
                                            <div>
                                                <span style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)', display: 'block' }}>{customer.name}</span>
                                                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{customer.email}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <span style={{ color: 'var(--text-secondary)', fontWeight: 600, fontSize: '13px' }}>{customer.document}</span>
                                    </td>
                                    <td>
                                        <span style={{
                                            padding: '2px 6px',
                                            borderRadius: '4px',
                                            fontSize: '10px',
                                            fontWeight: 800,
                                            backgroundColor: customer.type === 'PJ' ? 'rgba(59, 130, 246, 0.1)' : 'rgba(168, 85, 247, 0.1)',
                                            color: customer.type === 'PJ' ? '#3b82f6' : '#a855f7'
                                        }}>
                                            {customer.type}
                                        </span>
                                    </td>
                                    <td>
                                        <span style={{ fontWeight: 600, fontSize: '14px' }}>{customer.totalOrders}</span>
                                    </td>
                                    <td>
                                        <span style={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: '14px' }}>R$ {customer.totalSpent.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                                    </td>
                                    <td>
                                        <span style={{ color: '#f59e0b', fontWeight: 700, fontSize: '14px' }}>
                                            R$ {(customer.totalDebt || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                        </span>
                                    </td>
                                    <td>
                                        <span style={{ color: '#ef4444', fontWeight: 700, fontSize: '14px' }}>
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
                                            <button className="icon-btn" title="Ver Detalhes" onClick={() => router.push(`/customers/${customer.id}`)}>
                                                <Eye size={16} />
                                            </button>
                                            <button className="icon-btn" title="Excluir" onClick={() => handleDelete(customer.id)}>
                                                <Trash2 size={16} />
                                            </button>
                                            <div style={{ position: 'relative' }}>
                                                <button
                                                    className="icon-btn"
                                                    title="Mais opções"
                                                    onClick={() => setOpenDropdownId(openDropdownId === customer.id ? null : customer.id)}
                                                >
                                                    <MoreHorizontal size={16} />
                                                </button>
                                                {openDropdownId === customer.id && (
                                                    <div style={{
                                                        position: 'absolute',
                                                        right: 0,
                                                        top: '100%',
                                                        marginTop: '4px',
                                                        backgroundColor: 'var(--card-bg)',
                                                        border: '1px solid var(--border)',
                                                        borderRadius: '8px',
                                                        boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                                                        zIndex: 1000,
                                                        minWidth: '180px',
                                                        overflow: 'hidden'
                                                    }}>
                                                        <button
                                                            onClick={() => handleAddDebt(customer.id)}
                                                            style={{
                                                                width: '100%',
                                                                padding: '0.75rem 1rem',
                                                                background: 'transparent',
                                                                border: 'none',
                                                                color: 'var(--text-primary)',
                                                                fontSize: '13px',
                                                                fontWeight: 500,
                                                                textAlign: 'left',
                                                                cursor: 'pointer',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                gap: '0.5rem',
                                                                transition: 'background 0.2s'
                                                            }}
                                                            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                                                            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                                        >
                                                            <Plus size={14} /> Adicionar Dívida
                                                        </button>
                                                        <button
                                                            onClick={() => handleSubtractDebt(customer.id)}
                                                            style={{
                                                                width: '100%',
                                                                padding: '0.75rem 1rem',
                                                                background: 'transparent',
                                                                border: 'none',
                                                                borderTop: '1px solid var(--border)',
                                                                color: 'var(--text-primary)',
                                                                fontSize: '13px',
                                                                fontWeight: 500,
                                                                textAlign: 'left',
                                                                cursor: 'pointer',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                gap: '0.5rem',
                                                                transition: 'background 0.2s'
                                                            }}
                                                            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                                                            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                                        >
                                                            <DollarSign size={14} /> Abater Dívida
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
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
                    title="Excluir Cliente"
                    message="Tem certeza que deseja excluir este cliente? Todos os dados históricos e pedidos associados serão mantidos no sistema, mas o cliente não poderá mais realizar novas compras."
                />

                {/* Debt Management Modal */}
                {isDebtModalOpen && (
                    <div className="overlay" onClick={() => setIsDebtModalOpen(false)}>
                        <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '450px' }}>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '0.5rem' }}>
                                    {debtModalType === 'add' ? 'Adicionar Dívida' : 'Abater Dívida'}
                                </h3>
                                <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                                    {debtModalType === 'add'
                                        ? 'Digite o valor que deseja adicionar à dívida do cliente.'
                                        : 'Digite o valor que deseja abater da dívida do cliente.'}
                                </p>
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label className="label" style={{ marginBottom: '0.5rem', display: 'block' }}>
                                    Valor (R$)
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    className="input"
                                    value={debtAmount}
                                    onChange={(e) => setDebtAmount(e.target.value)}
                                    placeholder="0,00"
                                    autoFocus
                                    style={{ width: '100%' }}
                                />
                            </div>

                            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                                <button
                                    onClick={() => setIsDebtModalOpen(false)}
                                    className="btn-action-outline"
                                    style={{ padding: '0.625rem 1.25rem' }}
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={confirmDebtOperation}
                                    className="btn-add-product"
                                    style={{ padding: '0.625rem 1.25rem' }}
                                >
                                    {debtModalType === 'add' ? 'Adicionar' : 'Abater'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AppLayout >
    );
}
