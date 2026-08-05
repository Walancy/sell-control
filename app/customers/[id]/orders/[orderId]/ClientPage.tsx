"use client";

import { useState, useMemo, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
    ChevronLeft,
    Printer,
    Package,
    CreditCard,
    MapPin,
    LayoutGrid,
    FileText,
    Edit3,
    Save,
    Search,
    Plus,
    Minus,
    Copy,
    Download
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { customerService } from '@/lib/services/customerService';
import { productService } from '@/lib/services/productService';
import { orderService } from '@/lib/services/orderService';
import { Product, Order, Customer } from '@/lib/types';
import { CustomDropdown } from '@/components/ui/CustomDropdown';
import { LoadingBar } from '@/components/ui/LoadingBar';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { ToastContainer, ToastMessage } from '@/components/ui/Toast';
import { formatOrderForNFe, downloadCSV, copyToClipboard } from '@/lib/utils/nfeExport';

type SaleTab = 'products' | 'payment' | 'review';

type SortConfig = {
    key: keyof Product | '';
    direction: 'asc' | 'desc';
};

export default function OrderDetailsClientPage() {
    const router = useRouter();
    const params = useParams();
    const customerId = params.id as string;
    const orderId = params.orderId as string;

    const [customer, setCustomer] = useState<Customer | null>(null);
    const [order, setOrder] = useState<Order | null>(null);
    const [allProducts, setAllProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');
    const [editTab, setEditTab] = useState<SaleTab>('products');
    const [isEditing, setIsEditing] = useState(false);

    // Edit State
    const [editItems, setEditItems] = useState<{ product: Product, quantity: number }[]>([]);
    const [editPaymentMethod, setEditPaymentMethod] = useState('');
    const [editPaymentStatus, setEditPaymentStatus] = useState('');
    const [editInstallments, setEditInstallments] = useState(1);
    const [editNotes, setEditNotes] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState<SortConfig>({ key: '', direction: 'asc' });
    const [copied, setCopied] = useState(false);
    const [toasts, setToasts] = useState<ToastMessage[]>([]);
    const showToast = (message: string, type: ToastMessage['type'] = 'success') => {
        setToasts(prev => [...prev, { id: Date.now().toString(), message, type }]);
    };
    const [confirmState, setConfirmState] = useState<{ isOpen: boolean; title: string; message: string; onConfirm: () => void }>({
        isOpen: false, title: '', message: '', onConfirm: () => {}
    });

    // Filters for product selection
    const [selectedBrand, setSelectedBrand] = useState('Todas');

    const handleCopyNFeData = async () => {
        if (!order || !customer) return;
        const data = formatOrderForNFe(order, customer);
        const success = await copyToClipboard(data);
        if (success) {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const handleDownloadCSV = () => {
        if (!order || !customer) return;
        downloadCSV(order, customer);
    };

    useEffect(() => {
        loadData();
    }, [customerId, orderId]);

    const [orderNumber, setOrderNumber] = useState<number | null>(null);

    const loadData = async () => {
        try {
            setIsLoading(true);
            const [customerData, customerOrders, productsData, fullOrder] = await Promise.all([
                customerService.getById(customerId),
                orderService.getByCustomerId(customerId),
                productService.getAll(),
                orderService.getById(orderId)
            ]);

            setCustomer(customerData);
            setAllProducts(productsData);

            if (fullOrder) {
                setOrder(fullOrder);

                // Calculate order number based on the list
                const sortedOrders = customerOrders.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
                const index = sortedOrders.findIndex(o => o.id === orderId);
                if (index !== -1) {
                    setOrderNumber(sortedOrders.length - index);
                }
            }
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    // Helper to parse paid installments from notes
    const getPaidInstallments = (notes: string | undefined): number[] => {
        if (!notes) return [];
        const match = notes.match(/\[SYSTEM_DATA:{"paid_installments":\[(.*?)\]}\]/);
        if (match && match[1]) {
            return match[1].split(',').map(Number);
        }
        return [];
    };

    const handlePayInstallment = (index: number) => {
        if (!order) return;

        setConfirmState({
            isOpen: true,
            title: 'Confirmar Recebimento',
            message: `Confirmar o recebimento da ${index + 1}ª parcela?`,
            onConfirm: async () => {
                if (!order) return;
                try {
                    setIsLoading(true);
                    const currentNotes = order.notes || '';
                    const paidInstallments = getPaidInstallments(currentNotes);

                    if (!paidInstallments.includes(index)) {
                        paidInstallments.push(index);
                    }

                    // Remove old system data if exists
                    const cleanNotes = currentNotes.replace(/\[SYSTEM_DATA:\{.*?\}\]/g, '').trim();
                    const newSystemData = `[SYSTEM_DATA:{"paid_installments":[${paidInstallments.join(',')}]}]`;
                    const newNotes = cleanNotes ? `${cleanNotes}\n\n${newSystemData}` : newSystemData;

                    // Determine new payment status
                    let newStatus = order.payment_status;
                    if (paidInstallments.length === order.installments) {
                        newStatus = 'Pago';
                    } else if (paidInstallments.length > 0) {
                        newStatus = 'Parcial';
                    }

                    // Calculate tracking fields
                    const totalPaidInstallments = paidInstallments.length;
                    const installmentValue = order.total / order.installments;
                    const newAmountPaid = installmentValue * totalPaidInstallments;

                    // Calculate next due date
                    let nextDueDate = null;
                    if (totalPaidInstallments < order.installments) {
                        // Find the first unpaid installment index
                        for (let i = 0; i < order.installments; i++) {
                            if (!paidInstallments.includes(i)) {
                                const nextDate = new Date(order.date);
                                nextDate.setMonth(nextDate.getMonth() + i);
                                nextDueDate = nextDate.toISOString();
                                break;
                            }
                        }
                    }

                    const updatedOrder = {
                        notes: newNotes,
                        payment_status: newStatus,
                        installments_paid: totalPaidInstallments,
                        amount_paid: newAmountPaid,
                        next_due_date: nextDueDate
                    };

                    await orderService.update(order.id, updatedOrder);
                    await loadData();
                } catch (error) {
                    console.error('Error paying installment:', error);
                    showToast('Erro ao baixar parcela.', 'error');
                } finally {
                    setIsLoading(false);
                }
            }
        });
    };



    const handleStartEditing = () => {
        if (!order) return;
        setEditItems(order.items?.map(item => ({ product: item.product!, quantity: item.quantity })) || []);
        setEditPaymentMethod(order.payment_method);
        setEditPaymentStatus(order.payment_status);
        setEditInstallments(order.installments);
        setEditNotes(order.notes || '');
        setEditTab('products');
        setIsEditing(true);
    };

    const handleSort = (key: keyof Product) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const filteredProducts = useMemo(() => {
        const result = allProducts.filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                p.sku.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesBrand = selectedBrand === 'Todas' || p.brand === selectedBrand;
            return matchesSearch && matchesBrand;
        });

        if (sortConfig.key) {
            result.sort((a, b) => {
                const aValue = a[sortConfig.key as keyof Product];
                const bValue = b[sortConfig.key as keyof Product];
                if (aValue === undefined || bValue === undefined) return 0;
                if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
                if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
                return 0;
            });
        }
        return result;
    }, [allProducts, searchTerm, selectedBrand, sortConfig]);

    const toggleProduct = (product: Product) => {
        setEditItems(prev => {
            const existing = prev.find(item => item.product.id === product.id);
            if (existing) return prev.filter(item => item.product.id !== product.id);
            return [...prev, { product, quantity: 1 }];
        });
    };

    const updateEditQuantity = (productId: string, delta: number) => {
        setEditItems(prev => prev.map(item => {
            if (item.product.id === productId) {
                return { ...item, quantity: Math.max(1, item.quantity + delta) };
            }
            return item;
        }));
    };

    const editSubtotal = editItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);

    const handleSaveEdit = async () => {
        if (!order) return;
        try {
            setIsLoading(true);
            const updatedOrder: Partial<Order> = {
                payment_method: editPaymentMethod,
                payment_status: editPaymentStatus,
                installments: editInstallments,
                notes: editNotes,
                subtotal: editSubtotal,
                total: editSubtotal,
                items: editItems.map(item => ({
                    product_id: item.product.id,
                    quantity: item.quantity,
                    price: item.product.price
                }))
            };
            await orderService.update(order.id, updatedOrder);
            await loadData();
            setIsEditing(false);
        } catch (error) {
            console.error('Error saving order:', error);
            showToast('Erro ao salvar pedido.', 'error');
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

    if (!customer || !order) {
        return (
            <AppLayout>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
                    <p style={{ color: 'var(--text-muted)' }}>Pedido ou cliente não encontrado.</p>
                </div>
            </AppLayout>
        );
    }
    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Entregue': return 'var(--accent-green)';
            case 'Em Trânsito': return 'var(--accent-blue)';
            case 'Pendente': return '#f59e0b';
            case 'Cancelado': return '#ef4444';
            default: return 'var(--text-muted)';
        }
    };

    const getPaymentStatusColor = (status: string) => {
        switch (status) {
            case 'Pago': return 'var(--accent-green)';
            case 'Pendente': return '#f59e0b';
            case 'Atrasado': return '#ef4444';
            case 'Parcial': return 'var(--accent-blue)';
            default: return 'var(--text-muted)';
        }
    };

    const tabs = [
        { id: 'overview', label: 'Visão Geral', icon: <LayoutGrid size={16} /> },
        { id: 'payments', label: 'Pagamentos', icon: <CreditCard size={16} /> },
    ];

    return (
        <AppLayout>
            <div className="animate-fade-in">
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <button onClick={() => router.back()} className="btn-icon" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-primary)' }}>
                            <ChevronLeft size={20} />
                        </button>
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <h1 className="page-title-main">{isEditing ? `Editando Pedido #${orderNumber || order.id.slice(0, 8)}` : `Pedido #${orderNumber || order.id.slice(0, 8)}`}</h1>
                                {!isEditing && (
                                    <span style={{
                                        fontSize: '10px',
                                        fontWeight: 800,
                                        padding: '2px 10px',
                                        borderRadius: '6px',
                                        background: `${getStatusColor(order.status)}15`,
                                        color: getStatusColor(order.status),
                                        border: `1px solid ${getStatusColor(order.status)}30`,
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.05em'
                                    }}>
                                        {order.status}
                                    </span>
                                )}
                            </div>
                            <p className="page-subtitle">{isEditing ? `Alterando itens e condições para ${customer.name}` : `Venda física • ${order.date}`}</p>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                        {isEditing ? (
                            <>
                                <button onClick={() => setIsEditing(false)} className="btn-action-outline">Cancelar</button>
                                <button onClick={handleSaveEdit} className="btn-add-product" style={{ background: 'var(--accent-green)', color: 'white' }}>
                                    <Save size={16} /> Salvar Alterações
                                </button>
                            </>
                        ) : (
                            <>
                                <button onClick={handleDownloadCSV} className="btn-action-outline">
                                    <Download size={16} /> Exportar CSV
                                </button>
                                <button onClick={handleCopyNFeData} className="btn-action-outline">
                                    <Copy size={16} /> {copied ? 'Copiado!' : 'Copiar Dados NF-e'}
                                </button>
                                <button className="btn-action-outline"><Printer size={16} /> Imprimir Recibo</button>
                                <button onClick={handleStartEditing} className="btn-add-product">
                                    <Edit3 size={16} /> Editar Pedido
                                </button>
                            </>
                        )}
                    </div>
                </div>

                {/* Tabs Navigation */}
                <div style={{ display: 'flex', gap: '2rem', borderBottom: '1px solid var(--border)', marginBottom: '2rem' }}>
                    {isEditing ? (
                        [
                            { id: 'products', label: '1. Seleção de Produtos', icon: <Package size={18} /> },
                            { id: 'payment', label: '2. Pagamento e Status', icon: <CreditCard size={18} /> },
                            { id: 'review', label: '3. Revisão Final', icon: <FileText size={18} /> },
                        ].map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setEditTab(tab.id as SaleTab)}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    padding: '1rem 0',
                                    background: 'none',
                                    border: 'none',
                                    borderBottom: editTab === tab.id ? '2px solid var(--accent-blue)' : '2px solid transparent',
                                    color: editTab === tab.id ? 'var(--accent-blue)' : 'var(--text-muted)',
                                    fontWeight: 600,
                                    fontSize: '14px',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s ease'
                                }}
                            >
                                {tab.icon} {tab.label}
                            </button>
                        ))
                    ) : (
                        tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    padding: '1rem 0',
                                    background: 'none',
                                    border: 'none',
                                    borderBottom: activeTab === tab.id ? '2px solid white' : '2px solid transparent',
                                    color: activeTab === tab.id ? 'white' : 'var(--text-muted)',
                                    fontSize: '14px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    transition: 'all 0.2s ease'
                                }}
                            >
                                {tab.icon}
                                {tab.label}
                            </button>
                        ))
                    )}
                </div>

                {/* Tab Content */}
                <div style={{ minHeight: '400px' }}>
                    {isEditing ? (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                                {editTab === 'products' && (
                                    <div className="product-list-container" style={{ padding: 0, background: 'transparent' }}>
                                        <div className="filters-container" style={{ marginBottom: '1.5rem', background: 'var(--card-bg)', padding: '1.25rem', borderRadius: '16px', border: '1px solid var(--border)' }}>
                                            <div className="search-wrapper">
                                                <Search size={18} className="search-icon" />
                                                <input
                                                    type="text"
                                                    placeholder="Buscar produtos..."
                                                    className="search-input-field"
                                                    value={searchTerm}
                                                    onChange={(e) => setSearchTerm(e.target.value)}
                                                />
                                            </div>
                                            <div className="filter-divider" />
                                            <div className="filter-item" style={{ minWidth: '140px' }}>
                                                <CustomDropdown
                                                    label="Marca"
                                                    value={selectedBrand}
                                                    onChange={setSelectedBrand}
                                                    options={[{ label: 'Todas', value: 'Todas' }, { label: 'Lizze', value: 'Lizze' }, { label: 'Natylle', value: 'Natylle' }]}
                                                />
                                            </div>
                                        </div>

                                        <div className="table-wrapper">
                                            <table className="products-table">
                                                <thead>
                                                    <tr>
                                                        <th className="col-check"></th>
                                                        <th onClick={() => handleSort('name')}>PRODUTO</th>
                                                        <th>PREÇO</th>
                                                        <th>ESTOQUE</th>
                                                        <th className="text-right-header">AÇÃO</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {filteredProducts.map(product => {
                                                        const isSelected = editItems.some(item => item.product.id === product.id);
                                                        return (
                                                            <tr key={product.id} className={isSelected ? 'row-selected' : ''}>
                                                                <td>
                                                                    <label className="checkbox-container">
                                                                        <input type="checkbox" checked={isSelected} onChange={() => toggleProduct(product)} />
                                                                        <span className="checkmark"></span>
                                                                    </label>
                                                                </td>
                                                                <td>
                                                                    <div className="product-info-cell">
                                                                        {product.image ? (
                                                                            <div style={{ width: '40px', height: '40px', borderRadius: '6px', background: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', border: '1px solid var(--border)' }}>
                                                                                <img src={product.image} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '2px' }} />
                                                                            </div>
                                                                        ) : (
                                                                            <div className="product-img-placeholder" style={{ width: '40px', height: '40px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                                                <Package size={16} color="var(--text-muted)" />
                                                                            </div>
                                                                        )}
                                                                        <div className="product-details">
                                                                            <span className="product-name-text">{product.name}</span>
                                                                            <span className="product-sku-text">{product.brand} • {product.sku}</span>
                                                                        </div>
                                                                    </div>
                                                                </td>
                                                                <td>R$ {product.price.toLocaleString('pt-BR')}</td>
                                                                <td>{product.stock} un</td>
                                                                <td>
                                                                    <div className="actions-cell">
                                                                        {isSelected ? (
                                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.05)', padding: '6px 10px', borderRadius: '10px', border: '1px solid var(--border)' }}>
                                                                                <button onClick={() => updateEditQuantity(product.id, -1)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><Minus size={14} /></button>
                                                                                <span style={{ fontSize: '14px', fontWeight: 700 }}>{editItems.find(i => i.product.id === product.id)?.quantity}</span>
                                                                                <button onClick={() => updateEditQuantity(product.id, 1)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><Plus size={14} /></button>
                                                                            </div>
                                                                        ) : (
                                                                            <button onClick={() => toggleProduct(product)} className="btn-action-outline">Adicionar</button>
                                                                        )}
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}

                                {editTab === 'payment' && (
                                    <div className="card">
                                        <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '2rem' }}>Pagamento e Status</h3>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                                            <div>
                                                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '12px' }}>FORMA DE PAGAMENTO</label>
                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                                                    {['Crediário', 'Cartão', 'PIX', 'Dinheiro'].map(method => (
                                                        <button
                                                            key={method}
                                                            onClick={() => setEditPaymentMethod(method)}
                                                            style={{
                                                                padding: '0.875rem', borderRadius: '12px', border: '1px solid',
                                                                borderColor: editPaymentMethod === method ? 'var(--accent-blue)' : 'var(--border)',
                                                                background: editPaymentMethod === method ? 'rgba(59, 130, 246, 0.05)' : 'rgba(255,255,255,0.02)',
                                                                color: editPaymentMethod === method ? 'var(--accent-blue)' : 'var(--text-secondary)',
                                                                fontSize: '13px', fontWeight: 600, cursor: 'pointer'
                                                            }}
                                                        >
                                                            {method}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                            <div>
                                                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '12px' }}>STATUS DO PAGAMENTO</label>
                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                                                    {['Pendente', 'Pago', 'Parcial'].map(status => (
                                                        <button
                                                            key={status}
                                                            onClick={() => setEditPaymentStatus(status)}
                                                            style={{
                                                                padding: '0.875rem', borderRadius: '12px', border: '1px solid',
                                                                borderColor: editPaymentStatus === status ? 'var(--accent-blue)' : 'var(--border)',
                                                                background: editPaymentStatus === status ? 'rgba(59, 130, 246, 0.05)' : 'rgba(255,255,255,0.02)',
                                                                color: editPaymentStatus === status ? 'var(--accent-blue)' : 'var(--text-secondary)',
                                                                fontSize: '13px', fontWeight: 600, cursor: 'pointer'
                                                            }}
                                                        >
                                                            {status}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {editTab === 'review' && (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                                        <div className="card">
                                            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '1.5rem' }}>Resumo das Alterações</h3>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                                {editItems.map(item => (
                                                    <div key={item.product.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                            <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: 'transparent', overflow: 'hidden', border: '1px solid var(--border)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                                {item.product.image ? (
                                                                    <img src={item.product.image} alt={item.product.name} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '2px' }} />
                                                                ) : (
                                                                    <Package size={20} color="#888" />
                                                                )}
                                                            </div>
                                                            <div>
                                                                <p style={{ fontWeight: 700, fontSize: '14px' }}>{item.product.name}</p>
                                                                <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{item.quantity} un x R$ {item.product.price.toLocaleString('pt-BR')}</p>
                                                            </div>
                                                        </div>
                                                        <span style={{ fontWeight: 700 }}>R$ {(item.product.price * item.quantity).toLocaleString('pt-BR')}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="card">
                                            <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '1.25rem' }}>Observações do Pedido</h3>
                                            <textarea
                                                value={editNotes}
                                                onChange={(e) => setEditNotes(e.target.value)}
                                                style={{ width: '100%', minHeight: '100px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)', borderRadius: '8px', color: 'white', fontSize: '13px', padding: '12px', outline: 'none' }}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Sidebar Resumo (Edit Mode) */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                <div className="card" style={{ position: 'sticky', top: '2rem' }}>
                                    <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '1.5rem' }}>Resumo da Edição</h3>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <span style={{ color: 'var(--text-muted)' }}>Subtotal</span>
                                            <span>R$ {editSubtotal.toLocaleString('pt-BR')}</span>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
                                            <span style={{ fontWeight: 700 }}>Total</span>
                                            <span style={{ fontWeight: 800, color: 'var(--accent-blue)', fontSize: '20px' }}>R$ {editSubtotal.toLocaleString('pt-BR')}</span>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => {
                                            if (editTab === 'products') setEditTab('payment');
                                            else if (editTab === 'payment') setEditTab('review');
                                            else handleSaveEdit();
                                        }}
                                        className="btn-add-product"
                                        style={{ width: '100%', justifyContent: 'center' }}
                                    >
                                        {editTab === 'review' ? 'Salvar Alterações' : 'Próximo Passo'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <>
                            {activeTab === 'overview' && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                                    {/* Top Info Bar: Customer & Summary */}
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1.5rem' }}>
                                        <div className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ width: '40px', height: '40px', borderRadius: '10px', overflow: 'hidden', flexShrink: 0 }}>
                                                <img src={customer.avatar || `https://ui-avatars.com/api/?name=${customer.name}`} alt={customer.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            </div>
                                            <div style={{ overflow: 'hidden' }}>
                                                <p style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '2px' }}>Cliente</p>
                                                <p style={{ fontWeight: 700, fontSize: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{customer.name}</p>
                                            </div>
                                        </div>
                                        <div className="card" style={{ padding: '1.25rem' }}>
                                            <p style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>Total do Pedido</p>
                                            <p style={{ fontSize: '18px', fontWeight: 800, color: 'var(--accent-blue)' }}>R$ {order.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                        </div>
                                        <div className="card" style={{ padding: '1.25rem' }}>
                                            <p style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>Pagamento</p>
                                            <p style={{ fontSize: '15px', fontWeight: 700 }}>{order.payment_method} <span style={{ fontSize: '10px', color: getPaymentStatusColor(order.payment_status), marginLeft: '4px' }}>({order.payment_status})</span></p>
                                        </div>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                                            {/* Order Items Table */}
                                            <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
                                                <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <h3 style={{ fontSize: '15px', fontWeight: 700 }}>Itens do Pedido</h3>
                                                    <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>{order.items?.length || 0} itens</span>
                                                </div>
                                                <div style={{ width: '100%', overflowX: 'auto' }}>
                                                    <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                                                        <thead>
                                                            <tr style={{ background: 'rgba(255,255,255,0.02)' }}>
                                                                <th style={{ textAlign: 'left', padding: '1rem 1.5rem', fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', width: 'auto' }}>Produto</th>
                                                                <th style={{ textAlign: 'right', padding: '1rem 1.5rem', fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', width: '180px' }}>Total</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {order.items?.map((item, index) => (
                                                                <tr key={index} style={{ borderBottom: '1px solid var(--border)' }}>
                                                                    <td style={{ padding: '1rem 1.5rem' }}>
                                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                                            <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: 'transparent', overflow: 'hidden', border: '1px solid var(--border)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                                                {item.product?.image ? (
                                                                                    <img src={item.product.image} alt={item.product.name} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '2px' }} />
                                                                                ) : (
                                                                                    <Package size={20} color="#888" />
                                                                                )}
                                                                            </div>
                                                                            <div style={{ overflow: 'hidden' }}>
                                                                                <p style={{ fontWeight: 700, fontSize: '13px', color: 'white', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.product?.name}</p>
                                                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '2px' }}>
                                                                                    <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>SKU: {item.product?.sku}</p>
                                                                                    <span style={{ color: 'var(--border)' }}>•</span>
                                                                                    <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                                                                                        {item.quantity}x R$ {item.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                                                                    </p>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </td>
                                                                    <td style={{ textAlign: 'right', padding: '1rem 1.5rem', fontWeight: 700, fontSize: '14px', color: 'white' }}>
                                                                        R$ {(item.quantity * item.price).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                                                    </td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                                <div style={{ padding: '1.5rem', display: 'flex', justifyContent: 'flex-end', background: 'rgba(255,255,255,0.01)', borderTop: '1px solid var(--border)' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                                                        <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Total do Pedido</span>
                                                        <span style={{ fontSize: '24px', fontWeight: 800, color: 'var(--accent-blue)' }}>R$ {order.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                                            {/* Address & Notes */}
                                            <div className="card">
                                                <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <MapPin size={16} color="var(--accent-blue)" /> Endereço de Entrega
                                                </h3>
                                                <div style={{ fontSize: '13px', lineHeight: '1.6', color: 'var(--text-secondary)' }}>
                                                    <p style={{ fontWeight: 600, color: 'white' }}>{customer.name}</p>
                                                    <p>{customer.address.street}, {customer.address.number}</p>
                                                    <p>{customer.address.city} - {customer.address.state}</p>
                                                </div>
                                            </div>

                                            <div className="card">
                                                <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <FileText size={16} color="var(--accent-purple)" /> Observações
                                                </h3>
                                                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                                                    {order.notes || 'Nenhuma observação cadastrada.'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'payments' && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                                    <div className="card">
                                        <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '1.5rem' }}>Cronograma de Pagamento ({order.payment_method})</h3>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
                                            {/* Mocking schedule for now as it's not in the DB schema yet */}
                                            {[...Array(order.installments)].map((_, index) => {
                                                const amount = order.total / order.installments;
                                                const date = new Date(order.date);
                                                date.setMonth(date.getMonth() + index);

                                                const paidInstallments = getPaidInstallments(order.notes);
                                                const isPaid = paidInstallments.includes(index) || order.payment_status === 'Pago';
                                                const status = isPaid ? 'Pago' : 'Pendente';

                                                return (
                                                    <div key={index} style={{ padding: '1.25rem', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                        <div>
                                                            <p style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{index + 1}ª Parcela</p>
                                                            <p style={{
                                                                fontSize: '14px',
                                                                fontWeight: 600,
                                                                marginTop: '4px',
                                                                color: status === 'Pendente' && date < new Date() ? '#ef4444' : 'inherit'
                                                            }}>
                                                                {date.toLocaleDateString('pt-BR')}
                                                            </p>
                                                            <span style={{
                                                                fontSize: '10px',
                                                                fontWeight: 800,
                                                                color: getPaymentStatusColor(status),
                                                                background: `${getPaymentStatusColor(status)}15`,
                                                                padding: '2px 8px',
                                                                borderRadius: '4px',
                                                                marginTop: '8px',
                                                                display: 'inline-block'
                                                            }}>
                                                                {status.toUpperCase()}
                                                            </span>
                                                        </div>
                                                        <div style={{ textAlign: 'right' }}>
                                                            <p style={{ fontSize: '16px', fontWeight: 800, color: 'var(--accent-blue)' }}>R$ {amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                                            {status === 'Pendente' && (
                                                                <button
                                                                    onClick={() => handlePayInstallment(index)}
                                                                    style={{ background: 'none', border: 'none', color: 'var(--accent-green)', fontSize: '11px', fontWeight: 700, cursor: 'pointer', marginTop: '8px', padding: '4px 0' }}
                                                                >
                                                                    BAIXAR PARCELA
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>

                <ConfirmModal
                    isOpen={confirmState.isOpen}
                    onClose={() => setConfirmState(prev => ({ ...prev, isOpen: false }))}
                    onConfirm={confirmState.onConfirm}
                    title={confirmState.title}
                    message={confirmState.message}
                    confirmText="Confirmar"
                    type="info"
                />

                <ToastContainer toasts={toasts} onClose={id => setToasts(prev => prev.filter(t => t.id !== id))} />
            </div>
        </AppLayout>
    );
}
