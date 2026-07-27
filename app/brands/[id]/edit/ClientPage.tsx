"use client";

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useRouter, useParams } from 'next/navigation';
import {
    Save,
    ImageIcon,
    Settings,
    Globe,
    Mail,
    Pencil,
    Tag
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { brandService } from '@/lib/services/brandService';
import { ToastContainer, ToastMessage, ToastType } from '@/components/ui/Toast';

export default function EditBrandClientPage() {
    const router = useRouter();
    const params = useParams();
    const brandId = params.id as string;
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [mounted, setMounted] = useState(false);

    const [activeTab, setActiveTab] = useState<'info' | 'contato'>('info');

    // Tab refs for animated orange indicator
    const infoTabRef = useRef<HTMLButtonElement>(null);
    const contatoTabRef = useRef<HTMLButtonElement>(null);
    const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });

    const [brandData, setBrandData] = useState({
        name: '',
        description: '',
        status: 'Ativo' as 'Ativo' | 'Inativo',
        website: '',
        contactEmail: ''
    });

    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [isHovered, setIsHovered] = useState(false);

    // Toast Notifications
    const [toasts, setToasts] = useState<ToastMessage[]>([]);
    const showToast = (message: string, type: ToastType = 'success') => {
        const id = Math.random().toString(36).substring(2, 9);
        setToasts(prev => [...prev, { id, message, type }]);
    };
    const removeToast = (id: string) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    };

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        let targetBtn = activeTab === 'info' ? infoTabRef.current : contatoTabRef.current;
        if (targetBtn) {
            setIndicatorStyle({
                left: targetBtn.offsetLeft,
                width: targetBtn.offsetWidth
            });
        }
    }, [activeTab]);

    useEffect(() => {
        async function fetchBrand() {
            try {
                const brand = await brandService.getById(brandId);
                if (brand) {
                    setBrandData({
                        name: brand.name,
                        description: brand.description || '',
                        status: brand.status as 'Ativo' | 'Inativo',
                        website: brand.website || '',
                        contactEmail: brand.contactEmail || ''
                    });
                    setLogoPreview(brand.logo || null);

                    window.dispatchEvent(new CustomEvent('set-header-title', {
                        detail: {
                            title: `Editar ${brand.name}`,
                            logo: brand.logo
                        }
                    }));
                }
            } catch (err) {
                console.error('Error fetching brand:', err);
            }
        }
        if (brandId) fetchBrand();
    }, [brandId]);

    const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.type === 'image/png' || file.type === 'image/svg+xml') {
                const reader = new FileReader();
                reader.onloadend = () => {
                    setLogoPreview(reader.result as string);
                };
                reader.readAsDataURL(file);
            } else {
                showToast('Por favor, selecione apenas arquivos PNG ou SVG.', 'error');
            }
        }
    };

    const handleSave = async () => {
        if (!brandData.name.trim()) {
            showToast('O nome da marca é obrigatório.', 'error');
            setActiveTab('info');
            return;
        }

        setIsSaving(true);
        try {
            await brandService.update(brandId, {
                name: brandData.name,
                description: brandData.description,
                status: brandData.status,
                website: brandData.website,
                contactEmail: brandData.contactEmail,
                logo: logoPreview || undefined
            });
            showToast('Marca atualizada com sucesso!', 'success');
            setTimeout(() => {
                router.push('/brands');
            }, 600);
        } catch (error: any) {
            console.error('Error updating brand:', error);
            showToast(`Erro ao atualizar marca: ${error.message || 'Falha de comunicação'}`, 'error');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <AppLayout>
            <div className="product-details-page" style={{ padding: '1.25rem 1.75rem' }}>
                <ToastContainer toasts={toasts} onRemove={removeToast} />

                {/* Top Brand Summary Card (Igual Novo Produto) */}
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
                            onChange={handleLogoChange}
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
                            {logoPreview ? (
                                <img src={logoPreview} alt="Logo Preview" style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '4px' }} />
                            ) : (
                                <Tag size={24} color="var(--text-muted)" />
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
                            {brandData.name || 'Editar Marca'}
                        </h2>
                        <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                            {brandData.description || 'Altere os dados da marca e salve as alterações'}
                        </p>
                    </div>

                    <div style={{ display: 'flex', gap: '2rem' }}>
                        <div>
                            <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>STATUS DA MARCA</p>
                            <span style={{
                                backgroundColor: brandData.status === 'Ativo' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(255,255,255,0.05)',
                                color: brandData.status === 'Ativo' ? 'var(--accent-green)' : 'var(--text-muted)',
                                padding: '2px 8px',
                                borderRadius: '12px',
                                fontSize: '11px',
                                fontWeight: 700
                            }}>
                                {brandData.status.toUpperCase()}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Tab Selector on Left */}
                <div style={{
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '1.5rem',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
                    paddingBottom: '6px'
                }}>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <button
                            ref={infoTabRef}
                            onClick={() => setActiveTab('info')}
                            style={{
                                background: 'none',
                                border: 'none',
                                padding: '0.6rem 1rem',
                                fontSize: '13.5px',
                                fontWeight: activeTab === 'info' ? 500 : 400,
                                color: activeTab === 'info' ? '#ffffff' : 'var(--text-muted)',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                transition: 'color 0.2s'
                            }}
                        >
                            <Settings size={16} /> Informações Principais
                        </button>

                        <button
                            ref={contatoTabRef}
                            onClick={() => setActiveTab('contato')}
                            style={{
                                background: 'none',
                                border: 'none',
                                padding: '0.6rem 1rem',
                                fontSize: '13.5px',
                                fontWeight: activeTab === 'contato' ? 500 : 400,
                                color: activeTab === 'contato' ? '#ffffff' : 'var(--text-muted)',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                transition: 'color 0.2s'
                            }}
                        >
                            <Globe size={16} /> Contato & Web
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

                {/* Tab Content */}
                <div>
                    {activeTab === 'info' && (
                        <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2rem', alignItems: 'start' }}>
                            {/* Left Column: Information Form */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                <div>
                                    <label className="label" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '13px', fontWeight: 500 }}>
                                        Nome da Marca <span style={{ color: 'var(--accent-red)' }}>*</span>
                                    </label>
                                    <input
                                        className="input"
                                        value={brandData.name}
                                        onChange={(e) => setBrandData(prev => ({ ...prev, name: e.target.value }))}
                                        placeholder="Ex: Natura, Eudora, O Boticário..."
                                        style={{ width: '100%', height: '42px', borderRadius: '10px' }}
                                    />
                                </div>

                                <div>
                                    <label className="label" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '13px', fontWeight: 500 }}>
                                        Descrição / História da Marca
                                    </label>
                                    <textarea
                                        className="input"
                                        rows={5}
                                        value={brandData.description}
                                        onChange={(e) => setBrandData(prev => ({ ...prev, description: e.target.value }))}
                                        placeholder="Escreva uma breve apresentação da marca ou conceito..."
                                        style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '10px', resize: 'vertical' }}
                                    />
                                </div>
                            </div>

                            {/* Right Column: Logo Upload */}
                            <div>
                                <label className="label" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '13px', fontWeight: 500 }}>
                                    Logo da Marca (Vetor PNG/SVG sem fundo)
                                </label>
                                <div
                                    onMouseEnter={() => setIsHovered(true)}
                                    onMouseLeave={() => setIsHovered(false)}
                                    onClick={() => fileInputRef.current?.click()}
                                    style={{
                                        border: logoPreview ? '1px solid var(--border)' : '2px dashed var(--border)',
                                        borderRadius: '16px',
                                        padding: '2.5rem 1.5rem',
                                        textAlign: 'center',
                                        cursor: 'pointer',
                                        backgroundColor: isHovered ? 'rgba(255, 255, 255, 0.02)' : 'rgba(255, 255, 255, 0.01)',
                                        transition: 'all 0.2s ease',
                                        position: 'relative',
                                        overflow: 'hidden',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        minHeight: '220px'
                                    }}
                                >
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        onChange={handleLogoChange}
                                        accept="image/png, image/svg+xml"
                                        style={{ display: 'none' }}
                                    />

                                    {logoPreview ? (
                                        <div style={{ position: 'relative', width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                            <img
                                                src={logoPreview}
                                                alt="Logo preview"
                                                style={{ maxHeight: '120px', maxWidth: '80%', objectFit: 'contain', marginBottom: '1rem' }}
                                            />
                                            <div style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '6px',
                                                fontSize: '12px',
                                                color: '#f97316',
                                                fontWeight: 500
                                            }}>
                                                <Pencil size={14} /> Alterar imagem da logo
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <div style={{
                                                width: '56px',
                                                height: '56px',
                                                borderRadius: '50%',
                                                backgroundColor: 'rgba(249, 115, 22, 0.1)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                marginBottom: '1rem'
                                            }}>
                                                <ImageIcon size={26} color="#f97316" />
                                            </div>
                                            <p style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
                                                Clique para enviar a logo
                                            </p>
                                            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                                                Formatos suportados: PNG com fundo transparente ou SVG
                                            </p>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'contato' && (
                        <div className="animate-fade-in">
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                                <div>
                                    <label className="label" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '13px', fontWeight: 500 }}>
                                        Website Oficial
                                    </label>
                                    <div style={{ position: 'relative' }}>
                                        <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                                            <Globe size={16} />
                                        </div>
                                        <input
                                            className="input"
                                            value={brandData.website}
                                            onChange={(e) => setBrandData(prev => ({ ...prev, website: e.target.value }))}
                                            placeholder="https://www.marca.com.br"
                                            style={{ width: '100%', paddingLeft: '38px', height: '42px', borderRadius: '10px' }}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="label" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '13px', fontWeight: 500 }}>
                                        E-mail Comercial / Suporte
                                    </label>
                                    <div style={{ position: 'relative' }}>
                                        <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                                            <Mail size={16} />
                                        </div>
                                        <input
                                            className="input"
                                            type="email"
                                            value={brandData.contactEmail}
                                            onChange={(e) => setBrandData(prev => ({ ...prev, contactEmail: e.target.value }))}
                                            placeholder="contato@marca.com.br"
                                            style={{ width: '100%', paddingLeft: '38px', height: '42px', borderRadius: '10px' }}
                                        />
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
                            <span style={{ fontSize: '12.5px', fontWeight: 500, color: brandData.status === 'Ativo' ? 'var(--accent-green)' : 'var(--text-muted)' }}>
                                {brandData.status === 'Ativo' ? 'Habilitado' : 'Desabilitado'}
                            </span>
                            <button
                                type="button"
                                onClick={() => setBrandData(prev => ({ ...prev, status: prev.status === 'Ativo' ? 'Inativo' : 'Ativo' }))}
                                style={{
                                    width: '36px',
                                    height: '20px',
                                    borderRadius: '10px',
                                    background: brandData.status === 'Ativo' ? 'var(--accent-green)' : 'rgba(255,255,255,0.1)',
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
                                    left: brandData.status === 'Ativo' ? '19px' : '3px',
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
                            <Save size={18} /> {isSaving ? 'Salvando...' : 'Salvar Marca'}
                        </button>
                    </div>
                </>,
                document.getElementById('app-footer-container')!
            ) : null}
        </AppLayout>
    );
}
