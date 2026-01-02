"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
    ChevronLeft,
    Save,
    ShoppingCart,
    Plus,
    Minus,
    Trash2,
    Package,
    AlertCircle
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Product, Customer } from '@/lib/types';
import { productService } from '@/lib/services/productService';
import { customerService } from '@/lib/services/customerService';
import { orderService } from '@/lib/services/orderService';
import { CustomDropdown } from '@/components/ui/CustomDropdown';

function NewOrderPageContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const ids = searchParams.get('ids')?.split(',') || [];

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
                alert('Erro ao carregar dados.');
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
        alert('Iniciando criação do pedido...'); // Debug alert
        console.log('Botão Confirmar Pedido clicado');
        console.log('Estado atual:', { selectedCustomerId, orderItems, paymentMethod, paymentStatus, installments });

        if (!selectedCustomerId) {
            console.log('Validação falhou: Nenhum cliente selecionado');
            alert('Selecione um cliente para continuar.');
            return;
        }
        const validItems = orderItems.filter(item => (Number(item.quantity) || 0) > 0);
        console.log('Itens válidos:', validItems);

        if (validItems.length === 0) {
            console.log('Validação falhou: Sem itens válidos');
            alert('Adicione produtos com quantidade maior que zero ao pedido.');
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
            alert('Pedido criado com sucesso!');
            router.push('/orders');
        } catch (error) {
            console.error('Error creating order:', error);
            alert('Erro ao criar pedido.');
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
        <div className="animate-fade-in">
            {/* Debug Info */}
            <div style={{ padding: '10px', background: '#333', color: '#fff', fontSize: '12px', marginBottom: '10px' }}>
                DEBUG: Items: {orderItems.length}, Customer: {selectedCustomerId || 'None'}, Submitting: {isSubmitting ? 'Yes' : 'No'}
            </div>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <button onClick={() => router.back()} className="btn-icon" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-primary)' }}>
                        <ChevronLeft size={20} />
                    </button>
                    <div>
                        <h1 className="page-title-main">Novo Pedido</h1>
                        <p className="page-subtitle">Revise as quantidades e confirme o pedido</p>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button className="btn-action-outline" onClick={() => router.back()}>
                        Cancelar
                    </button>
                    <button className="btn-add-product" onClick={handleCreateOrder}>
                        <Save size={18} /> {isSubmitting ? 'Salvando...' : 'Confirmar Pedido'}
                    </button>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem' }}>
                <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                        <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Produtos Selecionados</h3>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>ADICIONAL PADRÃO:</span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.05)', padding: '4px 8px', borderRadius: '8px', border: '1px solid var(--border)' }}>
                                <button onClick={() => handleGlobalExtraChange(Math.max(0, (Number(extraValue) || 0) - 1))} className="icon-btn-small" style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}><Minus size={14} /></button>
                                <input
                                    type="number"
                                    value={extraValue}
                                    onChange={(e) => handleGlobalExtraChange(e.target.value)}
                                    style={{ width: '40px', background: 'transparent', border: 'none', textAlign: 'center', color: '#fff', fontWeight: 700, outline: 'none', fontSize: '14px' }}
                                />
                                <button onClick={() => handleGlobalExtraChange((Number(extraValue) || 0) + 1)} className="icon-btn-small" style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}><Plus size={14} /></button>
                            </div>
                        </div>
                    </div>

                    {/* Customer & Payment Selection */}
                    <div style={{ marginBottom: '2rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                        <div>
                            <label className="label">Cliente</label>
                            <CustomDropdown
                                value={selectedCustomerId}
                                onChange={setSelectedCustomerId}
                                searchable={true}
                                placeholder="Selecione um cliente"
                                options={customers.map(c => ({ label: c.name, value: c.id }))}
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
                        <div>
                            <label className="label">Status do Pagamento</label>
                            <CustomDropdown
                                value={paymentStatus}
                                onChange={setPaymentStatus}
                                options={[
                                    { label: 'Pendente', value: 'Pendente' },
                                    { label: 'Pago', value: 'Pago' },
                                    { label: 'Cancelado', value: 'Cancelado' }
                                ]}
                            />
                        </div>
                        <div>
                            <label className="label">Parcelas</label>
                            <input
                                type="number"
                                className="input"
                                value={installments}
                                onChange={(e) => setInstallments(Math.max(1, parseInt(e.target.value) || 1))}
                                min="1"
                                style={{ width: '100%' }}
                            />
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {orderItems.map(item => (
                            <div key={item.product.id} style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.25rem', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                                <div style={{ width: '48px', height: '48px', borderRadius: '8px', overflow: 'hidden', background: 'var(--border)' }}>
                                    {item.product.image ? (
                                        <img src={item.product.image} alt={item.product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    ) : (
                                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                            <Package size={20} />
                                        </div>
                                    )}
                                </div>

                                <div style={{ flex: 1 }}>
                                    <h4 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '4px' }}>{item.product.name}</h4>
                                    <div style={{ display: 'flex', gap: '1rem', fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
                                        <span>SKU: {item.product.sku}</span>
                                        <span>ESTOQUE: {item.product.stock}</span>
                                        <span style={{ color: '#3b82f6' }}>MÍNIMO: {item.product.minStock}</span>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                                    <div style={{ textAlign: 'right' }}>
                                        <p style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 700, marginBottom: '4px', textTransform: 'uppercase' }}>QUANTIDADE</p>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(255,255,255,0.05)', padding: '6px 12px', borderRadius: '10px', border: '1px solid var(--border)' }}>
                                            <button onClick={() => updateQuantity(item.product.id, -1)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><Minus size={14} /></button>
                                            <input
                                                type="number"
                                                value={item.quantity}
                                                onChange={(e) => {
                                                    const val = e.target.value;
                                                    setOrderItems(prev => prev.map(i => i.product.id === item.product.id ? { ...i, quantity: val === '' ? '' : Math.max(0, Number(val)) } : i));
                                                }}
                                                style={{ width: '40px', background: 'transparent', border: 'none', textAlign: 'center', color: '#fff', fontWeight: 700, outline: 'none', fontSize: '14px' }}
                                            />
                                            <button onClick={() => updateQuantity(item.product.id, 1)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><Plus size={14} /></button>
                                        </div>
                                    </div>

                                    <div style={{ textAlign: 'right', minWidth: '100px' }}>
                                        <p style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 700, marginBottom: '4px', textTransform: 'uppercase' }}>SUBTOTAL</p>
                                        <p style={{ fontSize: '14px', fontWeight: 700 }}>R$ {((Number(item.quantity) || 0) * item.product.price).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                    </div>

                                    <button onClick={() => removeItem(item.product.id)} style={{ background: 'transparent', border: 'none', color: 'var(--accent-red)', cursor: 'pointer', padding: '8px' }}>
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        ))}

                        {orderItems.length === 0 && (
                            <div style={{ textAlign: 'center', padding: '4rem 2rem', background: 'rgba(255,255,255,0.01)', borderRadius: '12px', border: '1px dashed var(--border)' }}>
                                <ShoppingCart size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem', opacity: 0.2 }} />
                                <p style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Nenhum produto selecionado para o pedido.</p>
                            </div>
                        )}
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div className="card">
                        <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '1.5rem' }}>Resumo do Pedido</h3>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Total de Itens</span>
                                <span style={{ fontWeight: 600 }}>{totalItems} un</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Produtos Diferentes</span>
                                <span style={{ fontWeight: 600 }}>{orderItems.length}</span>
                            </div>
                            <div style={{ height: '1px', background: 'var(--border)', margin: '0.5rem 0' }}></div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                                <span style={{ fontWeight: 700, fontSize: '14px' }}>Valor Total</span>
                                <span style={{ fontSize: '24px', fontWeight: 800, color: '#3b82f6' }}>
                                    R$ {totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </span>
                            </div>
                        </div>

                        <button
                            className="btn-add-product"
                            style={{ width: '100%', marginTop: '2rem', height: '48px', fontSize: '15px', backgroundColor: '#3b82f6' }}
                            onClick={handleCreateOrder}
                        >
                            {isSubmitting ? 'Processando...' : 'Finalizar Pedido'}
                        </button>
                    </div>

                    <div style={{ padding: '1.25rem', background: 'rgba(59, 130, 246, 0.05)', borderRadius: '12px', border: '1px solid rgba(59, 130, 246, 0.1)', display: 'flex', gap: '1rem' }}>
                        <AlertCircle size={20} style={{ color: '#3b82f6', flexShrink: 0 }} />
                        <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                            As quantidades sugeridas são baseadas no <strong>estoque mínimo</strong> de cada produto mais o <strong>adicional padrão</strong> definido.
                        </p>
                    </div>
                </div>
            </div>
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
