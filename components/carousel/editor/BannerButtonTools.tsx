'use client';

import React from 'react';
import { Plus, Trash2, MousePointer } from 'lucide-react';
import { BannerElement } from '@/lib/types/bannerEditor';

interface BannerButtonToolsProps {
    elements: BannerElement[];
    selectedId?: string | null;
    onAddButton: () => void;
    onUpdateElement: (id: string, updated: Partial<BannerElement>) => void;
    onRemoveElement: (id: string) => void;
    onSelectElement: (id: string | null) => void;
}

export const BannerButtonTools: React.FC<BannerButtonToolsProps> = ({
    elements,
    selectedId,
    onAddButton,
    onUpdateElement,
    onRemoveElement,
    onSelectElement
}) => {
    const buttons = elements.filter(el => el.type === 'button');
    const selectedBtn = buttons.find(b => b.id === selectedId);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1rem', background: 'var(--card-bg, #18181b)', borderRadius: '12px', border: '1px solid var(--border, rgba(255, 255, 255, 0.08))' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', textTransform: 'uppercase' }}>
                    BOTÕES VISÍVEIS ({buttons.length})
                </span>
                <button
                    type="button"
                    onClick={onAddButton}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', height: '38px', padding: '0 14px', borderRadius: '8px', backgroundColor: '#f97316', color: '#ffffff', border: 'none', fontWeight: 600, fontSize: '12.5px', cursor: 'pointer' }}
                >
                    <Plus size={15} /> Adicionar Botão
                </button>
            </div>

            {buttons.length === 0 ? (
                <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px', borderRadius: '8px', backgroundColor: 'rgba(255, 255, 255, 0.02)' }}>
                    Nenhum botão visível adicionado. Clique no botão acima para criar.
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '4px' }}>
                        {buttons.map((btn, idx) => (
                            <button
                                key={btn.id}
                                type="button"
                                onClick={() => onSelectElement(btn.id)}
                                style={{
                                    height: '34px',
                                    padding: '0 12px',
                                    borderRadius: '8px',
                                    border: 'none',
                                    backgroundColor: selectedId === btn.id ? 'rgba(249, 115, 22, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                                    color: selectedId === btn.id ? '#f97316' : 'var(--text-primary)',
                                    fontWeight: 600,
                                    fontSize: '12px',
                                    cursor: 'pointer'
                                }}
                            >
                                Botão #{idx + 1}: {btn.label || 'Sem rótulo'}
                            </button>
                        ))}
                    </div>

                    {selectedBtn && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', padding: '0.85rem', backgroundColor: 'rgba(255, 255, 255, 0.02)', borderRadius: '8px', border: '1px solid var(--border)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '12px', fontWeight: 600 }}>Editar Botão Selecionado</span>
                                <button type="button" onClick={() => onRemoveElement(selectedBtn.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 600 }}>
                                    <Trash2 size={14} /> Remover
                                </button>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                                <div>
                                    <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>Rótulo do Botão</label>
                                    <input
                                        type="text"
                                        value={selectedBtn.label || ''}
                                        onChange={(e) => onUpdateElement(selectedBtn.id, { label: e.target.value })}
                                        className="search-input-field"
                                        style={{ height: '38px', margin: 0, fontSize: '13px' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>Link / Destino CTA</label>
                                    <input
                                        type="text"
                                        value={selectedBtn.url || ''}
                                        onChange={(e) => onUpdateElement(selectedBtn.id, { url: e.target.value })}
                                        placeholder="/produtos"
                                        className="search-input-field"
                                        style={{ height: '38px', margin: 0, fontSize: '13px' }}
                                    />
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem' }}>
                                <div>
                                    <label style={{ fontSize: '11px', fontWeight: 600 }}>Pos X (%)</label>
                                    <input type="number" min="0" max="100" value={selectedBtn.x} onChange={(e) => onUpdateElement(selectedBtn.id, { x: Number(e.target.value) })} className="search-input-field" style={{ height: '38px', margin: 0, fontSize: '12px' }} />
                                </div>
                                <div>
                                    <label style={{ fontSize: '11px', fontWeight: 600 }}>Pos Y (%)</label>
                                    <input type="number" min="0" max="100" value={selectedBtn.y} onChange={(e) => onUpdateElement(selectedBtn.id, { y: Number(e.target.value) })} className="search-input-field" style={{ height: '38px', margin: 0, fontSize: '12px' }} />
                                </div>
                                <div>
                                    <label style={{ fontSize: '11px', fontWeight: 600 }}>Largura (%)</label>
                                    <input type="number" min="5" max="100" value={selectedBtn.width} onChange={(e) => onUpdateElement(selectedBtn.id, { width: Number(e.target.value) })} className="search-input-field" style={{ height: '38px', margin: 0, fontSize: '12px' }} />
                                </div>
                                <div>
                                    <label style={{ fontSize: '11px', fontWeight: 600 }}>Altura (%)</label>
                                    <input type="number" min="5" max="50" value={selectedBtn.height} onChange={(e) => onUpdateElement(selectedBtn.id, { height: Number(e.target.value) })} className="search-input-field" style={{ height: '38px', margin: 0, fontSize: '12px' }} />
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
