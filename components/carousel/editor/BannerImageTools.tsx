'use client';

import React from 'react';
import { Upload, Image as ImageIcon, Move, ZoomIn, Eye, RotateCw } from 'lucide-react';
import { BannerConfig } from '@/lib/types/bannerEditor';

interface BannerImageToolsProps {
    imageUrl?: string;
    config: BannerConfig;
    onChangeImageUrl: (url: string) => void;
    onChangeConfig: (config: BannerConfig) => void;
}

export const BannerImageTools: React.FC<BannerImageToolsProps> = ({
    imageUrl = '',
    config,
    onChangeImageUrl,
    onChangeConfig
}) => {
    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            if (event.target?.result) {
                onChangeImageUrl(event.target.result as string);
            }
        };
        reader.readAsDataURL(file);
    };

    const isBase64 = imageUrl.startsWith('data:image');
    const displayUrl = isBase64 ? 'Imagem local carregada (base64)' : imageUrl;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1rem', background: 'var(--card-bg, #18181b)', borderRadius: '12px', border: '1px solid var(--border, rgba(255, 255, 255, 0.08))' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
                <ImageIcon size={16} color="#f97316" />
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', textTransform: 'uppercase' }}>
                    IMAGEM DO BANNER & CONTROLES VISUAIS
                </span>
            </div>

            {/* Upload & URL Input Row */}
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                {isBase64 && (
                    <div style={{ width: '38px', height: '38px', borderRadius: '8px', overflow: 'hidden', flexShrink: 0, border: '1px solid var(--border)' }}>
                        <img src={imageUrl} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                )}
                <input
                    type="text"
                    placeholder="https://exemplo.com/imagem.jpg"
                    value={displayUrl}
                    onChange={(e) => !isBase64 && onChangeImageUrl(e.target.value)}
                    className="search-input-field"
                    style={{ flex: 1, margin: 0, height: '38px', fontSize: '12.5px' }}
                />
                {isBase64 && (
                    <button
                        type="button"
                        onClick={() => onChangeImageUrl('')}
                        style={{ height: '38px', padding: '0 10px', borderRadius: '8px', backgroundColor: 'rgba(239,68,68,0.15)', color: '#ef4444', border: 'none', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                    >
                        Remover
                    </button>
                )}
                <label style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '0 14px', height: '38px', backgroundColor: '#f97316', color: '#ffffff', borderRadius: '8px', fontWeight: 600, fontSize: '12.5px', cursor: 'pointer', flexShrink: 0, transition: 'opacity 0.2s' }}>
                    <Upload size={15} />
                    <span>Upload</span>
                    <input type="file" accept="image/*" onChange={handleFileUpload} style={{ display: 'none' }} />
                </label>
            </div>

            {/* Position & Scale Sliders Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem', marginTop: '0.25rem' }}>
                <div style={{ padding: '0.75rem', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '8px', border: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>Posição X</span>
                        <span style={{ fontSize: '10px', fontWeight: 600, color: '#f97316', background: 'rgba(249,115,22,0.15)', padding: '1px 6px', borderRadius: '4px' }}>{config.imagePositionX}%</span>
                    </div>
                    <input
                        type="range"
                        min="0"
                        max="100"
                        value={config.imagePositionX}
                        onChange={(e) => onChangeConfig({ ...config, imagePositionX: Number(e.target.value) })}
                        style={{ width: '100%', accentColor: '#f97316', cursor: 'pointer' }}
                    />
                </div>

                <div style={{ padding: '0.75rem', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '8px', border: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>Posição Y</span>
                        <span style={{ fontSize: '10px', fontWeight: 600, color: '#f97316', background: 'rgba(249,115,22,0.15)', padding: '1px 6px', borderRadius: '4px' }}>{config.imagePositionY}%</span>
                    </div>
                    <input
                        type="range"
                        min="0"
                        max="100"
                        value={config.imagePositionY}
                        onChange={(e) => onChangeConfig({ ...config, imagePositionY: Number(e.target.value) })}
                        style={{ width: '100%', accentColor: '#f97316', cursor: 'pointer' }}
                    />
                </div>

                <div style={{ padding: '0.75rem', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '8px', border: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>Girar</span>
                        <span style={{ fontSize: '10px', fontWeight: 600, color: '#ec4899', background: 'rgba(236,72,153,0.15)', padding: '1px 6px', borderRadius: '4px' }}>{config.imageRotation || 0}°</span>
                    </div>
                    <input
                        type="range"
                        min="0"
                        max="360"
                        value={config.imageRotation || 0}
                        onChange={(e) => onChangeConfig({ ...config, imageRotation: Number(e.target.value) })}
                        style={{ width: '100%', accentColor: '#ec4899', cursor: 'pointer' }}
                    />
                </div>

                <div style={{ padding: '0.75rem', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '8px', border: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>Zoom / Escala</span>
                        <span style={{ fontSize: '10px', fontWeight: 600, color: '#3b82f6', background: 'rgba(59,130,246,0.15)', padding: '1px 6px', borderRadius: '4px' }}>{config.imageScale}%</span>
                    </div>
                    <input
                        type="range"
                        min="10"
                        max="500"
                        value={config.imageScale}
                        onChange={(e) => onChangeConfig({ ...config, imageScale: Number(e.target.value) })}
                        style={{ width: '100%', accentColor: '#3b82f6', cursor: 'pointer' }}
                    />
                </div>
            </div>
        </div>
    );
};
