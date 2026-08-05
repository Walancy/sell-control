"use client";

import React, { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
    ChevronLeft,
    Pencil,
    Trash2,
    Mail,
    Phone,
    MapPin,
    Calendar,
    ShoppingBag,
    DollarSign,
    TrendingUp,
    FileText,
    ExternalLink,
    Eye,
    MessageCircle,
    Plus,
    Copy,
    CheckCircle2,
    Clock,
    CreditCard,
    Star,
    ShieldCheck,
    ArrowUpRight,
    MoreHorizontal,
    Download,
    History,
    User,
    Edit
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useEffect, useMemo } from 'react';
import { customerService } from '@/lib/services/customerService';
import { orderService } from '@/lib/services/orderService';
import { paymentService } from '@/lib/services/paymentService';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { ToastContainer, ToastMessage } from '@/components/ui/Toast';
import { CustomDropdown } from '@/components/ui/CustomDropdown';
import { LoadingBar } from '@/components/ui/LoadingBar';
import { Customer, Order, CustomerPayment } from '@/lib/types';

type TabType = 'orders' | 'notes' | 'payments';

export default function CustomerDetailsClientPage() {
    const router = useRouter();
    const params = useParams();
    const customerId = params.id as string;

    const [customer, setCustomer] = useState<Customer | null>(null);
    const [orders, setOrders] = useState<Order[]>([]);
    const [payments, setPayments] = useState<CustomerPayment[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [copied, setCopied] = useState(false);
    const [activeTab, setActiveTab] = useState<TabType>('orders');
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [paymentAmount, setPaymentAmount] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('Dinheiro');
    const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
    const [paymentNotes, setPaymentNotes] = useState('');
    const [selectedOrderId, setSelectedOrderId] = useState<string>('');
    const [selectedInstallment, setSelectedInstallment] = useState<string>('');
    const [toasts, setToasts] = useState<ToastMessage[]>([]);
    const showToast = (message: string, type: ToastMessage['type'] = 'success') => {
        setToasts(prev => [...prev, { id: Date.now().toString(), message, type }]);
    };
    const [confirmState, setConfirmState] = useState<{ isOpen: boolean; title: string; message: string; onConfirm: () => void }>({
        isOpen: false, title: '', message: '', onConfirm: () => {}
    });

    // Calculated KPIs - must be before useEffect
    const totalPaid = useMemo(() => {
        return payments.reduce((sum, payment) => sum + payment.amount, 0);
    }, [payments]);

    const totalOpen = useMemo(() => {
        const ordersDebt = orders.reduce((sum, order) => sum + (order.total - (order.amount_paid || 0)), 0);
        return ordersDebt + (customer?.standalone_debt || 0);
    }, [orders, customer]);

    useEffect(() => {
        loadCustomerData();
    }, [customerId]);

    const loadCustomerData = async () => {
        try {
            setIsLoading(true);
            const customerData = await customerService.getById(customerId);
            setCustomer(customerData);

            if (customerData) {
                const [ordersData, paymentsData] = await Promise.all([
                    orderService.getByCustomerId(customerId),
                    paymentService.getByCustomerId(customerId)
                ]);
                setOrders(ordersData);
                setPayments(paymentsData);
            }
        } catch (error) {
            console.error('Error loading customer data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <AppLayout>
                <LoadingBar />
            </AppLayout>
        );
    }

    if (!customer) {
        return (
            <AppLayout>
                <div style={{ padding: '2rem', textAlign: 'center' }}>
                    <h2>Cliente não encontrado</h2>
                    <button className="btn-add-product" onClick={() => router.push('/customers')}>Voltar para lista</button>
                </div>
            </AppLayout>
        );
    }

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    // Mock data for the new features
    const loyaltyScore = 85;
    const segment = customer.totalSpent > 2000 ? 'VIP' : 'Regular';

    const orderHistory = orders;

    const handleDeleteOrder = (orderId: string) => {
        setConfirmState({
            isOpen: true,
            title: 'Excluir Venda',
            message: 'Tem certeza que deseja excluir esta venda? Esta ação não pode ser desfeita.',
            onConfirm: async () => {
                try {
                    await orderService.delete(orderId);
                    setOrders(prev => prev.filter(o => o.id !== orderId));
                } catch (error) {
                    console.error('Error deleting order:', error);
                    showToast('Erro ao excluir venda', 'error');
                }
            }
        });
    };

    const handleCreatePayment = async () => {
        if (!paymentAmount || isNaN(parseFloat(paymentAmount))) {
            showToast('Por favor, digite um valor válido.', 'error');
            return;
        }


        try {
            const newPayment = await paymentService.create({
                customer_id: customerId,
                order_id: selectedOrderId || null,
                installment_number: selectedInstallment ? parseInt(selectedInstallment) : null,
                amount: parseFloat(paymentAmount),
                payment_date: paymentDate,
                payment_method: paymentMethod,
                notes: paymentNotes || undefined
            });

            setPayments(prev => [newPayment, ...prev]);

            // Recarregar vendas para atualizar amount_paid
            // if (selectedOrderId) {
            const ordersData = await orderService.getByCustomerId(customerId);
            setOrders(ordersData);
            // }

            setIsPaymentModalOpen(false);
            setPaymentAmount('');
            setPaymentNotes('');
            setSelectedOrderId('');
            setSelectedInstallment('');
            setPaymentDate(new Date().toISOString().split('T')[0]);
        } catch (error) {
            console.error('Error creating payment:', error);
            showToast('Erro ao registrar pagamento.', 'error');
        }
    };

    const handleDeletePayment = (paymentId: string) => {
        setConfirmState({
            isOpen: true,
            title: 'Excluir Pagamento',
            message: 'Tem certeza que deseja excluir este pagamento?',
            onConfirm: async () => {
                try {
                    const payment = payments.find(p => p.id === paymentId);
                    await paymentService.delete(paymentId);
                    setPayments(prev => prev.filter(p => p.id !== paymentId));

                    // Recarregar vendas se o pagamento estava associado a uma
                    // if (payment?.order_id) {
                    const ordersData = await orderService.getByCustomerId(customerId);
                    setOrders(ordersData);
                    // }
                } catch (error) {
                    console.error('Error deleting payment:', error);
                    showToast('Erro ao excluir pagamento', 'error');
                }
            }
        });
    };


    return (
        <AppLayout>
            <div className="animate-fade-in" style={{ width: '100%' }}>
                {/* Breadcrumbs & Actions */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '13px' }}>
                        <button onClick={() => router.push('/customers')} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            Clientes
                        </button>
                        <span>/</span>
                        <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{customer.name}</span>
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                        <button className="btn-action-outline" style={{ padding: '0.5rem 1rem' }} onClick={() => setIsConfirmOpen(true)}>
                            <Trash2 size={16} />
                        </button>
                        <button className="btn-action-outline" style={{ padding: '0.5rem 1rem' }} onClick={() => router.push(`/customers/${customer.id}/edit`)}>
                            <Pencil size={16} /> Editar
                        </button>
                        <button className="btn-add-product" style={{ padding: '0.5rem 1.25rem' }} onClick={() => router.push(`/customers/${customer.id}/orders/new`)}>
                            <Plus size={18} /> Nova Venda
                        </button>
                    </div>
                </div>

                {/* Main Header Card */}
                <div className="card" style={{
                    padding: '1.5rem',
                    marginBottom: '1.5rem',
                    background: 'linear-gradient(135deg, var(--card-bg) 0%, rgba(255,255,255,0.02) 100%)',
                    position: 'relative',
                    overflow: 'hidden'
                }}>
                    <div style={{ position: 'absolute', top: '-20px', right: '-20px', opacity: 0.05 }}>
                        <User size={150} />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', position: 'relative', zIndex: 1 }}>
                        {/* Top Section: Avatar, Info, Score */}
                        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
                            <div style={{ position: 'relative' }}>
                                <div style={{ width: '80px', height: '80px', borderRadius: '20px', overflow: 'hidden', border: '3px solid var(--border)', boxShadow: '0 8px 20px rgba(0,0,0,0.15)' }}>
                                    <img src={customer.avatar || `https://ui-avatars.com/api/?name=${customer.name}&background=random&size=200`} alt={customer.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                </div>
                                <div style={{
                                    position: 'absolute',
                                    bottom: '-4px',
                                    right: '-4px',
                                    background: 'var(--accent-green)',
                                    width: '22px',
                                    height: '22px',
                                    borderRadius: '50%',
                                    border: '3px solid var(--card-bg)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    <ShieldCheck size={12} color="white" />
                                </div>
                            </div>

                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                                    <h1 style={{ fontSize: '24px', fontWeight: 800, letterSpacing: '-0.02em' }}>{customer.name}</h1>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <span className={`status-pill ${customer.status === 'Ativo' ? 'status-active' : 'status-draft'}`} style={{ fontSize: '10px', padding: '2px 10px' }}>
                                            {customer.status}
                                        </span>
                                        <span style={{
                                            background: segment === 'VIP' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(255,255,255,0.05)',
                                            color: segment === 'VIP' ? '#f59e0b' : 'var(--text-muted)',
                                            padding: '2px 10px',
                                            borderRadius: '20px',
                                            fontSize: '10px',
                                            fontWeight: 700,
                                            border: `1px solid ${segment === 'VIP' ? 'rgba(245, 158, 11, 0.2)' : 'var(--border)'}`
                                        }}>
                                            {segment}
                                        </span>
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '1.5rem' }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '13px' }}>
                                            <Mail size={14} /> {customer.email}
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '13px' }}>
                                            <Phone size={14} /> {customer.phone}
                                        </div>
                                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                                            <button className="btn-action-outline" style={{ padding: '4px 12px', fontSize: '12px', color: '#25D366', borderColor: 'rgba(37, 211, 102, 0.2)', background: 'rgba(37, 211, 102, 0.05)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                <MessageCircle size={14} /> WhatsApp
                                            </button>
                                            <button className="btn-action-outline" style={{ padding: '4px 12px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                <Mail size={14} /> E-mail
                                            </button>
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', gap: '10px', borderLeft: '1px solid var(--border)', paddingLeft: '1.5rem' }}>
                                        <div style={{ color: 'var(--accent-blue)', marginTop: '2px' }}><MapPin size={16} /></div>
                                        <div style={{ fontSize: '12px', lineHeight: '1.4' }}>
                                            <p style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{customer.address.street}, {customer.address.number}</p>
                                            <p style={{ color: 'var(--text-secondary)' }}>{customer.address.neighborhood}</p>
                                            <p style={{ color: 'var(--text-secondary)' }}>{customer.address.city} - {customer.address.state}</p>
                                            <p style={{ color: 'var(--text-muted)', fontSize: '10px' }}>CEP: {customer.address.zipCode}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div style={{ textAlign: 'right', minWidth: '180px' }}>
                                <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '6px' }}>LOYALTY SCORE</p>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '10px' }}>
                                    <div style={{ width: '100px', height: '6px', background: 'var(--border)', borderRadius: '3px', overflow: 'hidden' }}>
                                        <div style={{ width: `${loyaltyScore}%`, height: '100%', background: 'linear-gradient(90deg, var(--accent-blue), var(--accent-purple))' }} />
                                    </div>
                                    <span style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-primary)' }}>{loyaltyScore}</span>
                                </div>
                                <p style={{ fontSize: '10px', color: 'var(--accent-green)', marginTop: '2px', fontWeight: 600 }}>+12% que o mês passado</p>
                            </div>
                        </div>

                        {/* Bottom Section: Financial Summary (KPIs) */}
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            gap: '1.5rem',
                            paddingTop: '1.5rem',
                            borderTop: '1px solid var(--border)',
                            flexWrap: 'wrap'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-green)' }}>
                                    <CheckCircle2 size={18} />
                                </div>
                                <div>
                                    <p style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Pago</p>
                                    <h2 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--accent-green)' }}>
                                        R$ {totalPaid.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                    </h2>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(245, 158, 11, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f59e0b' }}>
                                    <Clock size={18} />
                                </div>
                                <div>
                                    <p style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Em Aberto</p>
                                    <h2 style={{ fontSize: '16px', fontWeight: 600, color: '#f59e0b' }}>
                                        R$ {totalOpen.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                    </h2>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(59, 130, 246, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-blue)' }}>
                                    <DollarSign size={18} />
                                </div>
                                <div>
                                    <p style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Saldo Total</p>
                                    <h2 style={{ fontSize: '16px', fontWeight: 600 }}>R$ {customer.totalSpent.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h2>
                                </div>
                            </div>

                            {customer.standalone_debt && customer.standalone_debt > 0 ? (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(239, 68, 68, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef4444' }}>
                                        <DollarSign size={18} />
                                    </div>
                                    <div>
                                        <p style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Dívida Avulsa</p>
                                        <h2 style={{ fontSize: '16px', fontWeight: 600, color: '#ef4444' }}>R$ {customer.standalone_debt.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h2>
                                    </div>
                                </div>
                            ) : null}

                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(139, 92, 246, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-purple)' }}>
                                    <ShoppingBag size={18} />
                                </div>
                                <div>
                                    <p style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Vendas</p>
                                    <h2 style={{ fontSize: '16px', fontWeight: 800 }}>{customer.totalOrders}</h2>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tabs Navigation */}
                <div style={{ display: 'flex', gap: '2rem', borderBottom: '1px solid var(--border)', marginBottom: '2rem' }}>
                    {[
                        { id: 'orders', label: 'Vendas', icon: <ShoppingBag size={18} /> },
                        { id: 'payments', label: 'Pagamentos', icon: <DollarSign size={18} /> },
                        { id: 'notes', label: 'Notas e Observações', icon: <FileText size={18} /> },
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as TabType)}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '1rem 0',
                                background: 'none',
                                border: 'none',
                                borderBottom: activeTab === tab.id ? '2px solid var(--accent-blue)' : '2px solid transparent',
                                color: activeTab === tab.id ? 'var(--accent-blue)' : 'var(--text-muted)',
                                fontWeight: 600,
                                fontSize: '14px',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease'
                            }}
                        >
                            {tab.icon} {tab.label}
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                <div style={{ width: '100%' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                        {activeTab === 'orders' && (
                            <div className="card" style={{ padding: '0' }}>
                                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Gerenciamento de Vendas</h3>
                                        <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>Acompanhe o status, pagamentos e histórico de vendas</p>
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                                        <div style={{ position: 'relative' }}>
                                            <input
                                                type="text"
                                                placeholder="Buscar venda..."
                                                style={{
                                                    padding: '8px 12px 8px 36px',
                                                    borderRadius: '10px',
                                                    border: '1px solid var(--border)',
                                                    background: 'rgba(255,255,255,0.02)',
                                                    fontSize: '13px',
                                                    width: '200px'
                                                }}
                                            />
                                            <ShoppingBag size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                        </div>
                                        <button className="btn-action-outline" style={{ fontSize: '12px' }}><Download size={14} /> Exportar</button>
                                        <button className="btn-add-product" style={{ fontSize: '12px', padding: '8px 16px' }} onClick={() => router.push(`/customers/${customer.id}/orders/new`)}>
                                            <Plus size={14} /> Nova Venda
                                        </button>
                                    </div>
                                </div>
                                <div className="table-wrapper" style={{ border: 'none', borderRadius: '0' }}>
                                    <table className="products-table">
                                        <thead>
                                            <tr>
                                                <th>VENDA</th>
                                                <th>DATA</th>
                                                <th>FORMA PAGTO</th>
                                                <th>PARCELAS</th>
                                                <th>VENCIMENTO</th>
                                                <th>STATUS PAGTO</th>
                                                <th>VALOR / RESTANTE</th>
                                                <th className="text-right-header">AÇÕES</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {orderHistory.map((order, index) => {
                                                const remaining = order.total - (order.amount_paid || 0);
                                                return (
                                                    <tr
                                                        key={order.id}
                                                        onClick={() => router.push(`/customers/${customer.id}/orders/${order.id}`)}
                                                        style={{ cursor: 'pointer' }}
                                                    >
                                                        <td>
                                                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                                <span style={{ fontWeight: 700 }}>#{orderHistory.length - index}</span>
                                                                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>ID: {order.id.slice(0, 8)}</span>
                                                            </div>
                                                        </td>
                                                        <td><span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{new Date(order.date).toLocaleDateString('pt-BR')}</span></td>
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
                                                                        order.payment_status === 'Atrasado' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(255,255,255,0.05)',
                                                                color: order.payment_status === 'Pago' ? 'var(--accent-green)' :
                                                                    order.payment_status === 'Pendente' ? '#f59e0b' :
                                                                        order.payment_status === 'Atrasado' ? '#ef4444' : 'var(--text-muted)'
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
                                                                <button className="icon-btn" title="Editar" onClick={() => router.push(`/customers/${customer.id}/orders/${order.id}`)}>
                                                                    <Edit size={16} />
                                                                </button>
                                                                <button className="icon-btn delete-btn" title="Excluir" onClick={() => handleDeleteOrder(order.id)}>
                                                                    <Trash2 size={16} />
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                                <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Mostrando {orderHistory.length} vendas</span>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button className="btn-action-outline" style={{ padding: '6px 12px', fontSize: '12px' }} disabled>Anterior</button>
                                        <button className="btn-action-outline" style={{ padding: '6px 12px', fontSize: '12px' }} disabled>Próximo</button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'payments' && (
                            <div className="card" style={{ padding: '0' }}>
                                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Histórico de Pagamentos</h3>
                                        <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>Registre e acompanhe todos os pagamentos recebidos</p>
                                    </div>
                                    <button className="btn-add-product" style={{ fontSize: '12px', padding: '8px 16px' }} onClick={() => setIsPaymentModalOpen(true)}>
                                        <Plus size={14} /> Registrar Pagamento
                                    </button>
                                </div>
                                <div className="table-wrapper" style={{ border: 'none', borderRadius: '0' }}>
                                    <table className="products-table">
                                        <thead>
                                            <tr>
                                                <th>DATA</th>
                                                <th>VALOR</th>
                                                <th>FORMA DE PAGAMENTO</th>
                                                <th>VENDA</th>
                                                <th>OBSERVAÇÕES</th>
                                                <th className="text-right-header">AÇÕES</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {payments.length === 0 ? (
                                                <tr>
                                                    <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                                                        Nenhum pagamento registrado
                                                    </td>
                                                </tr>
                                            ) : (
                                                payments.map((payment, index) => (
                                                    <tr key={payment.id}>
                                                        <td><span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{new Date(payment.payment_date).toLocaleDateString('pt-BR')}</span></td>
                                                        <td><span style={{ fontWeight: 700, color: 'var(--accent-green)' }}>R$ {payment.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span></td>
                                                        <td>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
                                                                <CreditCard size={14} color="var(--text-muted)" /> {payment.payment_method}
                                                            </div>
                                                        </td>
                                                        <td>
                                                            {payment.order_id ? (
                                                                <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                                    <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--accent-blue)' }}>
                                                                        Venda #{orders.length - orders.findIndex(o => o.id === payment.order_id)}
                                                                    </span>
                                                                    {payment.installment_number && (
                                                                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                                                                            Parcela {payment.installment_number}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            ) : (
                                                                <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>-</span>
                                                            )}
                                                        </td>
                                                        <td><span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{payment.notes || '-'}</span></td>
                                                        <td onClick={(e) => e.stopPropagation()}>
                                                            <div className="actions-cell">
                                                                <button className="icon-btn delete-btn" title="Excluir" onClick={() => handleDeletePayment(payment.id)}>
                                                                    <Trash2 size={16} />
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                                <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Total recebido: <strong style={{ color: 'var(--accent-green)' }}>R$ {payments.reduce((sum, p) => sum + p.amount, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong></span>
                                </div>
                            </div>
                        )}

                        {activeTab === 'notes' && (
                            <div className="card" style={{ padding: '1.5rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                    <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Notas Internas</h3>
                                    <button className="btn-add-product" style={{ fontSize: '13px', padding: '6px 12px' }}><Plus size={14} /> Adicionar Nota</button>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    <div style={{ padding: '1.25rem', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)', borderRadius: '16px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--accent-blue)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 700 }}>AD</div>
                                                <span style={{ fontSize: '13px', fontWeight: 600 }}>Admin</span>
                                            </div>
                                            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>15 Dez 2025</span>
                                        </div>
                                        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                                            Cliente preferencial. Costuma comprar no início do mês. Prefere entrega no período da tarde e sempre solicita conferência da nota fiscal no ato da entrega.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                </div>

                <ConfirmModal
                    isOpen={isConfirmOpen}
                    onClose={() => setIsConfirmOpen(false)}
                    onConfirm={() => {
                        setIsConfirmOpen(false);
                        router.push('/customers');
                    }}
                    title="Excluir Cliente"
                    message="Tem certeza que deseja excluir este cliente? Esta ação não pode ser desfeita e removerá todo o histórico associado."
                />

                <ConfirmModal
                    isOpen={confirmState.isOpen}
                    onClose={() => setConfirmState(prev => ({ ...prev, isOpen: false }))}
                    onConfirm={confirmState.onConfirm}
                    title={confirmState.title}
                    message={confirmState.message}
                />

                <ToastContainer toasts={toasts} onClose={id => setToasts(prev => prev.filter(t => t.id !== id))} />

                {/* Payment Registration Modal */}
                {isPaymentModalOpen && (
                    <div className="overlay" onClick={() => setIsPaymentModalOpen(false)}>
                        <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '0.5rem' }}>
                                    Registrar Pagamento
                                </h3>
                                <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                                    Adicione um novo pagamento ao histórico do cliente
                                </p>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
                                <div>
                                    <label className="label" style={{ marginBottom: '0.5rem', display: 'block' }}>
                                        Valor (R$)
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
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
                                    {orders.length === 0 ? (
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
                                    ) : null}

                                    <CustomDropdown
                                        value={selectedOrderId}
                                        onChange={(value) => {
                                            setSelectedOrderId(value);
                                            setSelectedInstallment('');
                                        }}
                                        placeholder="Selecione uma venda ou deixe em branco para dívida avulsa"
                                        options={[
                                            { label: '💰 Dívida Avulsa (sem venda vinculada)', value: '' },
                                            ...orders.map((order, index) => ({
                                                label: `Venda #${orders.length - index} - R$ ${order.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
                                                value: order.id
                                            }))
                                        ]}
                                    />

                                    {/* Mostrar dívida avulsa atual do cliente */}
                                    {!selectedOrderId && customer && (() => {
                                        if (!customer.standalone_debt || customer.standalone_debt <= 0) return null;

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
                                        placeholder="Ex: Pagamento parcial da venda #123"
                                        rows={3}
                                        style={{ width: '100%', resize: 'vertical' }}
                                    />
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                                <button
                                    onClick={() => setIsPaymentModalOpen(false)}
                                    className="btn-action-outline"
                                    style={{ padding: '0.625rem 1.25rem' }}
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={handleCreatePayment}
                                    className="btn-add-product"
                                    style={{ padding: '0.625rem 1.25rem' }}
                                >
                                    Registrar
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AppLayout >
    );
}
