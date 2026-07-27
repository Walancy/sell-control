'use client';

import React from 'react';
import { Plus, Trash2, EyeOff } from 'lucide-react';
import { BannerElement } from '@/lib/types/bannerEditor';

interface BannerHotspotToolsProps {
    elements: BannerElement[];
    selectedId?: string | null;
    onAddHotspot: () => void;
    onUpdateElement: (id: string, updated: Partial<BannerElement>) => void;
    onRemoveElement: (id: string) => void;
    onSelectElement: (id: string | null) => void;
}

export const BannerHotspotTools: React.FC<BannerHotspotToolsProps> = ({
    elements,
    selectedId,
    onAddHotspot,
    onUpdateElement,
    onRemoveElement,
    onSelectElement
}) => {
    const hotspots = elements.filter(el => el.type === 'hotspot');
    const selectedHotspot = hotspots.find(h => h.id === selectedId);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1rem', background: 'var(--card-bg, #18181b)', borderRadius: '12px', border: '1px solid var(--border, rgba(255, 255, 255, 0.08))' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <span style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', textTransform: 'uppercase' }}>
                        BOTÃO INVISÍVEL (REGIÃO DE CLIQUE / HOTSPOT)
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        Área de clique transparente posicionável sobre qualquer parte da imagem
                    </span>
                </div>
                <button
                    type="button"
                    onClick={onAddHotspot}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', height: '38px', padding: '0 14px', borderRadius: '8px', backgroundColor: 'rgba(249, 115, 22, 0.15)', color: '#f97316', border: 'none', fontWeight: 600, fontSize: '12.5px', cursor: 'pointer' }}
                >
                    <Plus size={15} /> Adicionar Região de Clique
                </button>
            </div>

            {hotspots.length === 0 ? (
                <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px', borderRadius: '8px', backgroundColor: 'rgba(255, 255, 255, 0.02)' }}>
                    Nenhuma região de clique invisível adicionada.
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '4px' }}>
                        {hotspots.map((h, idx) => (
                            <button
                                key={h.id}
                                type="button"
                                onClick={() => onSelectElement(h.id)}
                                style={{
                                    height: '34px',
                                    padding: '0 12px',
                                    borderRadius: '8px',
                                    border: 'none',
                                    backgroundColor: selectedId === h.id ? 'rgba(249, 115, 22, 0.25)' : 'rgba(255, 255, 255, 0.05)',
                                    color: selectedId === h.id ? '#f97316' : 'var(--text-primary)',
                                    fontWeight: 600,
                                    fontSize: '12px',
                                    cursor: 'pointer'
                                }}
                            >
                                🔗 Hotspot #{idx + 1}
                            </button>
                        ))}
                    </div>

                    {selectedHotspot && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', padding: '0.85rem', backgroundColor: 'rgba(255, 255, 255, 0.02)', borderRadius: '8px', border: '1px solid var(--border)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '12px', fontWeight: 600 }}>Editar Região de Clique Selecionada</span>
                                <button type="button" onClick={() => onRemoveElement(selectedHotspot.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 600 }}>
                                    <Trash2 size={14} /> Remover
                                </button>
                            </div>

                            <div>
                                <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>Link de Destino CTA</label>
                                <input
                                    type="text"
                                    value={selectedHotspot.url || ''}
                                    onChange={(e) => onUpdateElement(selectedHotspot.id, { url: e.target.value })}
                                    placeholder="https://exemplo.com/produto-especial"
                                    className="search-input-field"
                                    style={{ height: '38px', margin: 0, fontSize: '13px' }}
                                />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem' }}>
                                <div>
                                    <label style={{ fontSize: '11px', fontWeight: 600 }}>Pos X (%)</label>
                                    <input type="number" min="0" max="100" value={selectedHotspot.x} onChange={(e) => onUpdateElement(selectedHotspot.id, { x: Number(e.target.value) })} className="search-input-field" style={{ height: '38px', margin: 0, fontSize: '12px' }} />
                                </div>
                                <div>
                                    <label style={{ fontSize: '11px', fontWeight: 600 }}>Pos Y (%)</label>
                                    <input type="number" min="0" max="100" value={selectedHotspot.y} onChange={(e) => onUpdateElement(selectedHotspot.id, { y: Number(e.target.value) })} className="search-input-field" style={{ height: '38px', margin: 0, fontSize: '12px' }} />
                                </div>
                                <div>
                                    <label style={{ fontSize: '11px', fontWeight: 600 }}>Largura (%)</label>
                                    <input type="number" min="5" max="100" value={selectedHotspot.width} onChange={(e) => onUpdateElement(selectedHotspot.id, { width: Number(e.target.value) })} className="search-input-field" style={{ height: '38px', margin: 0, fontSize: '12px' }} />
                                </div>
                                <div>
                                    <label style={{ fontSize: '11px', fontWeight: 600 }}>Altura (%)</label>
                                    <input type="number" min="5" max="100" value={selectedHotspot.height} onChange={(e) => onUpdateElement(selectedHotspot.id, { height: Number(e.target.value) })} className="search-input-field" style={{ height: '38px', margin: 0, fontSize: '12px' }} />
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
