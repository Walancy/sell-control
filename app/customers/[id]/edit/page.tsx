"use client";

import React, { useState, useRef, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
    ChevronLeft,
    Save,
    User,
    Mail,
    Phone,
    FileText,
    MapPin,
    Settings,
    Pencil,
    Image as ImageIcon,
    CreditCard
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { CustomDropdown } from '@/components/ui/CustomDropdown';
import { customerService } from '@/lib/services/customerService';
import { maskCNPJ, maskCPF, maskPhone, maskZipCode } from '@/lib/utils/masks';
import { LoadingBar } from '@/components/ui/LoadingBar';

export default function EditCustomerPage() {
    const router = useRouter();
    const params = useParams();
    const customerId = params.id as string;
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [activeTab, setActiveTab] = useState<'dados' | 'endereco'>('dados');
    const [isLoading, setIsLoading] = useState(true);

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

    useEffect(() => {
        loadCustomerData();
    }, [customerId]);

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
            }
        } catch (error) {
            console.error('Error loading customer:', error);
            alert('Erro ao carregar dados do cliente.');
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
            alert('Nome e E-mail são obrigatórios.');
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
            alert('Erro ao atualizar cliente.');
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
            <div className="animate-fade-in">
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
                    <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                        <button
                            onClick={() => router.back()}
                            style={{
                                background: 'transparent',
                                border: 'none',
                                color: 'var(--text-muted)',
                                cursor: 'pointer',
                                padding: '4px'
                            }}
                        >
                            <ChevronLeft size={24} />
                        </button>
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
                                <h1 style={{ fontSize: '28px', fontWeight: 700, letterSpacing: '-0.02em' }}>
                                    Editar Cliente
                                </h1>
                                <span style={{
                                    backgroundColor: 'rgba(102, 102, 102, 0.1)',
                                    color: 'var(--text-muted)',
                                    padding: '2px 8px',
                                    borderRadius: '12px',
                                    fontSize: '11px',
                                    fontWeight: 700
                                }}>
                                    {customerData.status}
                                </span>
                            </div>
                            <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
                                {customerData.name}
                            </p>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            background: 'rgba(255,255,255,0.03)',
                            padding: '6px 12px',
                            borderRadius: '20px',
                            border: '1px solid var(--border)',
                            marginRight: '0.5rem'
                        }}>
                            <span style={{ fontSize: '12px', fontWeight: 600, color: customerData.active ? 'var(--accent-green)' : 'var(--text-muted)' }}>
                                {customerData.active ? 'Ativo' : 'Inativo'}
                            </span>
                            <button
                                onClick={() => setCustomerData(prev => ({ ...prev, active: !prev.active, status: !prev.active ? 'Ativo' : 'Inativo' }))}
                                style={{
                                    width: '36px',
                                    height: '20px',
                                    borderRadius: '10px',
                                    background: customerData.active ? 'var(--accent-green)' : 'var(--border)',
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
                            className="btn-add-product"
                            style={{ padding: '0.625rem 1.25rem', fontSize: '14px' }}
                            onClick={handleSave}
                            disabled={isSaving}
                        >
                            <Save size={18} /> {isSaving ? 'Salvando...' : 'Salvar Alterações'}
                        </button>
                    </div>
                </div>

                {/* Status Bar Card */}
                <div className="card" style={{
                    backgroundColor: 'var(--card-bg)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '1rem 1.5rem',
                    marginBottom: '2rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '2rem'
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
                                border: '1px solid var(--border)',
                                cursor: 'pointer',
                                position: 'relative',
                                backgroundColor: 'rgba(255,255,255,0.02)'
                            }}
                        >
                            {avatarPreview ? (
                                <img src={avatarPreview} alt="Avatar Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                    <User size={24} />
                                </div>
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
                        <style jsx>{`
                            div:hover .image-hover-overlay {
                                opacity: 1 !important;
                            }
                        `}</style>
                    </div>

                    <div style={{ flex: '0 0 180px' }}>
                        <CustomDropdown
                            label="Status"
                            value={customerData.status}
                            onChange={(val) => setCustomerData(prev => ({ ...prev, status: val as any, active: val === 'Ativo' }))}
                            options={[
                                { label: 'Ativo', value: 'Ativo' },
                                { label: 'Inativo', value: 'Inativo' }
                            ]}
                        />
                    </div>

                    <div style={{ flex: 1, display: 'flex', gap: '1.5rem' }}>
                        <div style={{ flex: 1 }}>
                            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>TIPO DE PESSOA</p>
                            <p style={{ fontSize: '14px', fontWeight: 700 }}>{customerData.type === 'PF' ? 'Pessoa Física' : 'Pessoa Jurídica'}</p>
                        </div>
                        <div style={{ flex: 1 }}>
                            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>DOCUMENTO</p>
                            <p style={{ fontSize: '14px', fontWeight: 700 }}>{customerData.document || 'Não informado'}</p>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="tabs" style={{ display: 'flex', gap: '2.5rem', borderBottom: '1px solid var(--border)', marginBottom: '2.5rem' }}>
                    <button onClick={() => setActiveTab('dados')} className={`tab-button ${activeTab === 'dados' ? 'active' : ''}`} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <User size={18} /> Dados Cadastrais
                    </button>
                    <button onClick={() => setActiveTab('endereco')} className={`tab-button ${activeTab === 'endereco' ? 'active' : ''}`} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <MapPin size={18} /> Endereço
                    </button>
                </div>

                {/* Tab Content */}
                <div className="tab-content">
                    {activeTab === 'dados' && (
                        <div className="animate-fade-in">
                            <div className="card" style={{ padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                                    <div style={{ color: 'var(--text-muted)' }}><User size={20} /></div>
                                    <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Informações Pessoais</h3>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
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
                        </div>
                    )}

                    {activeTab === 'endereco' && (
                        <div className="animate-fade-in">
                            <div className="card" style={{ padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                                    <div style={{ color: 'var(--text-muted)' }}><MapPin size={20} /></div>
                                    <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Endereço de Entrega</h3>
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
        </AppLayout>
    );
}
