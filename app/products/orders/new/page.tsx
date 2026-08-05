"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { createPortal } from 'react-dom';
import { useRouter, useSearchParams } from 'next/navigation';
import {
    Save,
    ShoppingCart,
    Plus,
    Minus,
    Trash2,
    Package,
    AlertCircle,
    User,
    CreditCard
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Product, Customer } from '@/lib/types';
import { productService } from '@/lib/services/productService';
import { customerService } from '@/lib/services/customerService';
import { orderService } from '@/lib/services/orderService';
import { CustomDropdown } from '@/components/ui/CustomDropdown';
import { ToastContainer, ToastMessage } from '@/components/ui/Toast';

function NewOrderPageContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const ids = searchParams.get('ids')?.split(',') || [];
    const [mounted, setMounted] = useState(false);
    const [toasts, setToasts] = useState<ToastMessage[]>([]);
    const showToast = (message: string, type: ToastMessage['type'] = 'success') => {
        setToasts(prev => [...prev, { id: Date.now().toString(), message, type }]);
    };

    const [extraValue, setExtraValue] = useState<number | string>(0);
    const [orderItems, setOrderItems] = useState<{ product: Product, quantity: number | string }[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
    const [paymentMethod, setPaymentMethod] = useState<string>('Pix');
    const [paymentStatus, setPaymentStatus] = useState<string>('Pendente');
    const [installments, setInstallments] = useState<number>(1);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        setMounted(true);
        window.dispatchEvent(new CustomEvent('set-header-title', { detail: 'Novo Pedido' }));
    }, []);

    useEffect(() => {
        const loadData = async () => {
            try {
                setIsLoading(true);
                const [productsData, customersData] = await Promise.all([
                    productService.getAll(),
                    customerService.getAll()
                ]);

                const selectedProducts = productsData.filter(p => ids.includes(p.id));
                setOrderItems(selectedProducts.map(p => ({
                    product: p,
                    quantity: p.minStock + (Number(extraValue) || 0)
                })));
                setCustomers(customersData);
            } catch (error) {
                console.error('Error loading data:', error);
                showToast('Erro ao carregar dados.', 'error');
            } finally {
                setIsLoading(false);
            }
        };
        loadData();
    }, [ids.length]);

    useEffect(() => {
        setOrderItems(prev => prev.map(item => ({
            ...item,
            quantity: item.product.minStock + (Number(extraValue) || 0)
        })));
    }, [extraValue]);

    const handleCreateOrder = async () => {
        if (!selectedCustomerId) {
            showToast('Selecione um cliente para continuar.', 'error');
            return;
        }
        const validItems = orderItems.filter(item => (Number(item.quantity) || 0) > 0);

        if (validItems.length === 0) {
            showToast('Adicione produtos com quantidade maior que zero ao pedido.', 'error');
            return;
        }

        try {
            setIsSubmitting(true);
            const total = validItems.reduce((acc, item) => acc + ((Number(item.quantity) || 0) * item.product.price), 0);

            const orderData = {
                customer_id: selectedCustomerId,
                date: new Date().toISOString(),
                status: 'Pendente',
                payment_method: paymentMethod,
                payment_status: paymentStatus,
                subtotal: total,
                total: total,
                installments: installments,
                amount_paid: 0,
                installments_paid: 0,
                notes: 'Pedido gerado via Gerenciador de Produtos'
            };

            const itemsData = validItems.map(item => ({
                product_id: item.product.id,
                quantity: Number(item.quantity) || 0,
                price: item.product.price
            }));

            await orderService.create(orderData, itemsData);
            showToast('Pedido criado com sucesso!', 'success');
            setTimeout(() => router.push('/orders'), 500);
        } catch (error) {
            console.error('Error creating order:', error);
            showToast('Erro ao criar pedido.', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleGlobalExtraChange = (val: number | string) => {
        if (val === '') {
            setExtraValue('');
            return;
        }
        setExtraValue(Number(val));
    };

    const updateQuantity = (id: string, delta: number) => {
        setOrderItems(prev => prev.map(item =>
            item.product.id === id
                ? { ...item, quantity: Math.max(1, (Number(item.quantity) || 0) + delta) }
                : item
        ));
    };

    const removeItem = (id: string) => {
        setOrderItems(prev => prev.filter(item => item.product.id !== id));
    };

    const totalItems = orderItems.reduce((acc, item) => acc + (Number(item.quantity) || 0), 0);
    const totalValue = orderItems.reduce((acc, item) => acc + ((Number(item.quantity) || 0) * item.product.price), 0);

    return (
        <div className="product-details-page">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '2.5rem', alignItems: 'start' }}>
                {/* Left Column: Form & Product Selection (Frameless) */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    {/* Section 1: Customer & Payment */}
                    <div style={{ paddingBottom: '1.5rem', borderBottom: '1px solid rgba(255, 255, 255, 0.06)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                            <User size={18} color="#f97316" />
                            <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)' }}>Dados do Cliente e Pagamento</h3>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                            <div>
                                <label className="label">Cliente <span style={{ color: 'var(--accent-red)' }}>*</span></label>
                                <CustomDropdown
                                    value={selectedCustomerId}
                                    onChange={setSelectedCustomerId}
                                    searchable={true}
                                    placeholder="Selecione um cliente"
                                    options={customers.map(c => ({ label: `${c.name} (${c.email})`, value: c.id }))}
                                />
                            </div>
                            <div>
                                <label className="label">Forma de Pagamento</label>
                                <CustomDropdown
                                    value={paymentMethod}
                                    onChange={setPaymentMethod}
                                    options={[
                                        { label: 'Pix', value: 'Pix' },
                                        { label: 'Cartão de Crédito', value: 'Cartão de Crédito' },
                                        { label: 'Cartão de Débito', value: 'Cartão de Débito' },
                                        { label: 'Boleto', value: 'Boleto' },
                                        { label: 'Dinheiro', value: 'Dinheiro' }
                                    ]}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Section 2: Products List */}
                    <div style={{ paddingBottom: '1.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <Package size={18} color="#f97316" />
                                <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)' }}>Produtos Selecionados</h3>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>ADICIONAL PADRÃO:</span>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.03)', padding: '4px 8px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)' }}>
                                    <button onClick={() => handleGlobalExtraChange(Math.max(0, (Number(extraValue) || 0) - 1))} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}><Minus size={14} /></button>
                                    <input
                                        type="number"
                                        value={extraValue}
                                        onChange={(e) => handleGlobalExtraChange(e.target.value)}
                                        style={{ width: '36px', background: 'transparent', border: 'none', textAlign: 'center', color: '#fff', fontWeight: 700, outline: 'none', fontSize: '13px' }}
                                    />
                                    <button onClick={() => handleGlobalExtraChange((Number(extraValue) || 0) + 1)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}><Plus size={14} /></button>
                                </div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {orderItems.map((item) => (
                                <div key={item.product.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1 }}>
                                        <div style={{ width: '44px', height: '44px', borderRadius: '8px', overflow: 'hidden', background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.08)' }}>
                                            {item.product.image ? (
                                                <img src={item.product.image} alt={item.product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            ) : (
                                                <Package size={20} color="var(--text-muted)" />
                                            )}
                                        </div>
                                        <div>
                                            <p style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text-primary)' }}>{item.product.name}</p>
                                            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>R$ {item.product.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} un</p>
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.04)', padding: '4px 8px', borderRadius: '8px' }}>
                                            <button onClick={() => updateQuantity(item.product.id, -1)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}><Minus size={14} /></button>
                                            <input
                                                type="number"
                                                value={item.quantity}
                                                onChange={(e) => {
                                                    const val = e.target.value;
                                                    setOrderItems(prev => prev.map(i => i.product.id === item.product.id ? { ...i, quantity: val === '' ? '' : Number(val) } : i));
                                                }}
                                                style={{ width: '45px', background: 'transparent', border: 'none', textAlign: 'center', color: '#fff', fontWeight: 600, outline: 'none', fontSize: '13px' }}
                                            />
                                            <button onClick={() => updateQuantity(item.product.id, 1)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}><Plus size={14} /></button>
                                        </div>

                                        <div style={{ textAlign: 'right', minWidth: '90px' }}>
                                            <p style={{ fontSize: '13px', fontWeight: 600 }}>R$ {((Number(item.quantity) || 0) * item.product.price).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                        </div>

                                        <button onClick={() => removeItem(item.product.id)} style={{ background: 'transparent', border: 'none', color: 'var(--accent-red)', cursor: 'pointer', padding: '6px' }}>
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))}

                            {orderItems.length === 0 && (
                                <div style={{ textAlign: 'center', padding: '3rem 2rem', background: 'rgba(255,255,255,0.01)', borderRadius: '12px', border: '1px dashed rgba(255,255,255,0.08)' }}>
                                    <ShoppingCart size={40} style={{ color: 'var(--text-muted)', marginBottom: '1rem', opacity: 0.2 }} />
                                    <p style={{ color: 'var(--text-muted)', fontWeight: 500, fontSize: '13px' }}>Nenhum produto selecionado para o pedido.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column: Order Summary (Frameless) */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div style={{ paddingBottom: '1.5rem', borderBottom: '1px solid rgba(255, 255, 255, 0.06)' }}>
                        <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '1.25rem' }}>Resumo do Pedido</h3>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Total de Itens</span>
                                <span style={{ fontWeight: 600, fontSize: '13px' }}>{totalItems} un</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Produtos Diferentes</span>
                                <span style={{ fontWeight: 600, fontSize: '13px' }}>{orderItems.length}</span>
                            </div>
                            <div style={{ height: '1px', background: 'rgba(255, 255, 255, 0.06)', margin: '0.5rem 0' }}></div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                                <span style={{ fontWeight: 600, fontSize: '14px' }}>Valor Total</span>
                                <span style={{ fontSize: '22px', fontWeight: 700, color: '#f97316' }}>
                                    R$ {totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div style={{ padding: '1rem', background: 'rgba(249, 115, 22, 0.05)', borderRadius: '12px', border: '1px solid rgba(249, 115, 22, 0.1)', display: 'flex', gap: '0.75rem' }}>
                        <AlertCircle size={18} style={{ color: '#f97316', flexShrink: 0, marginTop: '2px' }} />
                        <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                            As quantidades sugeridas são baseadas no <strong>estoque mínimo</strong> de cada produto mais o <strong>adicional padrão</strong>.
                        </p>
                    </div>
                </div>
            </div>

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
                        onClick={handleCreateOrder}
                        className="btn-add-product"
                        disabled={isSubmitting}
                        style={{
                            height: '40px',
                            padding: '0 1.5rem',
                            opacity: isSubmitting ? 0.6 : 1,
                            cursor: isSubmitting ? 'not-allowed' : 'pointer',
                            transition: 'all 0.2s ease'
                        }}
                    >
                        <Save size={18} /> {isSubmitting ? 'Salvar Pedido...' : 'Confirmar Pedido'}
                    </button>
                </>,
                document.getElementById('app-footer-container')!
            ) : null}

            <ToastContainer toasts={toasts} onClose={id => setToasts(prev => prev.filter(t => t.id !== id))} />
        </div>
    );
}

export default function NewOrderPage() {
    return (
        <AppLayout>
            <Suspense fallback={
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
                    <p style={{ color: 'var(--text-muted)' }}>Carregando...</p>
                </div>
            }>
                <NewOrderPageContent />
            </Suspense>
        </AppLayout>
    );
}
