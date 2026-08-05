"use client";

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useRouter, useParams } from 'next/navigation';
import {
    User,
    Mail,
    Phone,
    MapPin,
    Pencil,
    CreditCard,
    DollarSign,
    Save
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { CustomDropdown } from '@/components/ui/CustomDropdown';
import { customerService } from '@/lib/services/customerService';
import { maskCNPJ, maskCPF, maskPhone, maskZipCode } from '@/lib/utils/masks';
import { LoadingBar } from '@/components/ui/LoadingBar';
import { ToastContainer, ToastMessage } from '@/components/ui/Toast';

export default function EditCustomerPage() {
    const router = useRouter();
    const params = useParams();
    const customerId = params.id as string;
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [mounted, setMounted] = useState(false);
    const [activeTab, setActiveTab] = useState<'dados' | 'endereco'>('dados');
    const [isLoading, setIsLoading] = useState(true);

    // Tab refs for animated orange indicator
    const dadosTabRef = useRef<HTMLButtonElement>(null);
    const enderecoTabRef = useRef<HTMLButtonElement>(null);
    const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });

    const [customerData, setCustomerData] = useState({
        name: '',
        email: '',
        phone: '',
        document: '',
        type: 'PF' as 'PF' | 'PJ',
        status: 'Ativo' as 'Ativo' | 'Inativo',
        active: true,
        address: {
            street: '',
            number: '',
            complement: '',
            neighborhood: '',
            city: '',
            state: '',
            zipCode: ''
        }
    });

    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [toasts, setToasts] = useState<ToastMessage[]>([]);
    const showToast = (message: string, type: ToastMessage['type'] = 'success') => {
        setToasts(prev => [...prev, { id: Date.now().toString(), message, type }]);
    };

    useEffect(() => {
        setMounted(true);
        loadCustomerData();
    }, [customerId]);

    useEffect(() => {
        let targetBtn = activeTab === 'dados' ? dadosTabRef.current : enderecoTabRef.current;
        if (targetBtn) {
            setIndicatorStyle({
                left: targetBtn.offsetLeft,
                width: targetBtn.offsetWidth
            });
        }
    }, [activeTab]);

    const loadCustomerData = async () => {
        try {
            setIsLoading(true);
            const customer = await customerService.getById(customerId);
            if (customer) {
                setCustomerData({
                    name: customer.name,
                    email: customer.email,
                    phone: customer.phone,
                    document: customer.document,
                    type: customer.type,
                    status: customer.status,
                    active: customer.status === 'Ativo',
                    address: {
                        ...customer.address,
                        complement: customer.address.complement || ''
                    }
                });
                setAvatarPreview(customer.avatar || null);

                window.dispatchEvent(new CustomEvent('set-header-title', {
                    detail: {
                        title: `Editar ${customer.name}`,
                        logo: customer.avatar || undefined
                    }
                }));
            }
        } catch (error) {
            console.error('Error loading customer:', error);
            showToast('Erro ao carregar dados do cliente.', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setAvatarPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = async () => {
        if (!customerData.name || !customerData.email) {
            showToast('Nome e E-mail são obrigatórios.', 'error');
            return;
        }

        setIsSaving(true);
        try {
            await customerService.update(customerId, {
                name: customerData.name,
                email: customerData.email,
                phone: customerData.phone,
                document: customerData.document,
                type: customerData.type,
                status: customerData.status,
                active: customerData.active,
                address: customerData.address,
                avatar: avatarPreview || undefined
            });
            router.push(`/customers/${customerId}`);
        } catch (error) {
            console.error('Error updating customer:', error);
            showToast('Erro ao atualizar cliente.', 'error');
        } finally {
            setIsSaving(false);
        }
    };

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
            <div className="product-details-page" style={{ padding: '1.25rem 1.75rem' }}>
                {/* Top Profile Summary Card (Igual Novo Produto) */}
                <div style={{
                    backgroundColor: 'var(--card-bg)',
                    borderRadius: '16px',
                    padding: '1.1rem 1.5rem',
                    marginBottom: '1.25rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1.5rem'
                }}>
                    <div style={{ position: 'relative', flex: '0 0 64px', height: '64px' }}>
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleAvatarChange}
                            accept="image/*"
                            style={{ display: 'none' }}
                        />
                        <div
                            onClick={() => fileInputRef.current?.click()}
                            style={{
                                width: '64px',
                                height: '64px',
                                borderRadius: '12px',
                                overflow: 'hidden',
                                cursor: 'pointer',
                                position: 'relative',
                                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                                border: '1px solid rgba(255, 255, 255, 0.08)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                        >
                            {avatarPreview ? (
                                <img src={avatarPreview} alt="Avatar Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                                <User size={24} color="var(--text-muted)" />
                            )}
                            <div style={{
                                position: 'absolute',
                                inset: 0,
                                backgroundColor: 'rgba(0,0,0,0.4)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                opacity: 0,
                                transition: 'opacity 0.2s',
                                color: 'white'
                            }} className="image-hover-overlay">
                                <Pencil size={16} />
                            </div>
                        </div>
                    </div>

                    <div style={{ flex: 1 }}>
                        <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                            {customerData.name || 'Editar Cliente'}
                        </h2>
                        <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                            {customerData.email || 'Altere os dados do cliente e salve as alterações'}
                        </p>
                    </div>

                    <div style={{ display: 'flex', gap: '2rem' }}>
                        <div>
                            <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>STATUS DA CONTA</p>
                            <span style={{
                                backgroundColor: customerData.active ? 'rgba(34, 197, 94, 0.1)' : 'rgba(255,255,255,0.05)',
                                color: customerData.active ? 'var(--accent-green)' : 'var(--text-muted)',
                                padding: '2px 8px',
                                borderRadius: '12px',
                                fontSize: '11px',
                                fontWeight: 700
                            }}>
                                {customerData.status.toUpperCase()}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Tabs Bar with Animated Orange Indicator */}
                <div style={{
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '1.75rem',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
                    paddingBottom: '6px'
                }}>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <button
                            ref={dadosTabRef}
                            onClick={() => setActiveTab('dados')}
                            style={{
                                background: 'none',
                                border: 'none',
                                padding: '0.6rem 1rem',
                                fontSize: '13.5px',
                                fontWeight: activeTab === 'dados' ? 500 : 400,
                                color: activeTab === 'dados' ? '#ffffff' : 'var(--text-muted)',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                transition: 'color 0.2s'
                            }}
                        >
                            <User size={16} /> Dados Cadastrais
                        </button>

                        <button
                            ref={enderecoTabRef}
                            onClick={() => setActiveTab('endereco')}
                            style={{
                                background: 'none',
                                border: 'none',
                                padding: '0.6rem 1rem',
                                fontSize: '13.5px',
                                fontWeight: activeTab === 'endereco' ? 500 : 400,
                                color: activeTab === 'endereco' ? '#ffffff' : 'var(--text-muted)',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                transition: 'color 0.2s'
                            }}
                        >
                            <MapPin size={16} /> Endereço
                        </button>

                        {/* Sliding Orange Indicator */}
                        <div
                            style={{
                                position: 'absolute',
                                bottom: '-6px',
                                left: `${indicatorStyle.left}px`,
                                width: `${indicatorStyle.width}px`,
                                height: '2px',
                                backgroundColor: '#f97316',
                                transition: 'left 0.25s cubic-bezier(0.4, 0, 0.2, 1), width 0.25s cubic-bezier(0.4, 0, 0.2, 1)'
                            }}
                        />
                    </div>
                </div>

                {/* Frameless Tab Content */}
                <div>
                    {activeTab === 'dados' && (
                        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                            {/* Section 1: Informações Pessoais */}
                            <div style={{ paddingBottom: '1.5rem', borderBottom: '1px solid rgba(255, 255, 255, 0.06)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                                    <User size={18} color="#f97316" />
                                    <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)' }}>Informações Pessoais</h3>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem' }}>
                                    <div style={{ gridColumn: 'span 2' }}>
                                        <label className="label">Nome Completo <span style={{ color: 'var(--accent-red)' }}>*</span></label>
                                        <input
                                            className="input"
                                            value={customerData.name}
                                            onChange={(e) => setCustomerData(prev => ({ ...prev, name: e.target.value }))}
                                            placeholder="Digite o nome do cliente..."
                                            style={{ width: '100%' }}
                                        />
                                    </div>
                                    <div>
                                        <label className="label">Tipo de Pessoa</label>
                                        <CustomDropdown
                                            value={customerData.type}
                                            onChange={(val) => setCustomerData(prev => ({ ...prev, type: val as any }))}
                                            options={[
                                                { label: 'Pessoa Física (PF)', value: 'PF' },
                                                { label: 'Pessoa Jurídica (PJ)', value: 'PJ' }
                                            ]}
                                        />
                                    </div>
                                    <div>
                                        <label className="label">{customerData.type === 'PF' ? 'CPF' : 'CNPJ'}</label>
                                        <div style={{ position: 'relative' }}>
                                            <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                                                <CreditCard size={14} />
                                            </div>
                                            <input
                                                className="input"
                                                value={customerData.document}
                                                onChange={(e) => {
                                                    const val = e.target.value;
                                                    const masked = customerData.type === 'PF' ? maskCPF(val) : maskCNPJ(val);
                                                    setCustomerData(prev => ({ ...prev, document: masked }));
                                                }}
                                                placeholder={customerData.type === 'PF' ? "000.000.000-00" : "00.000.000/0000-00"}
                                                style={{ width: '100%', paddingLeft: '36px' }}
                                                maxLength={customerData.type === 'PF' ? 14 : 18}
                                            />
                                        </div>
                                    </div>
                                    <div style={{ gridColumn: 'span 2' }}>
                                        <label className="label">E-mail <span style={{ color: 'var(--accent-red)' }}>*</span></label>
                                        <div style={{ position: 'relative' }}>
                                            <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                                                <Mail size={14} />
                                            </div>
                                            <input
                                                className="input"
                                                type="email"
                                                value={customerData.email}
                                                onChange={(e) => setCustomerData(prev => ({ ...prev, email: e.target.value }))}
                                                placeholder="cliente@email.com"
                                                style={{ width: '100%', paddingLeft: '36px' }}
                                            />
                                        </div>
                                    </div>
                                    <div style={{ gridColumn: 'span 2' }}>
                                        <label className="label">Telefone</label>
                                        <div style={{ position: 'relative' }}>
                                            <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                                                <Phone size={14} />
                                            </div>
                                            <input
                                                className="input"
                                                value={customerData.phone}
                                                onChange={(e) => setCustomerData(prev => ({ ...prev, phone: maskPhone(e.target.value) }))}
                                                placeholder="(00) 00000-0000"
                                                style={{ width: '100%', paddingLeft: '36px' }}
                                                maxLength={15}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'endereco' && (
                        <div className="animate-fade-in">
                            <div style={{ paddingBottom: '1.5rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                                    <MapPin size={18} color="#f97316" />
                                    <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)' }}>Endereço de Entrega</h3>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem' }}>
                                        <div>
                                            <label className="label">CEP</label>
                                            <input
                                                className="input"
                                                value={customerData.address.zipCode}
                                                onChange={(e) => setCustomerData(prev => ({ ...prev, address: { ...prev.address, zipCode: maskZipCode(e.target.value) } }))}
                                                placeholder="00000-000"
                                                style={{ width: '100%' }}
                                                maxLength={9}
                                            />
                                        </div>
                                        <div>
                                            <label className="label">Estado</label>
                                            <input
                                                className="input"
                                                value={customerData.address.state}
                                                onChange={(e) => setCustomerData(prev => ({ ...prev, address: { ...prev.address, state: e.target.value } }))}
                                                placeholder="UF"
                                                style={{ width: '100%' }}
                                            />
                                        </div>
                                        <div style={{ gridColumn: 'span 2' }}>
                                            <label className="label">Cidade</label>
                                            <input
                                                className="input"
                                                value={customerData.address.city}
                                                onChange={(e) => setCustomerData(prev => ({ ...prev, address: { ...prev.address, city: e.target.value } }))}
                                                placeholder="Ex: São Paulo"
                                                style={{ width: '100%' }}
                                            />
                                        </div>

                                        <div style={{ gridColumn: 'span 3' }}>
                                            <label className="label">Rua / Logradouro</label>
                                            <input
                                                className="input"
                                                value={customerData.address.street}
                                                onChange={(e) => setCustomerData(prev => ({ ...prev, address: { ...prev.address, street: e.target.value } }))}
                                                placeholder="Ex: Rua das Flores"
                                                style={{ width: '100%' }}
                                            />
                                        </div>
                                        <div>
                                            <label className="label">Número</label>
                                            <input
                                                className="input"
                                                value={customerData.address.number}
                                                onChange={(e) => setCustomerData(prev => ({ ...prev, address: { ...prev.address, number: e.target.value } }))}
                                                placeholder="123"
                                                style={{ width: '100%' }}
                                            />
                                        </div>

                                        <div style={{ gridColumn: 'span 2' }}>
                                            <label className="label">Bairro</label>
                                            <input
                                                className="input"
                                                value={customerData.address.neighborhood}
                                                onChange={(e) => setCustomerData(prev => ({ ...prev, address: { ...prev.address, neighborhood: e.target.value } }))}
                                                placeholder="Ex: Centro"
                                                style={{ width: '100%' }}
                                            />
                                        </div>
                                        <div style={{ gridColumn: 'span 2' }}>
                                            <label className="label">Complemento</label>
                                            <input
                                                className="input"
                                                value={customerData.address.complement}
                                                onChange={(e) => setCustomerData(prev => ({ ...prev, address: { ...prev.address, complement: e.target.value } }))}
                                                placeholder="Apto, Bloco, etc."
                                                style={{ width: '100%' }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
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

                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            background: 'rgba(255, 255, 255, 0.04)',
                            padding: '6px 14px',
                            borderRadius: '20px'
                        }}>
                            <span style={{ fontSize: '12.5px', fontWeight: 500, color: customerData.active ? 'var(--accent-green)' : 'var(--text-muted)' }}>
                                {customerData.active ? 'Habilitado' : 'Desabilitado'}
                            </span>
                            <button
                                type="button"
                                onClick={() => setCustomerData(prev => ({ ...prev, active: !prev.active, status: !prev.active ? 'Ativo' : 'Inativo' }))}
                                style={{
                                    width: '36px',
                                    height: '20px',
                                    borderRadius: '10px',
                                    background: customerData.active ? 'var(--accent-green)' : 'rgba(255,255,255,0.1)',
                                    border: 'none',
                                    position: 'relative',
                                    cursor: 'pointer',
                                    transition: 'all 0.3s ease'
                                }}
                            >
                                <div style={{
                                    width: '14px',
                                    height: '14px',
                                    borderRadius: '50%',
                                    background: 'white',
                                    position: 'absolute',
                                    top: '3px',
                                    left: customerData.active ? '19px' : '3px',
                                    transition: 'all 0.3s ease'
                                }} />
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={handleSave}
                            className="btn-add-product"
                            disabled={isSaving}
                            style={{
                                height: '40px',
                                padding: '0 1.5rem',
                                opacity: isSaving ? 0.6 : 1,
                                cursor: isSaving ? 'not-allowed' : 'pointer',
                                transition: 'all 0.2s ease'
                            }}
                        >
                            <Save size={18} /> {isSaving ? 'Salvando...' : 'Salvar Alterações'}
                        </button>
                    </div>
                </>,
                document.getElementById('app-footer-container')!
            ) : null}
        </AppLayout>
    );
}
