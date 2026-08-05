"use client";

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useRouter, useParams } from 'next/navigation';
import {
    ChevronLeft,
    Search,
    Plus,
    Minus,
    Trash2,
    ShoppingCart,
    CreditCard,
    DollarSign,
    Package,
    CheckCircle2,
    AlertCircle,
    ArrowRight,
    LayoutGrid,
    FileText,
    Settings,
    Box,
    ArrowUpDown,
    ArrowUp,
    ArrowDown,
    Calendar,
    User,
    ArrowLeft,
    Zap,
    Banknote,
    ChevronRight,
    Check,
    SlidersHorizontal
} from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ToastContainer, ToastMessage } from '@/components/ui/Toast';
import { AppLayout } from '@/components/layout/AppLayout';
import { initialProducts } from '@/lib/data';
import { Product, Customer, Brand } from '@/lib/types';
import { CustomDropdown } from '@/components/ui/CustomDropdown';
import { LoadingBar } from '@/components/ui/LoadingBar';
import { customerService } from '@/lib/services/customerService';
import { productService } from '@/lib/services/productService';
import { brandService } from '@/lib/services/brandService';
import { orderService } from '@/lib/services/orderService';

type SaleTab = 'products' | 'payment' | 'review';

type SortConfig = {
    key: string;
    direction: 'asc' | 'desc';
};

