"use client";

import React, { useState, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
    ChevronLeft,
    Save,
    Upload,
    X,
    Image as ImageIcon,
    Settings,
    Globe,
    Mail,
    Pencil
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { CustomDropdown } from '@/components/ui/CustomDropdown';
import { initialBrands } from '@/lib/data';

export default function EditBrandClientPage() {
    const router = useRouter();
    const params = useParams();
    const brandId = params.id as string;
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [brandData, setBrandData] = useState(() => {
        const brand = initialBrands.find(b => b.id === brandId);
        return {
            name: brand?.name || '',
            description: brand?.description || '',
            status: (brand?.status as 'Ativo' | 'Inativo') || 'Ativo',
            website: brand?.website || '',
            contactEmail: brand?.contactEmail || '',
            active: brand?.status === 'Ativo'
        };
    });

    const [logoPreview, setLogoPreview] = useState<string | null>(() => {
        const brand = initialBrands.find(b => b.id === brandId);
        return brand?.logo || null;
    });
    const [isSaving, setIsSaving] = useState(false);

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
                alert('Por favor, selecione apenas arquivos PNG ou SVG.');
            }
        }
    };

    const handleSave = async () => {
        if (!brandData.name) {
            alert('O nome da marca é obrigatório.');
            return;
        }

        setIsSaving(true);
        // Simulate API call
        setTimeout(() => {
            setIsSaving(false);
            router.push('/brands');
        }, 1000);
    };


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
                                    {brandData.name || 'Editar Marca'}
                                </h1>
                                <span style={{
                                    backgroundColor: brandData.status === 'Ativo' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(102, 102, 102, 0.1)',
                                    color: brandData.status === 'Ativo' ? 'var(--accent-green)' : 'var(--text-muted)',
                                    padding: '2px 8px',
                                    borderRadius: '12px',
                                    fontSize: '11px',
                                    fontWeight: 700
                                }}>
                                    {brandData.status}
                                </span>
                            </div>
                            <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
                                {brandData.website || 'Editando informações da marca parceira'}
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
                            <span style={{ fontSize: '12px', fontWeight: 600, color: brandData.active ? 'var(--accent-green)' : 'var(--text-muted)' }}>
                                {brandData.active ? 'Ativo' : 'Inativo'}
                            </span>
                            <button
                                onClick={() => setBrandData(prev => ({ ...prev, active: !prev.active, status: !prev.active ? 'Ativo' : 'Inativo' }))}
                                style={{
                                    width: '36px',
                                    height: '20px',
                                    borderRadius: '10px',
                                    background: brandData.active ? 'var(--accent-green)' : 'var(--border)',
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
                                    left: brandData.active ? '19px' : '3px',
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
                            onChange={handleLogoChange}
                            accept=".png,.svg"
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
                            {logoPreview ? (
                                <img src={logoPreview} alt="Logo Preview" style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '8px' }} />
                            ) : (
                                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                    <ImageIcon size={24} />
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
                            value={brandData.status}
                            onChange={(val) => setBrandData(prev => ({ ...prev, status: val as 'Ativo' | 'Inativo', active: val === 'Ativo' }))}
                            options={[
                                { label: 'Ativo', value: 'Ativo' },
                                { label: 'Inativo', value: 'Inativo' }
                            ]}
                        />
                    </div>

                    <div style={{ flex: 1, display: 'flex', gap: '1.5rem' }}>
                        <div style={{ flex: 1 }}>
                            <label className="label" style={{ display: 'block', marginBottom: '0.75rem' }}>Website</label>
                            <div style={{ position: 'relative' }}>
                                <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                                    <Globe size={14} />
                                </div>
                                <input
                                    className="input"
                                    value={brandData.website}
                                    onChange={(e) => setBrandData(prev => ({ ...prev, website: e.target.value }))}
                                    placeholder="https://www.marca.com"
                                    style={{ width: '100%', paddingLeft: '36px', background: 'transparent', borderRadius: 'var(--radius)' }}
                                />
                            </div>
                        </div>
                        <div style={{ flex: 1 }}>
                            <label className="label" style={{ display: 'block', marginBottom: '0.75rem' }}>E-mail de Contato</label>
                            <div style={{ position: 'relative' }}>
                                <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                                    <Mail size={14} />
                                </div>
                                <input
                                    className="input"
                                    type="email"
                                    value={brandData.contactEmail}
                                    onChange={(e) => setBrandData(prev => ({ ...prev, contactEmail: e.target.value }))}
                                    placeholder="contato@marca.com"
                                    style={{ width: '100%', paddingLeft: '36px', background: 'transparent', borderRadius: 'var(--radius)' }}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="animate-fade-in">
                    <div className="card" style={{ padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                            <div style={{ color: 'var(--text-muted)' }}><Settings size={20} /></div>
                            <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Informações da Marca</h3>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                            <div>
                                <label className="label">Nome da Marca <span style={{ color: 'var(--accent-red)' }}>*</span></label>
                                <input
                                    className="input"
                                    value={brandData.name}
                                    onChange={(e) => setBrandData(prev => ({ ...prev, name: e.target.value }))}
                                    placeholder="Digite o nome da marca..."
                                    style={{ width: '100%' }}
                                />
                            </div>

                            <div>
                                <label className="label">Descrição</label>
                                <textarea
                                    className="input"
                                    value={brandData.description}
                                    onChange={(e) => setBrandData(prev => ({ ...prev, description: e.target.value }))}
                                    placeholder="Descreva a história, valores ou principais categorias desta marca..."
                                    style={{ width: '100%', minHeight: '150px', resize: 'vertical' }}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
