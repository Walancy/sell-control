"use client";

import React from 'react';
import { X, Save, Eye, EyeOff } from 'lucide-react';
import { Recommendation, CatalogProduct } from './types';
import { RecommendationModalImage } from './RecommendationModalImage';
import { RecommendationModalProcedures } from './RecommendationModalProcedures';
import { RecommendationModalProducts } from './RecommendationModalProducts';

interface RecommendationModalProps {
    isOpen: boolean;
    onClose: () => void;
    editingItem: Partial<Recommendation>;
    setEditingItem: React.Dispatch<React.SetStateAction<Partial<Recommendation>>>;
    onSave: (e: React.FormEvent) => void;
    catalogProducts: CatalogProduct[];
    saving?: boolean;
}

export const RecommendationModal: React.FC<RecommendationModalProps> = ({
    isOpen,
    onClose,
    editingItem,
    setEditingItem,
    onSave,
    catalogProducts,
    saving = false
}) => {
    if (!isOpen) return null;

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            backgroundColor: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.25rem'
        }}>
            <div style={{
                backgroundColor: 'var(--card-bg)',
                border: '1px solid var(--border)',
                borderRadius: '16px',
                width: '100%',
                maxWidth: '920px',
                maxHeight: '90vh',
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 380px) 1fr',
                overflow: 'hidden',
                position: 'relative'
            }}>
                {/* Close Button */}
                <button
                    type="button"
                    onClick={onClose}
                    style={{
                        position: 'absolute',
                        top: '14px',
                        right: '14px',
                        zIndex: 20,
                        backgroundColor: 'rgba(255, 255, 255, 0.1)',
                        border: 'none',
                        borderRadius: '50%',
                        width: '32px',
                        height: '32px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--text-primary)',
                        cursor: 'pointer'
                    }}
                >
                    <X size={16} />
                </button>

                {/* Left Side: Image */}
                <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: 0, overflow: 'hidden', borderRight: '1px solid var(--border)' }}>
                    <RecommendationModalImage
                        editingItem={editingItem}
                        setEditingItem={setEditingItem}
                    />
                </div>

                {/* Right Side: Form */}
                <form onSubmit={onSave} style={{ padding: '1.25rem', minHeight: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                        <div style={{ marginBottom: '1rem', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem' }}>
                            <div style={{ flex: 1 }}>
                                <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '4px' }}>
                                    Título da Recomendação
                                </label>
                                <input
                                    type="text"
                                    value={editingItem.title || ''}
                                    onChange={(e) => setEditingItem(prev => ({ ...prev, title: e.target.value }))}
                                    placeholder="ex: Loiro recém descolorido"
                                    style={{
                                        width: '100%',
                                        fontSize: '1.15rem',
                                        fontWeight: 600,
                                        color: 'var(--text-primary)',
                                        backgroundColor: 'transparent',
                                        border: 'none',
                                        borderBottom: '1px solid var(--border)',
                                        padding: '4px 0 6px 0',
                                        outline: 'none'
                                    }}
                                    required
                                />
                            </div>

                            <button
                                type="button"
                                onClick={() => setEditingItem(prev => ({ ...prev, is_active: !prev.is_active }))}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    padding: '6px 12px',
                                    borderRadius: '16px',
                                    border: 'none',
                                    fontSize: '11.5px',
                                    fontWeight: 600,
                                    backgroundColor: editingItem.is_active ? 'rgba(34, 197, 94, 0.15)' : 'rgba(107, 114, 128, 0.15)',
                                    color: editingItem.is_active ? '#22c55e' : 'var(--text-muted)',
                                    cursor: 'pointer',
                                    marginTop: '16px',
                                    whiteSpace: 'nowrap'
                                }}
                            >
                                {editingItem.is_active ? <Eye size={14} /> : <EyeOff size={14} />}
                                {editingItem.is_active ? 'Visível' : 'Oculto'}
                            </button>
                        </div>

                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '4px' }}>
                                Descrição Resumida
                            </label>
                            <textarea
                                value={editingItem.description || ''}
                                onChange={(e) => setEditingItem(prev => ({ ...prev, description: e.target.value }))}
                                placeholder="Cuidados especiais para manter o tom vibrante..."
                                rows={2}
                                style={{
                                    width: '100%',
                                    fontSize: '12.5px',
                                    color: 'var(--text-primary)',
                                    backgroundColor: 'var(--card-bg)',
                                    border: '1px solid var(--border)',
                                    borderRadius: '10px',
                                    padding: '8px 10px',
                                    outline: 'none',
                                    resize: 'none'
                                }}
                            />
                        </div>

                        <RecommendationModalProcedures
                            editingItem={editingItem}
                            setEditingItem={setEditingItem}
                        />

                        <RecommendationModalProducts
                            editingItem={editingItem}
                            setEditingItem={setEditingItem}
                            catalogProducts={catalogProducts}
                        />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.25rem', paddingTop: '0.85rem', borderTop: '1px solid var(--border)' }}>
                        <button
                            type="button"
                            onClick={onClose}
                            style={{
                                height: '42px',
                                padding: '0 16px',
                                borderRadius: '10px',
                                border: '1px solid var(--border)',
                                backgroundColor: 'transparent',
                                color: 'var(--text-primary)',
                                fontSize: '13px',
                                fontWeight: 500,
                                cursor: 'pointer'
                            }}
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            style={{
                                height: '42px',
                                padding: '0 20px',
                                borderRadius: '10px',
                                border: 'none',
                                backgroundColor: '#f97316',
                                color: '#ffffff',
                                fontSize: '13px',
                                fontWeight: 600,
                                cursor: saving ? 'not-allowed' : 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px'
                            }}
                        >
                            <Save size={16} /> {saving ? 'Salvando...' : 'Salvar Alterações'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