export default function NewCustomerOrderClientPage() {
    const router = useRouter();
    const params = useParams();
    const customerId = params.id as string;

    const [customer, setCustomer] = useState<Customer | null>(null);
    const [products, setProducts] = useState<Product[]>([]);
    const [brands, setBrands] = useState<Brand[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const [mounted, setMounted] = useState(false);

    // Tab refs for animated orange indicator
    const productsTabRef = useRef<HTMLButtonElement>(null);
    const paymentTabRef = useRef<HTMLButtonElement>(null);
    const reviewTabRef = useRef<HTMLButtonElement>(null);
    const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });

    useEffect(() => {
        setMounted(true);
        async function loadData() {
            try {
                const [customerData, productsData, brandsData] = await Promise.all([
                    customerService.getById(customerId),
                    productService.getAll(),
                    brandService.getAll()
                ]);
                setCustomer(customerData);
                setProducts(productsData);
                setBrands(brandsData);

                if (customerData) {
                    window.dispatchEvent(new CustomEvent('set-header-title', {
                        detail: {
                            title: `Nova Venda - ${customerData.name}`,
                            logo: customerData.avatar || undefined
                        }
                    }));
                }
            } catch (error) {
                console.error('Error loading data:', error);
            } finally {
                setIsLoading(false);
            }
        }
        loadData();
    }, [customerId]);

    const [activeTab, setActiveTab] = useState<SaleTab>('products');
    const [summaryTab, setSummaryTab] = useState<'summary' | 'payment'>('summary');
    const [isPaymentPopoverOpen, setIsPaymentPopoverOpen] = useState(false);
    const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
    const paymentPopoverRef = useRef<HTMLDivElement>(null);
    const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (paymentPopoverRef.current && !paymentPopoverRef.current.contains(event.target as Node)) {
                setIsPaymentPopoverOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const getPaymentMethodIcon = (method: string) => {
        switch (method) {
            case 'Cartão de Crédito':
            case 'Cartão de Débito':
                return <CreditCard size={18} />;
            case 'Pix':
                return <Zap size={18} />;
            case 'Boleto Bancário':
                return <FileText size={18} />;
            case 'Dinheiro':
                return <Banknote size={18} />;
            case 'Crediário':
                return <Calendar size={18} />;
            default:
                return <DollarSign size={18} />;
        }
    };

    useEffect(() => {
        let targetBtn = productsTabRef.current;
        if (activeTab === 'review') targetBtn = reviewTabRef.current;

        if (targetBtn) {
            setIndicatorStyle({
                left: targetBtn.offsetLeft,
                width: targetBtn.offsetWidth
            });
        }
    }, [activeTab]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedItems, setSelectedItems] = useState<{ product: Product, quantity: number }[]>([]);
    const [paymentMethod, setPaymentMethod] = useState('Cartão de Crédito');
    const [paymentStatus, setPaymentStatus] = useState('Pendente');
    const [channel, setChannel] = useState<'Física' | 'E-commerce'>('Física');
    const [dueDate, setDueDate] = useState(new Date().toISOString().split('T')[0]);
    const [installments, setInstallments] = useState(1);
    const [sortConfig, setSortConfig] = useState<SortConfig>({ key: '', direction: 'asc' });
    const [isSaving, setIsSaving] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [toasts, setToasts] = useState<ToastMessage[]>([]);
    const showToast = (message: string, type: ToastMessage['type'] = 'success') => {
        setToasts(prev => [...prev, { id: Date.now().toString(), message, type }]);
    };

    // Interest configuration
    const [interestThreshold, setInterestThreshold] = useState<number | string>(1); // Interest starts after this many installments
    const [interestRate, setInterestRate] = useState<number | string>(0); // Percentage per installment or total? Usually it's total or monthly. I'll assume total for simplicity or monthly. Let's do total for now.
    const [saveInterestSettings, setSaveInterestSettings] = useState(false);
    const [installmentInterval, setInstallmentInterval] = useState(30); // Days between installments

    // Load settings from localStorage
    React.useEffect(() => {
        const savedThreshold = localStorage.getItem('interestThreshold');
        const savedRate = localStorage.getItem('interestRate');
        const savedInterval = localStorage.getItem('installmentInterval');
        if (savedThreshold) setInterestThreshold(parseInt(savedThreshold));
        if (savedRate) setInterestRate(parseFloat(savedRate));
        if (savedInterval) setInstallmentInterval(parseInt(savedInterval));
    }, []);

    const handleSaveSettings = () => {
        localStorage.setItem('interestThreshold', interestThreshold.toString());
        localStorage.setItem('interestRate', interestRate.toString());
        localStorage.setItem('installmentInterval', installmentInterval.toString());
        setSaveInterestSettings(true);
        setTimeout(() => setSaveInterestSettings(false), 2000);
    };

    // Filters
    const [selectedBrand, setSelectedBrand] = useState('Todas');
    const [selectedCategory, setSelectedCategory] = useState('Todas');
    const [selectedSubcategory, setSelectedSubcategory] = useState('Todas');
    const [selectedStatus, setSelectedStatus] = useState('Todas');

    const handleSort = (key: keyof Product) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const filteredProducts = useMemo(() => {
        let result = products.filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                p.sku.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesBrand = selectedBrand === 'Todas' || p.brand === selectedBrand;
            const matchesCategory = selectedCategory === 'Todas' || p.category === selectedCategory;
            const matchesSubcategory = selectedSubcategory === 'Todas' || p.subcategory === selectedSubcategory;
            const matchesStatus = selectedStatus === 'Todas' || p.status === selectedStatus;
            return matchesSearch && matchesBrand && matchesCategory && matchesSubcategory && matchesStatus;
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
    }, [products, searchTerm, selectedBrand, selectedCategory, selectedSubcategory, selectedStatus, sortConfig]);

    const toggleProduct = (product: Product) => {
        setSelectedItems(prev => {
            const existing = prev.find(item => item.product.id === product.id);
            if (existing) {
                return prev.filter(item => item.product.id !== product.id);
            }
            return [...prev, { product, quantity: 1 }];
        });
    };

    const updateQuantity = (productId: string, delta: number) => {
        setSelectedItems(prev => prev.map(item => {
            if (item.product.id === productId) {
                const newQty = item.quantity + delta;
                if (newQty < 1) return item;
                if (newQty > item.product.stock) {
                    showToast(`Quantidade máxima disponível em estoque: ${item.product.stock}`, 'error');
                    return item;
                }
                return { ...item, quantity: newQty };
            }
            return item;
        }));
    };

    const subtotal = selectedItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);

    const interestAmount = installments > (Number(interestThreshold) || 0) ? subtotal * ((Number(interestRate) || 0) / 100) : 0;
    const total = subtotal + interestAmount;

    // Helper to get next business day (skipping weekends)
    const getNextBusinessDay = (date: Date): Date => {
        const day = date.getDay();
        const newDate = new Date(date);
        if (day === 0) { // Sunday
            newDate.setDate(newDate.getDate() + 1);
        } else if (day === 6) { // Saturday
            newDate.setDate(newDate.getDate() + 2);
        }
        return newDate;
    };

    // Calculate installment dates
    const [installmentDates, setInstallmentDates] = useState<string[]>([]);

    useEffect(() => {
        const dates: string[] = [];
        if (!dueDate) return;

        let currentDate = new Date(dueDate + 'T12:00:00'); // Use noon to avoid timezone shifts

        for (let i = 0; i < installments; i++) {
            const businessDay = getNextBusinessDay(currentDate);
            dates.push(businessDay.toISOString().split('T')[0]);

            // For next installment, add interval
            currentDate = new Date(businessDay);
            currentDate.setDate(currentDate.getDate() + installmentInterval);
        }
        setInstallmentDates(dates);
    }, [dueDate, installments, installmentInterval]);

    const updateInstallmentDate = (index: number, newDate: string) => {
        setInstallmentDates(prev => {
            const next = [...prev];
            next[index] = newDate;
            return next;
        });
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

    const tabs = [
        { id: 'products', label: '1. Seleção de Produtos', icon: <Package size={18} /> },
        { id: 'payment', label: '2. Pagamento e Status', icon: <CreditCard size={18} /> },
        { id: 'review', label: '3. Revisão Final', icon: <FileText size={18} /> },
    ];

    const renderSortIcon = (key: keyof Product) => {
        if (sortConfig.key !== key) return <ArrowUpDown size={12} />;
        return sortConfig.direction === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />;
    };



    const handleFinishSale = async () => {
        console.log('handleFinishSale called');
        if (!customer) {
            console.error('No customer found in handleFinishSale');
            return;
        }

        if (selectedItems.length === 0) {
            showToast('Selecione pelo menos um produto.', 'error');
            return;
        }

        if (!dueDate) {
            showToast('Selecione uma data de vencimento.', 'error');
            return;
        }

        console.log('Starting save process...');
        setIsSaving(true);
        setErrorMsg(null);
        try {
            const orderData = {
                customer_id: customer.id,
                date: new Date().toISOString(),
                status: 'Entregue', // Default to 'Entregue' for physical sales
                payment_method: paymentMethod,
                payment_status: paymentStatus,
                channel: channel,
                subtotal: subtotal,
                total: total,
                installments: installments,
                amount_paid: paymentStatus === 'Pago' ? total : 0,
                installments_paid: paymentStatus === 'Pago' ? installments : 0,
                next_due_date: paymentStatus === 'Pago' ? null : new Date(dueDate).toISOString(),
                notes: `Venda criada via web. Vencimento: ${dueDate}`
            };

            const orderItems = selectedItems.map(item => ({
                product_id: item.product.id,
                quantity: item.quantity,
                price: item.product.price
            }));

            console.log('Calling orderService.create with:', orderData, orderItems);
            await orderService.create(orderData, orderItems);

            console.log('Order created successfully');
            showToast('Venda registrada com sucesso!', 'success');
            router.push(`/customers/${customerId}`);
        } catch (error: any) {
            console.error('Error creating order:', error);
            setErrorMsg(`Erro ao registrar venda: ${error.message || 'Erro desconhecido'}`);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <AppLayout>
            <ToastContainer toasts={toasts} onClose={id => setToasts(prev => prev.filter(t => t.id !== id))} />
            <div className="product-details-page" style={{ padding: '1.25rem 1.75rem' }}>
                {errorMsg && (
                    <div style={{ padding: '0.85rem 1.25rem', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', borderRadius: '10px', color: '#ef4444', marginBottom: '1.25rem', fontSize: '13px' }}>
                        {errorMsg}
                    </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem' }}>
                    {/* Main Content Area */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                        <div className="product-list-container" style={{ padding: 0, background: 'transparent' }}>
                                {/* Filters Section - Search + Filtrar Button */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem', width: '100%' }}>
                                    <div className="search-wrapper" style={{ flex: 1, margin: 0 }}>
                                        <Search className="search-icon" size={18} />
                                        <input
                                            type="text"
                                            placeholder="Buscar produtos por nome ou SKU..."
                                            className="search-input-field"
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                        />
                                    </div>

                                    <button
                                        type="button"
                                        className="btn-action-outline"
                                        onClick={() => setIsFilterModalOpen(true)}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            height: '42px',
                                            padding: '0 1.1rem',
                                            fontSize: '13.5px',
                                            borderRadius: '10px',
                                            flexShrink: 0
                                        }}
                                    >
                                        <SlidersHorizontal size={16} color="#f97316" />
                                        <span>Filtrar</span>
                                        {((selectedBrand !== 'Todas' ? 1 : 0) + (selectedCategory !== 'Todas' ? 1 : 0) + (selectedStatus !== 'Todas' ? 1 : 0)) > 0 && (
                                            <span style={{
                                                backgroundColor: '#f97316',
                                                color: '#ffffff',
                                                fontSize: '11px',
                                                fontWeight: 700,
                                                borderRadius: '10px',
                                                padding: '2px 7px',
                                                marginLeft: '2px'
                                            }}>
                                                {(selectedBrand !== 'Todas' ? 1 : 0) + (selectedCategory !== 'Todas' ? 1 : 0) + (selectedStatus !== 'Todas' ? 1 : 0)}
                                            </span>
                                        )}
                                    </button>
                                </div>

                                {/* Table Section - Matching ProductList.tsx */}
                                <div className="table-wrapper">
                                    <table className="products-table">
                                        <thead>
                                            <tr>
                                                <th className="col-check">
                                                    {/* No select all for now to keep it simple, or can implement if needed */}
                                                </th>
                                                <th onClick={() => handleSort('name')}><div className="sortable-header">PRODUTO {renderSortIcon('name')}</div></th>
                                                <th onClick={() => handleSort('category')}><div className="sortable-header">CATEGORIA {renderSortIcon('category')}</div></th>
                                                <th onClick={() => handleSort('price')}><div className="sortable-header">PREÇO {renderSortIcon('price')}</div></th>
                                                <th onClick={() => handleSort('stock')}><div className="sortable-header">ESTOQUE {renderSortIcon('stock')}</div></th>
                                                <th onClick={() => handleSort('status')}><div className="sortable-header">STATUS {renderSortIcon('status')}</div></th>
                                                <th className="text-right-header">AÇÃO</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredProducts.map(product => {
                                                const isSelected = selectedItems.some(item => item.product.id === product.id);
                                                const isOutOfStock = product.status === 'Esgotado' || product.stock <= 0;

                                                return (
                                                    <tr key={product.id} className={isSelected ? 'row-selected' : ''} style={{ opacity: isOutOfStock ? 0.6 : 1 }}>
                                                        <td>
                                                            <label className="checkbox-container" style={{ cursor: isOutOfStock ? 'not-allowed' : 'pointer' }}>
                                                                <input
                                                                    type="checkbox"
                                                                    checked={isSelected}
                                                                    onChange={() => !isOutOfStock && toggleProduct(product)}
                                                                    disabled={isOutOfStock}
                                                                />
                                                                <span className="checkmark" style={{ opacity: isOutOfStock ? 0.5 : 1 }}></span>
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
                                                                    <span className="product-name-text">{product.name}</span>
                                                                    <span className="product-sku-text">{product.brand} • {product.sku}</span>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <div className="category-cell">
                                                                <span className="cat-main">{product.category}</span>
                                                                <span className="cat-sub">{product.subcategory}</span>
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <div className="price-cell-table">
                                                                <span className="price-now-white">R$ {product.price.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <div className="stock-cell">
                                                                <span className="stock-count" style={{ color: product.stock < product.minStock ? '#ef4444' : 'inherit', fontWeight: product.stock < product.minStock ? 700 : 400 }}>
                                                                    {product.stock} un
                                                                </span>
                                                            </div>
                                                        </td>
                                                        <td>
                                                            {isOutOfStock ? (
                                                                <span className="status-pill status-out">
                                                                    Esgotado
                                                                </span>
                                                            ) : product.stock < product.minStock && product.status === 'Disponível' ? (
                                                                <span className="status-pill status-low">
                                                                    Estoque Crítico
                                                                </span>
                                                            ) : (
                                                                <span className={`status-pill ${product.status === 'Disponível' ? 'status-active' :
                                                                    product.status === 'Baixo estoque' ? 'status-low' :
                                                                        'status-draft'
                                                                    }`}>
                                                                    {product.status}
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td>
                                                            <div className="actions-cell">
                                                                {isSelected ? (
                                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.05)', padding: '6px 10px', borderRadius: '10px', border: '1px solid var(--border)' }}>
                                                                        <button
                                                                            onClick={() => {
                                                                                const item = selectedItems.find(i => i.product.id === product.id);
                                                                                if (item?.quantity === 1) {
                                                                                    toggleProduct(product);
                                                                                } else {
                                                                                    updateQuantity(product.id, -1);
                                                                                }
                                                                            }}
                                                                            style={{ background: 'none', border: 'none', color: selectedItems.find(i => i.product.id === product.id)?.quantity === 1 ? 'var(--accent-red)' : 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                                                                        >
                                                                            {selectedItems.find(i => i.product.id === product.id)?.quantity === 1 ? <Trash2 size={14} /> : <Minus size={14} />}
                                                                        </button>
                                                                        <span style={{ fontSize: '14px', fontWeight: 700, minWidth: '20px', textAlign: 'center' }}>
                                                                            {selectedItems.find(i => i.product.id === product.id)?.quantity}
                                                                        </span>
                                                                        <button onClick={() => updateQuantity(product.id, 1)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}><Plus size={14} /></button>
                                                                    </div>
                                                                ) : (
                                                                    <button
                                                                        onClick={() => !isOutOfStock && toggleProduct(product)}
                                                                        className="btn-action-outline"
                                                                        disabled={isOutOfStock}
                                                                        style={{
                                                                            padding: '6px 16px',
                                                                            fontSize: '12px',
                                                                            opacity: isOutOfStock ? 0.5 : 1,
                                                                            cursor: isOutOfStock ? 'not-allowed' : 'pointer'
                                                                        }}
                                                                    >
                                                                        {isOutOfStock ? 'Indisponível' : 'Adicionar'}
                                                                    </button>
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
                        </div>

                    {/* Right Sidebar: Summary & Payment Options */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div style={{
                            position: 'sticky',
                            top: '1.5rem',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '1.25rem',
                            borderLeft: '1px solid rgba(255, 255, 255, 0.08)',
                            paddingLeft: '1.5rem',
                            minHeight: '440px'
                        }}>
                            {/* Internal Card Tabs: Resumo | Pagamento */}
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: '1fr 1fr',
                                gap: '4px',
                                padding: '4px',
                                background: 'rgba(255, 255, 255, 0.03)',
                                borderRadius: '10px',
                                border: '1px solid rgba(255, 255, 255, 0.06)'
                            }}>
                                <button
                                    type="button"
                                    onClick={() => setSummaryTab('summary')}
                                    style={{
                                        padding: '8px',
                                        borderRadius: '8px',
                                        border: 'none',
                                        background: summaryTab === 'summary' ? 'rgba(249, 115, 22, 0.15)' : 'transparent',
                                        color: summaryTab === 'summary' ? '#f97316' : 'var(--text-muted)',
                                        fontSize: '12.5px',
                                        fontWeight: summaryTab === 'summary' ? 700 : 500,
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '6px',
                                        transition: 'all 0.2s ease'
                                    }}
                                >
                                    <ShoppingCart size={15} /> Resumo
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setSummaryTab('payment')}
                                    style={{
                                        padding: '8px',
                                        borderRadius: '8px',
                                        border: 'none',
                                        background: summaryTab === 'payment' ? 'rgba(249, 115, 22, 0.15)' : 'transparent',
                                        color: summaryTab === 'payment' ? '#f97316' : 'var(--text-muted)',
                                        fontSize: '12.5px',
                                        fontWeight: summaryTab === 'payment' ? 700 : 500,
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '6px',
                                        transition: 'all 0.2s ease'
                                    }}
                                >
                                    <CreditCard size={15} /> Pagamento
                                </button>
                            </div>

                            {summaryTab === 'summary' ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                    {/* Totals */}
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px', color: 'var(--text-secondary)' }}>
                                            <span>Subtotal</span>
                                            <span>R$ {subtotal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                        </div>
                                        {interestAmount > 0 && (
                                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px', color: '#f59e0b' }}>
                                                <span>Juros ({interestRate}%)</span>
                                                <span>R$ {interestAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                            </div>
                                        )}
                                        <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', margin: '0.2rem 0' }} />
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                                            <span style={{ fontSize: '15px', fontWeight: 700 }}>Total</span>
                                            <span style={{ fontSize: '22px', fontWeight: 800, color: '#f97316' }}>R$ {total.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                        </div>
                                    </div>

                                    {/* Selected Items Counter */}
                                    <div style={{ padding: '0.75rem 0.85rem', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Itens Selecionados</span>
                                            <span style={{ fontSize: '12px', fontWeight: 700 }}>{selectedItems.length}</span>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Qtd. Total</span>
                                            <span style={{ fontSize: '12px', fontWeight: 700 }}>{selectedItems.reduce((acc, i) => acc + i.quantity, 0)}</span>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                /* Payment Options Tab Content */
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
                                    {/* Forma de Pagamento */}
                                    <div ref={paymentPopoverRef} style={{ position: 'relative' }}>
                                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                            Forma de Pagamento
                                        </label>
                                        <div
                                            onClick={() => setIsPaymentPopoverOpen(!isPaymentPopoverOpen)}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'space-between',
                                                padding: '0.65rem 0.85rem',
                                                borderRadius: '10px',
                                                border: '1px solid',
                                                borderColor: isPaymentPopoverOpen ? '#f97316' : 'rgba(255, 255, 255, 0.1)',
                                                background: 'rgba(255, 255, 255, 0.03)',
                                                cursor: 'pointer',
                                                transition: 'all 0.2s ease'
                                            }}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                                                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(249, 115, 22, 0.1)', color: '#f97316', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    {getPaymentMethodIcon(paymentMethod)}
                                                </div>
                                                <div>
                                                    <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>{paymentMethod}</p>
                                                    <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>Clique para alterar</p>
                                                </div>
                                            </div>
                                            <ChevronRight size={16} color="var(--text-muted)" style={{ transform: isPaymentPopoverOpen ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease' }} />
                                        </div>

                                        {/* Popover Options Menu */}
                                        {isPaymentPopoverOpen && (
                                            <div
                                                className="animate-fade-in"
                                                style={{
                                                    position: 'absolute',
                                                    top: 'calc(100% + 6px)',
                                                    left: 0,
                                                    width: '100%',
                                                    backgroundColor: '#18181b',
                                                    border: '1px solid rgba(255, 255, 255, 0.12)',
                                                    borderRadius: '12px',
                                                    padding: '4px',
                                                    boxShadow: '0 20px 40px -10px rgba(0,0,0,0.6)',
                                                    zIndex: 50,
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    gap: '2px'
                                                }}
                                            >
                                                {[
                                                    { label: 'Cartão de Crédito', value: 'Cartão de Crédito', icon: <CreditCard size={16} /> },
                                                    { label: 'Cartão de Débito', value: 'Cartão de Débito', icon: <CreditCard size={16} /> },
                                                    { label: 'Pix', value: 'Pix', icon: <Zap size={16} /> },
                                                    { label: 'Boleto Bancário', value: 'Boleto Bancário', icon: <FileText size={16} /> },
                                                    { label: 'Dinheiro', value: 'Dinheiro', icon: <Banknote size={16} /> },
                                                    { label: 'Crediário', value: 'Crediário', icon: <Calendar size={16} /> },
                                                ].map(option => {
                                                    const isSelected = paymentMethod === option.value;
                                                    return (
                                                        <div
                                                            key={option.value}
                                                            onClick={() => {
                                                                setPaymentMethod(option.value);
                                                                if (['Pix', 'Dinheiro', 'Cartão de Débito'].includes(option.value)) {
                                                                    setInstallments(1);
                                                                }
                                                                setIsPaymentPopoverOpen(false);
                                                            }}
                                                            style={{
                                                                padding: '8px 10px',
                                                                borderRadius: '8px',
                                                                background: isSelected ? 'rgba(249, 115, 22, 0.1)' : 'transparent',
                                                                cursor: 'pointer',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'space-between',
                                                                transition: 'all 0.15s ease'
                                                            }}
                                                        >
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                                <div style={{
                                                                    width: '28px',
                                                                    height: '28px',
                                                                    borderRadius: '6px',
                                                                    background: isSelected ? 'rgba(249, 115, 22, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                                                                    color: isSelected ? '#f97316' : 'var(--text-secondary)',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'center'
                                                                }}>
                                                                    {option.icon}
                                                                </div>
                                                                <span style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-primary)' }}>{option.label}</span>
                                                            </div>

                                                            {isSelected && (
                                                                <Check size={14} color="#f97316" />
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>

                                    {/* Status Inicial */}
                                    <div>
                                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Status Inicial</label>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                                            {['Pendente', 'Pago'].map(status => (
                                                <button
                                                    key={status}
                                                    type="button"
                                                    onClick={() => setPaymentStatus(status)}
                                                    style={{
                                                        padding: '0.6rem 0.75rem',
                                                        borderRadius: '8px',
                                                        border: '1px solid',
                                                        borderColor: paymentStatus === status ? (status === 'Pago' ? 'var(--accent-green)' : '#f59e0b') : 'rgba(255,255,255,0.08)',
                                                        background: paymentStatus === status ? (status === 'Pago' ? 'rgba(16, 185, 129, 0.08)' : 'rgba(245, 158, 11, 0.08)') : 'rgba(255,255,255,0.02)',
                                                        color: paymentStatus === status ? (status === 'Pago' ? 'var(--accent-green)' : '#f59e0b') : 'var(--text-secondary)',
                                                        fontSize: '12px',
                                                        fontWeight: 600,
                                                        cursor: 'pointer',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '6px',
                                                        transition: 'all 0.2s ease'
                                                    }}
                                                >
                                                    <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: paymentStatus === status ? (status === 'Pago' ? 'var(--accent-green)' : '#f59e0b') : 'var(--border)' }} />
                                                    {status}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Data da 1ª Parcela / Vencimento */}
                                    <div>
                                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Data da 1ª Parcela / Vencimento</label>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                            <div style={{ position: 'relative', width: '100%', height: '38px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.02)', display: 'flex', alignItems: 'center', padding: '0 10px', cursor: 'pointer', overflow: 'hidden' }}>
                                                <span style={{ color: 'white', fontSize: '13px' }}>{dueDate ? new Date(dueDate + 'T12:00:00').toLocaleDateString('pt-BR') : 'Selecionar data'}</span>
                                                <input
                                                    type="date"
                                                    value={dueDate}
                                                    onChange={(e) => setDueDate(e.target.value)}
                                                    style={{
                                                        position: 'absolute',
                                                        top: 0,
                                                        left: 0,
                                                        width: '100%',
                                                        height: '100%',
                                                        opacity: 0,
                                                        cursor: 'pointer',
                                                        zIndex: 2
                                                    }}
                                                />
                                            </div>
                                            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                                                {[
                                                    { label: 'Hoje', days: 0 },
                                                    { label: 'Amanhã', days: 1 },
                                                    { label: '7 Dias', days: 7 },
                                                    { label: '15 Dias', days: 15 },
                                                    { label: '30 Dias', days: 30 },
                                                ].map(preset => (
                                                    <button
                                                        key={preset.label}
                                                        type="button"
                                                        onClick={() => {
                                                            const d = new Date();
                                                            d.setDate(d.getDate() + preset.days);
                                                            setDueDate(d.toISOString().split('T')[0]);
                                                        }}
                                                        style={{
                                                            flex: 1,
                                                            padding: '4px 6px',
                                                            borderRadius: '6px',
                                                            border: '1px solid rgba(255,255,255,0.08)',
                                                            background: 'rgba(255,255,255,0.04)',
                                                            color: 'var(--text-secondary)',
                                                            fontSize: '10.5px',
                                                            fontWeight: 600,
                                                            cursor: 'pointer',
                                                            textAlign: 'center'
                                                        }}
                                                    >
                                                        {preset.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Parcelamento se aplicável */}
                                    {['Cartão de Crédito', 'Boleto Bancário', 'Crediário'].includes(paymentMethod) && (
                                        <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>Parcelamento e Juros</label>
                                                <button
                                                    type="button"
                                                    onClick={handleSaveSettings}
                                                    style={{
                                                        fontSize: '10px',
                                                        background: 'none',
                                                        border: 'none',
                                                        color: saveInterestSettings ? 'var(--accent-green)' : '#f97316',
                                                        cursor: 'pointer',
                                                        fontWeight: 600,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '3px'
                                                    }}
                                                >
                                                    {saveInterestSettings ? <CheckCircle2 size={11} /> : <Settings size={11} />}
                                                    {saveInterestSettings ? 'Salvo!' : 'Salvar Padrão'}
                                                </button>
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.05)', padding: '6px 10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)' }}>
                                                    <button type="button" onClick={() => setInstallments(Math.max(1, installments - 1))} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex' }}><Minus size={14} /></button>
                                                    <span style={{ fontSize: '13.5px', fontWeight: 700, minWidth: '24px', textAlign: 'center' }}>{installments}x</span>
                                                    <button type="button" onClick={() => setInstallments(installments + 1)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex' }}><Plus size={14} /></button>
                                                </div>
                                                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                                                    {installments}x de <strong style={{ color: 'white' }}>R$ {(total / installments).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
                                                </span>
                                            </div>

                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', padding: '0.65rem', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.06)' }}>
                                                <div>
                                                    <label style={{ display: 'block', fontSize: '9.5px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'uppercase' }}>Juros a partir de</label>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                                        <input
                                                            type="number"
                                                            value={interestThreshold}
                                                            onChange={(e) => {
                                                                const val = e.target.value;
                                                                setInterestThreshold(val === '' ? '' : Math.max(1, parseInt(val) || 1));
                                                            }}
                                                            style={{ width: '45px', padding: '4px 6px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: 'white', textAlign: 'center', fontSize: '12px' }}
                                                        />
                                                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>parcelas</span>
                                                    </div>
                                                </div>
                                                <div>
                                                    <label style={{ display: 'block', fontSize: '9.5px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'uppercase' }}>Taxa de Juros (%)</label>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                                        <input
                                                            type="number"
                                                            step="0.1"
                                                            value={interestRate}
                                                            onChange={(e) => {
                                                                const val = e.target.value;
                                                                setInterestRate(val === '' ? '' : Math.max(0, parseFloat(val) || 0));
                                                            }}
                                                            style={{ width: '55px', padding: '4px 6px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: 'white', textAlign: 'center', fontSize: '12px' }}
                                                        />
                                                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>% total</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal de Filtros de Produtos */}
            <Modal
                isOpen={isFilterModalOpen}
                onClose={() => setIsFilterModalOpen(false)}
                title="Filtrar Produtos"
                maxWidth="450px"
            >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', padding: '0.5rem 0' }}>
                    <div>
                        <CustomDropdown
                            label="Marca"
                            value={selectedBrand}
                            onChange={setSelectedBrand}
                            options={[
                                { label: 'Todas as Marcas', value: 'Todas' },
                                ...brands.map(b => ({ label: b.name, value: b.name, icon: b.logo || undefined }))
                            ]}
                        />
                    </div>

                    <div>
                        <CustomDropdown
                            label="Categoria"
                            value={selectedCategory}
                            onChange={setSelectedCategory}
                            options={[
                                { label: 'Todas as Categorias', value: 'Todas' },
                                ...Array.from(new Set(products.map(p => p.category))).map(c => ({ label: c, value: c }))
                            ]}
                        />
                    </div>

                    <div>
                        <CustomDropdown
                            label="Status do Produto"
                            value={selectedStatus}
                            onChange={setSelectedStatus}
                            options={[
                                { label: 'Todos os Status', value: 'Todas' },
                                { label: 'Disponível', value: 'Disponível' },
                                { label: 'Esgotado', value: 'Esgotado' },
                                { label: 'Baixo estoque', value: 'Baixo estoque' }
                            ]}
                        />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                        <button
                            type="button"
                            onClick={() => {
                                setSelectedBrand('Todas');
                                setSelectedCategory('Todas');
                                setSelectedStatus('Todas');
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
                            Limpar filtros
                        </button>

                        <button
                            type="button"
                            className="btn-add-product"
                            onClick={() => setIsFilterModalOpen(false)}
                            style={{ height: '38px', padding: '0 1.25rem', fontSize: '13px' }}
                        >
                            Aplicar Filtros
                        </button>
                    </div>
                </div>
            </Modal>

            {/* Modal de Revisão Final da Venda */}
            <Modal
                isOpen={isReviewModalOpen}
                onClose={() => setIsReviewModalOpen(false)}
                title="Revisão Final da Venda"
                maxWidth="600px"
            >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', padding: '0.5rem 0' }}>
                    {/* Customer & Payment Overview */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)' }}>
                        <div>
                            <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '4px' }}>Cliente</p>
                            <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>{customer?.name}</p>
                            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{customer?.email}</p>
                        </div>
                        <div>
                            <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '4px' }}>Pagamento</p>
                            <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>{paymentMethod} {installments > 1 && `(${installments}x)`}</p>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
                                <span style={{ fontSize: '11px', color: paymentStatus === 'Pago' ? 'var(--accent-green)' : '#f59e0b', fontWeight: 700 }}>
                                    {paymentStatus.toUpperCase()}
                                </span>
                                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                                    • Vencimento: {new Date((dueDate || new Date().toISOString().split('T')[0]) + 'T12:00:00').toLocaleDateString('pt-BR')}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Selected Items Summary */}
                    <div>
                        <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
                            Itens Selecionados ({selectedItems.length})
                        </p>
                        <div style={{ maxHeight: '200px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem', paddingRight: '4px' }}>
                            {selectedItems.map(item => (
                                <div key={item.product.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.65rem 0.85rem', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <div style={{ width: '34px', height: '34px', borderRadius: '8px', overflow: 'hidden', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            {item.product.image ? (
                                                <img src={item.product.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            ) : (
                                                <Box size={16} color="var(--text-muted)" />
                                            )}
                                        </div>
                                        <div>
                                            <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>{item.product.name}</p>
                                            <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>{item.quantity} un x R$ {item.product.price.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                                        </div>
                                    </div>
                                    <span style={{ fontSize: '13px', fontWeight: 700, color: '#f97316' }}>R$ {(item.product.price * item.quantity).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Totals Summary */}
                    <div style={{ padding: '0.85rem 1rem', background: 'rgba(249, 115, 22, 0.06)', borderRadius: '10px', border: '1px solid rgba(249, 115, 22, 0.15)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Valor Total da Venda</span>
                            {interestAmount > 0 && <p style={{ fontSize: '11px', color: '#f59e0b', margin: 0 }}>Com juros de {interestRate}% (R$ {interestAmount.toFixed(2)})</p>}
                        </div>
                        <span style={{ fontSize: '20px', fontWeight: 800, color: '#f97316' }}>R$ {total.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>

                    {/* Modal Actions */}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                        <button
                            type="button"
                            onClick={() => setIsReviewModalOpen(false)}
                            style={{
                                backgroundColor: 'transparent',
                                color: 'var(--text-secondary)',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                borderRadius: '10px',
                                height: '38px',
                                padding: '0 1.25rem',
                                fontSize: '13px',
                                fontWeight: 500,
                                cursor: 'pointer'
                            }}
                        >
                            Voltar e Editar
                        </button>

                        <button
                            type="button"
                            className="btn-add-product"
                            onClick={handleFinishSale}
                            disabled={isSaving}
                            style={{
                                height: '38px',
                                padding: '0 1.35rem',
                                fontSize: '13px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px'
                            }}
                        >
                            <CheckCircle2 size={16} /> {isSaving ? 'Salvando...' : 'Confirmar e Finalizar'}
                        </button>
                    </div>
                </div>
            </Modal>

            {/* Fixed App Footer Bar */}
            {mounted && typeof document !== 'undefined' && document.getElementById('app-footer-container') ? createPortal(
                <>
                    <button
                        type="button"
                        onClick={() => router.back()}
                        style={{
                            backgroundColor: 'transparent',
                            color: 'var(--text-secondary)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            borderRadius: '10px',
                            height: '40px',
                            padding: '0 1.25rem',
                            fontSize: '13px',
                            fontWeight: 500,
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                        Cancelar
                    </button>

                    <button
                        type="button"
                        className="btn-add-product"
                        onClick={() => setIsReviewModalOpen(true)}
                        disabled={selectedItems.length === 0}
                        style={{
                            height: '40px',
                            padding: '0 1.5rem',
                            opacity: selectedItems.length === 0 ? 0.5 : 1,
                            cursor: selectedItems.length === 0 ? 'not-allowed' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem'
                        }}
                    >
                        <CheckCircle2 size={16} /> Salvar Venda
                    </button>
                </>,
                document.getElementById('app-footer-container')!
            ) : null}
        </AppLayout>
    );
}
