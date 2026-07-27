'use client';

import React from 'react';
import { BannerElement, BannerConfig, HeroSlideData } from '@/lib/types/bannerEditor';
import { Trash2, Move, RotateCw, ZoomIn, Link as LinkIcon, Sparkles } from 'lucide-react';

interface FigmaPropertiesPanelProps {
    slide: HeroSlideData;
    selectedElement?: BannerElement | null;
    onUpdateConfig: (config: BannerConfig) => void;
    onUpdateElement: (id: string, updated: Partial<BannerElement>) => void;
    onDeleteElement: (id: string) => void;
}

export const FigmaPropertiesPanel: React.FC<FigmaPropertiesPanelProps> = ({
    slide,
    selectedElement,
    onUpdateConfig,
    onUpdateElement,
    onDeleteElement
}) => {
    if (!selectedElement) return null;

    const isHotspot = selectedElement.type === 'hotspot';

    return (
        <div style={{ padding: '1rem', background: 'var(--card-bg, #18181b)', borderRadius: '12px', border: '1px solid var(--border, rgba(255, 255, 255, 0.08))', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 600, color: '#f97316', background: 'rgba(249,115,22,0.15)', padding: '2px 8px', borderRadius: '6px', textTransform: 'uppercase' }}>
                        {isHotspot ? 'Botão Invisível / Hotspot' : selectedElement.type.toUpperCase()}
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>ID: {selectedElement.id}</span>
                </div>
                <button
                    type="button"
                    onClick={() => onDeleteElement(selectedElement.id)}
                    style={{ background: 'rgba(239,68,68,0.15)', border: 'none', color: '#ef4444', padding: '4px 10px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 600 }}
                >
                    <Trash2 size={14} /> Excluir Elemento
                </button>
            </div>

            {!isHotspot && (
                <div>
                    <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '4px', display: 'block' }}>RÓTULO / TEXTO DO BOTÃO</label>
                    <input
                        type="text"
                        value={selectedElement.label || ''}
                        onChange={(e) => onUpdateElement(selectedElement.id, { label: e.target.value })}
                        className="search-input-field"
                        style={{ height: '38px', margin: 0, fontSize: '13px' }}
                    />
                </div>
            )}

            <div>
                <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '4px', display: 'block' }}>LINK DE DESTINO CTA</label>
                <input
                    type="text"
                    value={selectedElement.url || ''}
                    onChange={(e) => onUpdateElement(selectedElement.id, { url: e.target.value })}
                    placeholder="/ofertas-especiais"
                    className="search-input-field"
                    style={{ height: '38px', margin: 0, fontSize: '13px' }}
                />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem' }}>
                <div style={{ padding: '0.5rem', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--border)' }}>
                    <label style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>Pos X (%)</label>
                    <input type="number" min="0" max="100" value={selectedElement.x} onChange={(e) => onUpdateElement(selectedElement.id, { x: Number(e.target.value) })} className="search-input-field" style={{ height: '34px', margin: 0, fontSize: '12px' }} />
                </div>
                <div style={{ padding: '0.5rem', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--border)' }}>
                    <label style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>Pos Y (%)</label>
                    <input type="number" min="0" max="100" value={selectedElement.y} onChange={(e) => onUpdateElement(selectedElement.id, { y: Number(e.target.value) })} className="search-input-field" style={{ height: '34px', margin: 0, fontSize: '12px' }} />
                </div>
                <div style={{ padding: '0.5rem', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--border)' }}>
                    <label style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>Largura (%)</label>
                    <input type="number" min="1" max="100" value={selectedElement.width} onChange={(e) => onUpdateElement(selectedElement.id, { width: Number(e.target.value) })} className="search-input-field" style={{ height: '34px', margin: 0, fontSize: '12px' }} />
                </div>
                <div style={{ padding: '0.5rem', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--border)' }}>
                    <label style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>Altura (%)</label>
                    <input type="number" min="1" max="100" value={selectedElement.height} onChange={(e) => onUpdateElement(selectedElement.id, { height: Number(e.target.value) })} className="search-input-field" style={{ height: '34px', margin: 0, fontSize: '12px' }} />
                </div>
            </div>
        </div>
    );
};
