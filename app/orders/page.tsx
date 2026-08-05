"use client";

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import {
    Search,
    Download,
    Plus,
    Eye,
    ShoppingBag,
    Calendar,
    DollarSign,
    TrendingUp,
    User,
    CreditCard,
    Package,
    Filter,
    X,
    CheckCircle2,
    Trash2,
    Edit,
    ArrowUpDown,
    ArrowUp,
    ArrowDown,
    Zap,
    ChevronDown,
    MoreVertical
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Order, Customer, CustomerPayment } from '@/lib/types';
import { orderService } from '@/lib/services/orderService';
import { customerService } from '@/lib/services/customerService';
import { paymentService } from '@/lib/services/paymentService';
import { CustomDropdown } from '@/components/ui/CustomDropdown';
import { LoadingBar } from '@/components/ui/LoadingBar';
import { Modal } from '@/components/ui/Modal';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { ToastContainer, ToastMessage } from '@/components/ui/Toast';
import { supabase } from '@/lib/supabase';
import { OrderChannelBadge } from '@/components/orders/OrderChannelBadge';
import { OrderChannelFilter, ChannelFilterValue } from '@/components/orders/OrderChannelFilter';

type SortConfig = {
    key: string;
    direction: 'asc' | 'desc';
};

export default function OrdersPage() {
    const router = useRouter();
    const [orders, setOrders] = useState<Order[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState<SortConfig>({ key: '', direction: 'asc' });
    const [statusFilter, setStatusFilter] = useState('Todos');
    const [paymentStatusFilter, setPaymentStatusFilter] = useState('Todos');
    const [paymentMethodFilter, setPaymentMethodFilter] = useState('Todos');
    const [channelFilter, setChannelFilter] = useState<ChannelFilterValue>('Todos');
    const [activeTab, setActiveTab] = useState<'pedidos' | 'recebimentos'>('pedidos');
    const [payments, setPayments] = useState<CustomerPayment[]>([]);

    // Ref & Animation state for Toolbar Actions & Tabs
    const [isActionsOpen, setIsActionsOpen] = useState(false);
    const actionsRef = useRef<HTMLDivElement>(null);
    const pedidosTabRef = useRef<HTMLButtonElement>(null);
    const recebimentosTabRef = useRef<HTMLButtonElement>(null);
    const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });

    useEffect(() => {
        const targetBtn = activeTab === 'pedidos' ? pedidosTabRef.current : recebimentosTabRef.current;
        if (targetBtn) {
            setIndicatorStyle({
                left: targetBtn.offsetLeft,
                width: targetBtn.offsetWidth
            });
        }
    }, [activeTab, orders.length, payments.length]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (actionsRef.current && !actionsRef.current.contains(event.target as Node)) {
                setIsActionsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Row Menu Portal State
    const [rowMenu, setRowMenu] = useState<{ type: 'order' | 'payment'; item: any; top: number; left: number } | null>(null);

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

    const handleOpenRowMenu = (type: 'order' | 'payment', item: any, e: React.MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        const rect = e.currentTarget.getBoundingClientRect();
        setRowMenu({
            type,
            item,
            top: rect.bottom + 4,
            left: Math.max(10, rect.right - 160)
        });
    };

    // Selection state for bulk actions
    const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);

    // Modal de seleção de cliente para venda
    const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
    const [customerSearchTerm, setCustomerSearchTerm] = useState('');

    // Modal de seleção de cliente para pagamento
    const [isPaymentCustomerModalOpen, setIsPaymentCustomerModalOpen] = useState(false);
    const [paymentCustomerSearchTerm, setPaymentCustomerSearchTerm] = useState('');

    // Modal de pagamento
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
    const [editingPayment, setEditingPayment] = useState<CustomerPayment | null>(null);

    // Payment form state
    const [paymentAmount, setPaymentAmount] = useState('');
    const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
    const [paymentMethod, setPaymentMethod] = useState('PIX');
    const [paymentNotes, setPaymentNotes] = useState('');
    const [selectedOrderId, setSelectedOrderId] = useState<string>('');
    const [selectedInstallment, setSelectedInstallment] = useState<string>('');

    // Toasts & Confirm Modal (substitui alert()/confirm() nativos)
    const [toasts, setToasts] = useState<ToastMessage[]>([]);
    const showToast = (message: string, type: ToastMessage['type'] = 'success') => {
        setToasts(prev => [...prev, { id: Date.now().toString(), message, type }]);
    };
    const [confirmState, setConfirmState] = useState<{ isOpen: boolean; title: string; message: string; onConfirm: () => void }>({
        isOpen: false, title: '', message: '', onConfirm: () => {}
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setIsLoading(true);
            const { data: paymentsData, error } = await supabase
                .from('customer_payments')
                .select('*');

            if (error) {
                console.error('Error loading payments:', error);
            }

            const [ordersData, customersData] = await Promise.all([
                orderService.getAll(),
                customerService.getAll()
            ]);
            setOrders(ordersData);
            setCustomers(customersData);
            setPayments(paymentsData || []);
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSort = (key: string) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const renderSortIcon = (key: string) => {
        if (sortConfig.key !== key) return <ArrowUpDown size={12} color="var(--text-muted)" />;
        return sortConfig.direction === 'asc'
            ? <ArrowUp size={12} color="var(--accent-blue)" />
            : <ArrowDown size={12} color="var(--accent-blue)" />;
    };

    const handleSelectCustomer = (customerId: string) => {
        setIsCustomerModalOpen(false);
        router.push(`/customers/${customerId}/orders/new`);
    };

    const handleDeleteOrder = async (orderId: string) => {
        setConfirmState({
            isOpen: true,
            title: 'Excluir Venda',
            message: 'Tem certeza que deseja excluir esta venda? Esta ação não pode ser desfeita.',
            onConfirm: async () => {
                try {
                    await orderService.delete(orderId);
                    setOrders(prev => prev.filter(o => o.id !== orderId));
                    setSelectedOrderIds(prev => prev.filter(id => id !== orderId));
                } catch (error) {
                    console.error('Error deleting order:', error);
                    showToast('Erro ao excluir venda', 'error');
                }
            }
        });
    };

    const handleBulkDelete = async () => {
        setConfirmState({
            isOpen: true,
            title: 'Excluir Vendas',
            message: `Tem certeza que deseja excluir ${selectedOrderIds.length} vendas?`,
            onConfirm: async () => {
                try {
                    await Promise.all(selectedOrderIds.map(id => orderService.delete(id)));
                    setOrders(prev => prev.filter(o => !selectedOrderIds.includes(o.id)));
                    setSelectedOrderIds([]);
                } catch (error) {
                    console.error('Error deleting orders:', error);
                    showToast('Erro ao excluir vendas', 'error');
                }
            }
        });
    };

    const toggleSelectOrder = (orderId: string) => {
        setSelectedOrderIds(prev =>
            prev.includes(orderId) ? prev.filter(id => id !== orderId) : [...prev, orderId]
        );
    };

    const toggleSelectAll = () => {
        if (selectedOrderIds.length === filteredOrders.length) {
            setSelectedOrderIds([]);
        } else {
            setSelectedOrderIds(filteredOrders.map(o => o.id));
        }
    };

    // Payment handlers
    const handleSelectCustomerForPayment = (customerId: string) => {
        setSelectedCustomerId(customerId);
        setIsPaymentCustomerModalOpen(false);
        setIsPaymentModalOpen(true);
    };

    const handleCreatePayment = async () => {
        if (!paymentAmount || !selectedCustomerId) {
            showToast('Preencha todos os campos obrigatórios (valor e cliente)', 'error');
            return;
        }

        try {
            const newPayment = await paymentService.create({
                customer_id: selectedCustomerId,
                order_id: selectedOrderId || null,
                installment_number: selectedInstallment ? parseInt(selectedInstallment) : null,
                amount: parseFloat(paymentAmount),
                payment_date: paymentDate,
                payment_method: paymentMethod,
                notes: paymentNotes || undefined
            });

            setPayments(prev => [newPayment, ...prev]);

            // Reload orders if payment is linked to an order
            const ordersData = await orderService.getAll();
            setOrders(ordersData);

            resetPaymentForm();
            setIsPaymentModalOpen(false);
            showToast('Pagamento registrado com sucesso!');
        } catch (error) {
            console.error('Error creating payment:', error);
            showToast('Erro ao registrar pagamento.', 'error');
        }
    };

    const handleEditPayment = (payment: CustomerPayment) => {
        setEditingPayment(payment);
        setSelectedCustomerId(payment.customer_id);
        setPaymentAmount(payment.amount.toString());
        setPaymentDate(payment.payment_date);
        setPaymentMethod(payment.payment_method);
        setPaymentNotes(payment.notes || '');
        setSelectedOrderId(payment.order_id || '');
        setSelectedInstallment(payment.installment_number?.toString() || '');
        setIsPaymentModalOpen(true);
    };

    const handleUpdatePayment = async () => {
        if (!editingPayment || !paymentAmount) {
            showToast('Preencha todos os campos obrigatórios (valor)', 'error');
            return;
        }

        try {
            await paymentService.update(editingPayment.id, {
                amount: parseFloat(paymentAmount),
                payment_date: paymentDate,
                payment_method: paymentMethod,
                notes: paymentNotes || undefined,
                order_id: selectedOrderId || null,
                installment_number: selectedInstallment ? parseInt(selectedInstallment) : null
            });

            setPayments(prev => prev.map(p =>
                p.id === editingPayment.id
                    ? { ...p, amount: parseFloat(paymentAmount), payment_date: paymentDate, payment_method: paymentMethod, notes: paymentNotes }
                    : p
            ));

            // Reload orders
            const ordersData = await orderService.getAll();
            setOrders(ordersData);

            resetPaymentForm();
            setIsPaymentModalOpen(false);
            showToast('Pagamento atualizado com sucesso!');
        } catch (error) {
            console.error('Error updating payment:', error);
            showToast('Erro ao atualizar pagamento.', 'error');
        }
    };

    const handleDeletePayment = async (paymentId: string) => {
        setConfirmState({
            isOpen: true,
            title: 'Excluir Pagamento',
            message: 'Tem certeza que deseja excluir este pagamento?',
            onConfirm: async () => {
                try {
                    await paymentService.delete(paymentId);
                    setPayments(prev => prev.filter(p => p.id !== paymentId));

                    // Reload orders
                    const ordersData = await orderService.getAll();
                    setOrders(ordersData);

                    showToast('Pagamento excluído com sucesso!');
                } catch (error) {
                    console.error('Error deleting payment:', error);
                    showToast('Erro ao excluir pagamento', 'error');
                }
            }
        });
    };

    const resetPaymentForm = () => {
        setEditingPayment(null);
        setSelectedCustomerId('');
        setPaymentAmount('');
        setPaymentDate(new Date().toISOString().split('T')[0]);
        setPaymentMethod('PIX');
        setPaymentNotes('');
        setSelectedOrderId('');
        setSelectedInstallment('');
    };

    const filteredOrders = useMemo(() => {
        let result = orders.filter(order => {
            const matchesSearch =
                order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                order.customer_id.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesStatus = statusFilter === 'Todos' || order.status === statusFilter;
            const matchesPaymentStatus = paymentStatusFilter === 'Todos' || order.payment_status === paymentStatusFilter;
            const matchesPaymentMethod = paymentMethodFilter === 'Todos' || order.payment_method === paymentMethodFilter;
            const matchesChannel = channelFilter === 'Todos' || (order.channel || 'Física') === channelFilter;
            return matchesSearch && matchesStatus && matchesPaymentStatus && matchesPaymentMethod && matchesChannel;
        });

        if (sortConfig.key) {
            result.sort((a, b) => {
                if (sortConfig.key === 'customerName') {
                    const customerA = customers.find(c => c.id === a.customer_id)?.name || '';
                    const customerB = customers.find(c => c.id === b.customer_id)?.name || '';
                    return sortConfig.direction === 'asc'
                        ? customerA.localeCompare(customerB)
                        : customerB.localeCompare(customerA);
                }

                if (sortConfig.key === 'channel') {
                    const channelA = a.channel || 'Física';
                    const channelB = b.channel || 'Física';
                    return sortConfig.direction === 'asc'
                        ? channelA.localeCompare(channelB)
                        : channelB.localeCompare(channelA);
                }

                const aValue = a[sortConfig.key as keyof Order] ?? '';
                const bValue = b[sortConfig.key as keyof Order] ?? '';

                if (aValue === undefined || bValue === undefined) return 0;

                if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
                if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
                return 0;
            });
        }

        return result;
    }, [orders, searchTerm, statusFilter, paymentStatusFilter, paymentMethodFilter, channelFilter, sortConfig]);

    const filteredCustomers = useMemo(() => {
        return customers.filter(customer =>
            customer.name.toLowerCase().includes(customerSearchTerm.toLowerCase()) ||
            customer.email.toLowerCase().includes(customerSearchTerm.toLowerCase())
        );
    }, [customers, customerSearchTerm]);

    // Calcular KPIs
    const totalRevenue = orders.reduce((acc, order) => acc + order.total, 0);
    const paidOrders = orders.filter(o => o.payment_status === 'Pago').length;

    // Calcular recebido a partir dos pagamentos reais
    const receivedRevenue = payments.reduce((acc, payment) => acc + payment.amount, 0);

    // Calcular pendente como total - recebido
    const pendingRevenue = totalRevenue - receivedRevenue;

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
                            <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>TOTAL DE VENDAS</span>
                            <ShoppingBag size={14} color="var(--text-muted)" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                            <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em' }}>{orders.length}</span>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>pedidos</span>
                        </div>
                    </div>

                    <div style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.06)', paddingLeft: '1.25rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>RECEITA TOTAL</span>
                            <DollarSign size={14} color="var(--text-muted)" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                            <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em' }}>
                                R$ {totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </span>
                        </div>
                    </div>

                    <div
                        style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.06)', paddingLeft: '1.25rem', cursor: 'pointer' }}
                        onClick={() => setActiveTab('recebimentos')}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>RECEBIDO</span>
                            <CheckCircle2 size={14} color="var(--accent-green)" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                            <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--accent-green)' }}>
                                R$ {receivedRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </span>
                        </div>
                    </div>

                    <div
                        style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.06)', paddingLeft: '1.25rem', cursor: 'pointer' }}
                        onClick={() => {
                            setActiveTab('pedidos');
                            setPaymentStatusFilter('Pendente');
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>PENDENTE</span>
                            <Calendar size={14} color="#f59e0b" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                            <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em', color: '#f59e0b' }}>
                                R$ {pendingRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Unified Toolbar Row (Tabs + Search + Filters + Actions + Add Button) */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    marginBottom: '1.25rem'
                }}>
                    {/* Left: Tabs with Animated Orange Indicator */}
                    <div style={{
                        position: 'relative',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        backgroundColor: 'transparent',
                        paddingBottom: '2px'
                    }}>
                        <button
                            ref={pedidosTabRef}
                            onClick={() => setActiveTab('pedidos')}
                            style={{
                                background: 'none',
                                border: 'none',
                                padding: '0.5rem 0.85rem',
                                fontSize: '13.5px',
                                fontWeight: activeTab === 'pedidos' ? 500 : 400,
                                color: activeTab === 'pedidos' ? '#ffffff' : 'var(--text-muted)',
                                cursor: 'pointer',
                                transition: 'color 0.2s'
                            }}
                        >
                            Vendas ({orders.length})
                        </button>
                        <button
                            ref={recebimentosTabRef}
                            onClick={() => setActiveTab('recebimentos')}
                            style={{
                                background: 'none',
                                border: 'none',
                                padding: '0.5rem 0.85rem',
                                fontSize: '13.5px',
                                fontWeight: activeTab === 'recebimentos' ? 500 : 400,
                                color: activeTab === 'recebimentos' ? '#ffffff' : 'var(--text-muted)',
                                cursor: 'pointer',
                                transition: 'color 0.2s'
                            }}
                        >
                            Recebimentos ({payments.length})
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

                    {/* Center: Search Field + Channel Filter */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1 }}>
                        <div className="search-wrapper" style={{ flex: 1, margin: 0 }}>
                            <Search className="search-icon" size={20} />
                            <input
                                type="text"
                                placeholder="Buscar vendas por código ou cliente..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="search-input-field"
                            />
                        </div>
                        {activeTab === 'pedidos' && (
                            <OrderChannelFilter
                                value={channelFilter}
                                onChange={setChannelFilter}
                            />
                        )}
                    </div>

                    {/* Right: Actions Dropdown + New Order Button */}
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
                            className="btn-action-outline"
                            style={{ height: '42px', padding: '0 1.1rem', fontSize: '13.5px' }}
                            onClick={() => setIsPaymentCustomerModalOpen(true)}
                        >
                            <Plus size={16} color="#f97316" /> Novo Recebimento
                        </button>

                        <button
                            className="btn-add-product"
                            onClick={() => setIsCustomerModalOpen(true)}
                        >
                            <Plus size={18} /> Nova Venda
                        </button>
                    </div>
                </div>

                {/* Bulk Actions */}
                {selectedOrderIds.length > 0 && (
                    <div className="animate-fade-in" style={{
                        backgroundColor: 'var(--card-bg)',
                        borderRadius: '12px',
                        marginBottom: '1.25rem',
                        padding: '0.75rem 1.25rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <span style={{ fontWeight: 400, color: 'var(--foreground)', fontSize: '13.5px' }}>
                                {selectedOrderIds.length} vendas selecionadas
                            </span>
                        </div>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button
                                className="btn-action-outline"
                                style={{ borderColor: '#ef4444', color: '#ef4444' }}
                                onClick={handleBulkDelete}
                            >
                                <Trash2 size={16} /> Excluir Selecionados
                            </button>
                        </div>
                    </div>
                )}

                {/* Table */}
                {activeTab === 'pedidos' ? (
                    <>
                        <div className="table-wrapper">
                            <table className="products-table">
                                <thead>
                                    <tr>
                                        <th className="col-check">
                                            <label className="checkbox-container">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedOrderIds.length === filteredOrders.length && filteredOrders.length > 0}
                                                    onChange={toggleSelectAll}
                                                />
                                                <span className="checkmark"></span>
                                            </label>
                                        </th>
                                        <th onClick={() => handleSort('customerName')} style={{ cursor: 'pointer' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                CLIENTE
                                                {renderSortIcon('customerName')}
                                            </div>
                                        </th>
                                        <th onClick={() => handleSort('date')} style={{ cursor: 'pointer' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                DATA
                                                {renderSortIcon('date')}
                                            </div>
                                        </th>
                                        <th onClick={() => handleSort('channel')} style={{ cursor: 'pointer' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                CANAL
                                                {renderSortIcon('channel')}
                                            </div>
                                        </th>
                                        <th onClick={() => handleSort('payment_method')} style={{ cursor: 'pointer' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                FORMA PAGTO
                                                {renderSortIcon('payment_method')}
                                            </div>
                                        </th>
                                        <th>PARCELAS</th>
                                        <th onClick={() => handleSort('next_due_date')} style={{ cursor: 'pointer' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                VENCIMENTO
                                                {renderSortIcon('next_due_date')}
                                            </div>
                                        </th>
                                        <th onClick={() => handleSort('payment_status')} style={{ cursor: 'pointer' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                STATUS PAGTO
                                                {renderSortIcon('payment_status')}
                                            </div>
                                        </th>
                                        <th onClick={() => handleSort('total')} style={{ cursor: 'pointer' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                VALOR / RESTANTE
                                                {renderSortIcon('total')}
                                            </div>
                                        </th>
                                        <th className="text-right-header">AÇÕES</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredOrders.map((order, index) => {
                                        const customer = customers.find(c => c.id === order.customer_id);
                                        const isSelected = selectedOrderIds.includes(order.id);
                                        const remaining = order.total - (order.amount_paid || 0);

                                        return (
                                            <tr
                                                key={order.id}
                                                onClick={() => router.push(`/customers/${order.customer_id}/orders/${order.id}`)}
                                                style={{ cursor: 'pointer' }}
                                                className={isSelected ? 'row-selected' : ''}
                                            >
                                                <td onClick={(e) => e.stopPropagation()}>
                                                    <label className="checkbox-container">
                                                        <input
                                                            type="checkbox"
                                                            checked={isSelected}
                                                            onChange={() => toggleSelectOrder(order.id)}
                                                        />
                                                        <span className="checkmark"></span>
                                                    </label>
                                                </td>
                                                <td>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                        <div style={{ width: '32px', height: '32px', borderRadius: '8px', overflow: 'hidden', background: 'var(--border)' }}>
                                                            {customer?.avatar ? (
                                                                <img src={customer.avatar} alt={customer.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                            ) : (
                                                                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                                                    <User size={16} />
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div>
                                                            <span style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)', display: 'block' }}>{customer?.name || 'Cliente não encontrado'}</span>
                                                            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{customer?.email}</span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td><span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{new Date(order.date).toLocaleDateString('pt-BR')}</span></td>
                                                <td>
                                                    <OrderChannelBadge channel={order.channel || 'Física'} />
                                                </td>
                                                <td>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
                                                        <CreditCard size={14} color="var(--text-muted)" /> {order.payment_method}
                                                    </div>
                                                </td>
                                                <td>
                                                    <span style={{ fontSize: '13px', fontWeight: 600 }}>
                                                        {order.installments_paid || 0}/{order.installments || 1}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span style={{
                                                        fontSize: '13px',
                                                        color: order.next_due_date && new Date(order.next_due_date) < new Date() && order.payment_status !== 'Pago' ? '#ef4444' : 'var(--text-secondary)',
                                                        fontWeight: order.next_due_date && new Date(order.next_due_date) < new Date() && order.payment_status !== 'Pago' ? 700 : 400
                                                    }}>
                                                        {order.next_due_date ? new Date(order.next_due_date).toLocaleDateString('pt-BR') : '-'}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span style={{
                                                        fontSize: '10px',
                                                        fontWeight: 700,
                                                        padding: '4px 8px',
                                                        borderRadius: '6px',
                                                        background: order.payment_status === 'Pago' ? 'rgba(16, 185, 129, 0.1)' :
                                                            order.payment_status === 'Pendente' ? 'rgba(245, 158, 11, 0.1)' :
                                                                'rgba(239, 68, 68, 0.1)',
                                                        color: order.payment_status === 'Pago' ? 'var(--accent-green)' :
                                                            order.payment_status === 'Pendente' ? '#f59e0b' : '#ef4444'
                                                    }}>
                                                        {order.payment_status.toUpperCase()}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                        <span style={{ fontWeight: 700 }}>R$ {order.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                                                        {remaining > 0 && (
                                                            <span style={{ fontSize: '10px', color: '#ef4444' }}>Falta: R$ {remaining.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td onClick={(e) => e.stopPropagation()}>
                                                    <div className="actions-cell">
                                                        <button
                                                            className="icon-btn"
                                                            title="Mais opções"
                                                            onClick={(e) => handleOpenRowMenu('order', order, e)}
                                                        >
                                                            <MoreVertical size={16} color="var(--text-muted)" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </>
                ) : (
                    <>
                        <div className="table-wrapper">
                            <table className="products-table">
                                <thead>
                                    <tr>
                                        <th>DATA</th>
                                        <th>CLIENTE</th>
                                        <th>VALOR</th>
                                        <th>FORMA DE PAGAMENTO</th>
                                        <th>OBSERVAÇÕES</th>
                                        <th className="text-right-header">AÇÕES</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {payments.length === 0 ? (
                                        <tr>
                                            <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                                                Nenhum recebimento registrado
                                            </td>
                                        </tr>
                                    ) : (
                                        payments
                                            .sort((a, b) => new Date(b.payment_date).getTime() - new Date(a.payment_date).getTime())
                                            .map((payment) => {
                                                const customer = customers.find(c => c.id === payment.customer_id);
                                                const order = orders.find(o => o.id === payment.order_id);

                                                return (
                                                    <tr key={payment.id}>
                                                        <td>
                                                            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                                                                {new Date(payment.payment_date).toLocaleDateString('pt-BR')}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                                <div style={{ width: '32px', height: '32px', borderRadius: '8px', overflow: 'hidden', background: 'var(--border)' }}>
                                                                    {customer?.avatar ? (
                                                                        <img src={customer.avatar} alt={customer.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                                    ) : (
                                                                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                                                            <User size={16} />
                                                                        </div>
                                                                    )}
                                                                </div>
                                                                <div>
                                                                    <span style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)', display: 'block' }}>
                                                                        {customer?.name || 'Cliente não encontrado'}
                                                                    </span>
                                                                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                                                                        {customer?.email}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <span style={{ fontWeight: 700, color: 'var(--accent-green)' }}>
                                                                R$ {payment.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
                                                                <CreditCard size={14} color="var(--text-muted)" /> {payment.payment_method}
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                                                                {payment.notes || '-'}
                                                            </span>
                                                        </td>
                                                        <td onClick={(e) => e.stopPropagation()}>
                                                            <div className="actions-cell">
                                                                <button
                                                                    className="icon-btn"
                                                                    title="Mais opções"
                                                                    onClick={(e) => handleOpenRowMenu('payment', payment, e)}
                                                                >
                                                                    <MoreVertical size={16} color="var(--text-muted)" />
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}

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
                            minWidth: '160px',
                            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)',
                            border: 'none',
                            zIndex: 99999,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '2px'
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {rowMenu.type === 'order' ? (
                            <>
                                <button
                                    onClick={() => {
                                        const order = rowMenu.item;
                                        setRowMenu(null);
                                        router.push(`/customers/${order.customer_id}/orders/${order.id}`);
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
                                    <span>Ver / Editar</span>
                                </button>
                                <div style={{ height: '1px', backgroundColor: 'rgba(255, 255, 255, 0.08)', margin: '2px 0' }} />
                                <button
                                    onClick={() => {
                                        const order = rowMenu.item;
                                        setRowMenu(null);
                                        handleDeleteOrder(order.id);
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
                            </>
                        ) : (
                            <>
                                <button
                                    onClick={() => {
                                        const payment = rowMenu.item;
                                        setRowMenu(null);
                                        handleEditPayment(payment);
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
                                    <Edit size={15} color="#f97316" />
                                    <span>Editar Pagamento</span>
                                </button>
                                <div style={{ height: '1px', backgroundColor: 'rgba(255, 255, 255, 0.08)', margin: '2px 0' }} />
                                <button
                                    onClick={() => {
                                        const payment = rowMenu.item;
                                        setRowMenu(null);
                                        handleDeletePayment(payment.id);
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
                            </>
                        )}
                    </div>,
                    document.body
                )}

                {/* Modal de Seleção de Cliente */}
                <Modal
                    isOpen={isCustomerModalOpen}
                    onClose={() => setIsCustomerModalOpen(false)}
                    title="Selecionar Cliente"
                >
                    <div>
                        <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                            Selecione o cliente para criar uma nova venda
                        </p>

                        {/* Search */}
                        <div className="search-wrapper" style={{ marginBottom: '1.5rem' }}>
                            <Search size={18} className="search-icon" />
                            <input
                                type="text"
                                placeholder="Buscar cliente..."
                                className="search-input-field"
                                value={customerSearchTerm}
                                onChange={(e) => setCustomerSearchTerm(e.target.value)}
                            />
                        </div>

                        {/* Customer List */}
                        <div style={{ maxHeight: '400px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {filteredCustomers.map(customer => (
                                <div
                                    key={customer.id}
                                    onClick={() => handleSelectCustomer(customer.id)}
                                    style={{
                                        padding: '1rem',
                                        border: '1px solid var(--border)',
                                        borderRadius: '12px',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s',
                                        background: 'rgba(255,255,255,0.02)'
                                    }}
                                    className="customer-select-item"
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', overflow: 'hidden', background: 'var(--border)' }}>
                                            {customer.avatar ? (
                                                <img src={customer.avatar} alt={customer.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            ) : (
                                                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                                    <User size={20} />
                                                </div>
                                            )}
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <span style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)', display: 'block' }}>{customer.name}</span>
                                            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{customer.email}</span>
                                        </div>
                                        <span className={`status-pill ${customer.status === 'Ativo' ? 'status-active' : 'status-draft'}`} style={{ fontSize: '10px' }}>
                                            {customer.status}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <style jsx>{`
                            .customer-select-item:hover {
                                background: rgba(255,255,255,0.05) !important;
                                border-color: var(--accent-blue) !important;
                            }
                        `}</style>
                    </div>
                </Modal>

                {/* Modal de Seleção de Cliente para Pagamento */}
                <Modal
                    isOpen={isPaymentCustomerModalOpen}
                    onClose={() => {
                        setIsPaymentCustomerModalOpen(false);
                        setPaymentCustomerSearchTerm('');
                    }}
                    title="Selecionar Cliente para Pagamento"
                >
                    <div>
                        <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                            Selecione o cliente para registrar um pagamento
                        </p>

                        {/* Search */}
                        <div className="search-wrapper" style={{ marginBottom: '1.5rem' }}>
                            <Search size={18} className="search-icon" />
                            <input
                                type="text"
                                placeholder="Buscar cliente..."
                                className="search-input-field"
                                value={paymentCustomerSearchTerm}
                                onChange={(e) => setPaymentCustomerSearchTerm(e.target.value)}
                            />
                        </div>

                        {/* Customer List */}
                        <div style={{ maxHeight: '400px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {customers
                                .filter(customer =>
                                    customer.name.toLowerCase().includes(paymentCustomerSearchTerm.toLowerCase()) ||
                                    customer.email.toLowerCase().includes(paymentCustomerSearchTerm.toLowerCase())
                                )
                                .map(customer => (
                                    <div
                                        key={customer.id}
                                        onClick={() => handleSelectCustomerForPayment(customer.id)}
                                        style={{
                                            padding: '1rem',
                                            border: '1px solid var(--border)',
                                            borderRadius: '12px',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s',
                                            background: 'rgba(255,255,255,0.02)'
                                        }}
                                        className="customer-select-item"
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                            <div style={{ width: '40px', height: '40px', borderRadius: '10px', overflow: 'hidden', background: 'var(--border)' }}>
                                                {customer.avatar ? (
                                                    <img src={customer.avatar} alt={customer.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                ) : (
                                                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                                        <User size={20} />
                                                    </div>
                                                )}
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <span style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)', display: 'block' }}>{customer.name}</span>
                                                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{customer.email}</span>
                                            </div>
                                            <span className={`status-pill ${customer.status === 'Ativo' ? 'status-active' : 'status-draft'}`} style={{ fontSize: '10px' }}>
                                                {customer.status}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                        </div>
                    </div>
                </Modal>

                {/* Modal de Pagamento */}
                <Modal
                    isOpen={isPaymentModalOpen}
                    onClose={() => {
                        setIsPaymentModalOpen(false);
                        resetPaymentForm();
                    }}
                    title={editingPayment ? "Editar Recebimento" : "Novo Recebimento"}
                >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {/* Cliente Selecionado */}
                        {selectedCustomerId && (() => {
                            const customer = customers.find(c => c.id === selectedCustomerId);
                            return customer ? (
                                <div style={{
                                    padding: '1rem',
                                    background: 'rgba(59, 130, 246, 0.1)',
                                    border: '1px solid rgba(59, 130, 246, 0.3)',
                                    borderRadius: '12px',
                                    marginBottom: '0.5rem'
                                }}>
                                    <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                        Cliente
                                    </p>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', overflow: 'hidden', background: 'var(--border)' }}>
                                            {customer.avatar ? (
                                                <img src={customer.avatar} alt={customer.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            ) : (
                                                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                                    <User size={20} />
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <span style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)', display: 'block' }}>
                                                {customer.name}
                                            </span>
                                            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                                                {customer.email}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ) : null;
                        })()}

                        <div>
                            <label className="label" style={{ marginBottom: '0.5rem', display: 'block' }}>
                                Valor (R$)
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                className="input"
                                value={paymentAmount}
                                onChange={(e) => setPaymentAmount(e.target.value)}
                                placeholder="0,00"
                                autoFocus
                                style={{ width: '100%' }}
                            />
                        </div>

                        <div>
                            <label className="label" style={{ marginBottom: '0.5rem', display: 'block' }}>
                                Data do Pagamento
                            </label>
                            <input
                                type="date"
                                className="input"
                                value={paymentDate}
                                onChange={(e) => setPaymentDate(e.target.value)}
                                style={{ width: '100%' }}
                            />
                        </div>

                        <div>
                            <label className="label" style={{ marginBottom: '0.5rem', display: 'block' }}>
                                Forma de Pagamento
                            </label>
                            <CustomDropdown
                                value={paymentMethod}
                                onChange={setPaymentMethod}
                                placeholder="Selecione a forma de pagamento"
                                options={[
                                    { label: 'Dinheiro', value: 'Dinheiro' },
                                    { label: 'PIX', value: 'PIX' },
                                    { label: 'Cartão de Crédito', value: 'Cartão de Crédito' },
                                    { label: 'Cartão de Débito', value: 'Cartão de Débito' },
                                    { label: 'Boleto', value: 'Boleto' },
                                    { label: 'Transferência', value: 'Transferência' }
                                ]}
                            />
                        </div>

                        <div>
                            <label className="label" style={{ marginBottom: '0.5rem', display: 'block' }}>
                                Venda (opcional)
                            </label>
                            {orders.filter(o => o.customer_id === selectedCustomerId).length === 0 ? (
                                <div style={{
                                    padding: '1rem',
                                    background: 'rgba(245, 158, 11, 0.1)',
                                    border: '1px solid rgba(245, 158, 11, 0.3)',
                                    borderRadius: '8px',
                                    color: '#f59e0b',
                                    fontSize: '13px'
                                }}>
                                    ⚠️ Este cliente não possui vendas cadastradas.
                                </div>
                            ) : (
                                <>
                                    <CustomDropdown
                                        value={selectedOrderId}
                                        onChange={(value) => {
                                            setSelectedOrderId(value);
                                            setSelectedInstallment('');
                                        }}
                                        placeholder="Selecione uma venda ou deixe em branco para dívida avulsa"
                                        options={[
                                            { label: '💰 Dívida Avulsa (sem venda vinculada)', value: '' },
                                            ...orders
                                                .filter(o => o.customer_id === selectedCustomerId)
                                                .map((order, index) => ({
                                                    label: `Venda #${orders.filter(o => o.customer_id === selectedCustomerId).length - index} - R$ ${order.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
                                                    value: order.id
                                                }))
                                        ]}
                                    />

                                    {/* Mostrar dívida avulsa atual do cliente */}
                                    {!selectedOrderId && selectedCustomerId && (() => {
                                        const customer = customers.find(c => c.id === selectedCustomerId);
                                        if (!customer || !customer.standalone_debt || customer.standalone_debt <= 0) return null;

                                        return (
                                            <div style={{
                                                padding: '0.75rem',
                                                background: 'rgba(239, 68, 68, 0.1)',
                                                border: '1px solid rgba(239, 68, 68, 0.3)',
                                                borderRadius: '8px',
                                                marginTop: '0.5rem'
                                            }}>
                                                <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                                                    Dívida Avulsa Atual:
                                                </p>
                                                <p style={{ fontSize: '16px', fontWeight: 700, color: '#ef4444', margin: 0 }}>
                                                    R$ {customer.standalone_debt.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                                </p>
                                            </div>
                                        );
                                    })()}

                                    {/* Informações da Venda Selecionada */}
                                    {selectedOrderId && (() => {
                                        const selectedOrder = orders.find(o => o.id === selectedOrderId);
                                        if (!selectedOrder) return null;

                                        const remaining = selectedOrder.total - (selectedOrder.amount_paid || 0);

                                        return (
                                            <div style={{
                                                padding: '1rem',
                                                background: 'rgba(16, 185, 129, 0.1)',
                                                border: '1px solid rgba(16, 185, 129, 0.3)',
                                                borderRadius: '12px',
                                                marginTop: '1rem'
                                            }}>
                                                <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                                    Informações da Venda
                                                </p>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                                    <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Valor Total:</span>
                                                    <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                                                        R$ {selectedOrder.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                                    </span>
                                                </div>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                                    <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Já Pago:</span>
                                                    <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--accent-green)' }}>
                                                        R$ {(selectedOrder.amount_paid || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                                    </span>
                                                </div>
                                                <div style={{
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    paddingTop: '0.5rem',
                                                    borderTop: '1px solid rgba(16, 185, 129, 0.2)'
                                                }}>
                                                    <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>Restante:</span>
                                                    <span style={{ fontSize: '14px', fontWeight: 700, color: remaining > 0 ? '#f59e0b' : 'var(--accent-green)' }}>
                                                        R$ {remaining.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })()}
                                </>
                            )}
                        </div>

                        {selectedOrderId && (() => {
                            const selectedOrder = orders.find(o => o.id === selectedOrderId);
                            return selectedOrder && selectedOrder.installments > 1 ? (
                                <div>
                                    <label className="label" style={{ marginBottom: '0.5rem', display: 'block' }}>
                                        Parcela (opcional)
                                    </label>
                                    <CustomDropdown
                                        value={selectedInstallment}
                                        onChange={setSelectedInstallment}
                                        placeholder="Selecione a parcela"
                                        options={[
                                            { label: 'Nenhuma', value: '' },
                                            ...Array.from({ length: selectedOrder.installments }, (_, i) => ({
                                                label: `Parcela ${i + 1}/${selectedOrder.installments}`,
                                                value: String(i + 1)
                                            }))
                                        ]}
                                    />
                                </div>
                            ) : null;
                        })()}

                        <div>
                            <label className="label" style={{ marginBottom: '0.5rem', display: 'block' }}>
                                Observações (opcional)
                            </label>
                            <textarea
                                className="input"
                                value={paymentNotes}
                                onChange={(e) => setPaymentNotes(e.target.value)}
                                placeholder="Adicione observações sobre este pagamento"
                                rows={3}
                                style={{ width: '100%', resize: 'vertical' }}
                            />
                        </div>

                        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                            <button
                                onClick={() => {
                                    setIsPaymentModalOpen(false);
                                    resetPaymentForm();
                                }}
                                className="btn-action-outline"
                                style={{ flex: 1, padding: '0.625rem 1.25rem' }}
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={editingPayment ? handleUpdatePayment : handleCreatePayment}
                                className="btn-add-product"
                                style={{ flex: 1, padding: '0.625rem 1.25rem' }}
                            >
                                {editingPayment ? 'Atualizar' : 'Registrar'}
                            </button>
                        </div>
                    </div>
                </Modal>

                <ToastContainer toasts={toasts} onClose={id => setToasts(prev => prev.filter(t => t.id !== id))} />
                <ConfirmModal
                    isOpen={confirmState.isOpen}
                    onClose={() => setConfirmState(prev => ({ ...prev, isOpen: false }))}
                    onConfirm={confirmState.onConfirm}
                    title={confirmState.title}
                    message={confirmState.message}
                />
            </div>
        </AppLayout >
    );
}
