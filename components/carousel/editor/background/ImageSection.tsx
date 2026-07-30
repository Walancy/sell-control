"use client";

import React, { useRef } from 'react';
import { Upload, Image as ImageIcon, Link as LinkIcon, Trash2, RotateCcw } from 'lucide-react';
import { Slider } from '@/components/ui/Slider';

interface ImageSectionProps {
    imageUrl: string;
    onChangeImageUrl: (url: string) => void;
    fit: 'cover' | 'contain' | 'repeat';
    onChangeFit: (fit: 'cover' | 'contain' | 'repeat') => void;
    scale: number;
    onChangeScale: (val: number) => void;
    blur: number;
    onChangeBlur: (val: number) => void;
    overlay: number;
    onChangeOverlay: (val: number) => void;
}

export function ImageSection({
    imageUrl,
    onChangeImageUrl,
    fit,
    onChangeFit,
    scale,
    onChangeScale,
    blur,
    onChangeBlur,
    overlay,
    onChangeOverlay
}: ImageSectionProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const fits: Array<{ id: 'cover' | 'contain' | 'repeat'; label: string }> = [
        { id: 'cover', label: 'Cover (Preencher)' },
        { id: 'contain', label: 'Contain (Ajustar)' },
        { id: 'repeat', label: 'Repeat (Repetir)' }
    ];

    const sampleImages = [
        { name: 'Abstrato Escuro', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1000&auto=format&fit=crop&q=80' },
        { name: 'Neon Cyber', url: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=1000&auto=format&fit=crop&q=80' },
        { name: 'Arquitetura', url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=1000&auto=format&fit=crop&q=80' },
        { name: 'Gradiente Suave', url: 'https://images.unsplash.com/photo-1604076913837-52ab5629fba9?w=1000&auto=format&fit=crop&q=80' }
    ];

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const result = event.target?.result as string;
                if (result) onChangeImageUrl(result);
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {/* Hidden File Input */}
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                style={{ display: 'none' }}
            />

            {/* Upload Drag/Click Box */}
            <div
                onClick={() => fileInputRef.current?.click()}
                style={{
                    height: '80px',
                    borderRadius: '8px',
                    backgroundColor: '#27272a',
                    border: '1.5px dashed rgba(255, 255, 255, 0.25)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    overflow: 'hidden',
                    position: 'relative',
                    transition: 'border-color 0.15s ease'
                }}
            >
                {imageUrl ? (
                    <>
                        <img
                            src={imageUrl}
                            alt="Background Preview"
                            style={{
                                width: '100%',
                                height: '100%',
                                objectFit: fit === 'repeat' ? 'fill' : fit,
                                filter: blur ? `blur(${blur / 3}px)` : 'none'
                            }}
                        />
                        <div style={{
                            position: 'absolute',
                            inset: 0,
                            backgroundColor: 'rgba(0,0,0,0.4)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                            opacity: 0,
                            transition: 'opacity 0.15s ease'
                        }}
                            onMouseEnter={(e) => e.currentTarget.style.opacity = '1'}
                            onMouseLeave={(e) => e.currentTarget.style.opacity = '0'}
                        >
                            <span style={{ color: '#ffffff', fontSize: '11px', fontWeight: 600 }}>Trocar Imagem</span>
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onChangeImageUrl('');
                                }}
                                style={{
                                    background: '#ef4444',
                                    border: 'none',
                                    borderRadius: '4px',
                                    padding: '4px 6px',
                                    color: '#ffffff',
                                    cursor: 'pointer'
                                }}
                            >
                                <Trash2 size={12} />
                            </button>
                        </div>
                    </>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', color: '#a1a1aa' }}>
                        <Upload size={18} color="#007af5" />
                        <span style={{ fontSize: '11px', fontWeight: 600, color: '#ffffff' }}>Clique para enviar imagem</span>
                        <span style={{ fontSize: '9.5px', color: '#a1a1aa' }}>PNG, JPG, WEBP ou GIF</span>
                    </div>
                )}
            </div>

            {/* URL Input */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: '#27272a', borderRadius: '6px', padding: '0 8px', height: '28px' }}>
                <LinkIcon size={12} color="#a1a1aa" />
                <input
                    type="text"
                    placeholder="Ou cole a URL da imagem aqui..."
                    value={imageUrl.startsWith('data:') ? 'Imagem enviada localmente' : imageUrl}
                    onChange={(e) => onChangeImageUrl(e.target.value)}
                    style={{
                        flex: 1,
                        background: 'none',
                        border: 'none',
                        color: '#ffffff',
                        fontSize: '10.5px',
                        outline: 'none'
                    }}
                />
                {imageUrl && (
                    <button
                        type="button"
                        onClick={() => onChangeImageUrl('')}
                        style={{ background: 'none', border: 'none', color: '#a1a1aa', cursor: 'pointer', padding: 0 }}
                        title="Limpar URL"
                    >
                        <Trash2 size={11} />
                    </button>
                )}
            </div>

            {/* Fit Modes */}
            <div style={{ display: 'flex', gap: '4px', backgroundColor: '#27272a', padding: '2px', borderRadius: '6px' }}>
                {fits.map((f) => (
                    <button
                        key={f.id}
                        type="button"
                        onClick={() => onChangeFit(f.id)}
                        style={{
                            flex: 1,
                            height: '24px',
                            borderRadius: '4px',
                            border: 'none',
                            backgroundColor: fit === f.id ? '#007af5' : 'transparent',
                            color: fit === f.id ? '#ffffff' : '#a1a1aa',
                            fontSize: '10.5px',
                            fontWeight: 600,
                            cursor: 'pointer'
                        }}
                    >
                        {f.label}
                    </button>
                ))}
            </div>

            {/* Adjustments: Zoom / Scale, Overlay & Blur */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', backgroundColor: '#27272a', padding: '8px', borderRadius: '6px' }}>
                {/* Scale / Zoom */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '10.5px', color: '#a1a1aa' }}>
                    <span style={{ width: '80px' }}>Zoom (Escala)</span>
                    <div style={{ flex: 1, margin: '0 8px' }}>
                        <Slider min={50} max={200} value={scale || 100} onChange={onChangeScale} />
                    </div>
                    <span style={{ color: '#ffffff', width: '32px', textAlign: 'right', fontWeight: 600 }}>{scale || 100}%</span>
                </div>

                {/* Dark Overlay */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '10.5px', color: '#a1a1aa' }}>
                    <span style={{ width: '80px' }}>Escurecer</span>
                    <div style={{ flex: 1, margin: '0 8px' }}>
                        <Slider min={0} max={100} value={overlay || 0} onChange={onChangeOverlay} />
                    </div>
                    <span style={{ color: '#ffffff', width: '32px', textAlign: 'right', fontWeight: 600 }}>{overlay || 0}%</span>
                </div>

                {/* Blur */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '10.5px', color: '#a1a1aa' }}>
                    <span style={{ width: '80px' }}>Desfoque</span>
                    <div style={{ flex: 1, margin: '0 8px' }}>
                        <Slider min={0} max={30} value={blur || 0} onChange={onChangeBlur} />
                    </div>
                    <span style={{ color: '#ffffff', width: '32px', textAlign: 'right', fontWeight: 600 }}>{blur || 0}px</span>
                </div>
            </div>

            {/* Presets Gallery */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span style={{ color: '#a1a1aa', fontSize: '10px' }}>Imagens de Exemplo</span>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '4px' }}>
                    {sampleImages.map((img) => (
                        <button
                            key={img.name}
                            type="button"
                            onClick={() => onChangeImageUrl(img.url)}
                            style={{
                                height: '36px',
                                borderRadius: '4px',
                                border: imageUrl === img.url ? '2px solid #007af5' : '1px solid rgba(255, 255, 255, 0.1)',
                                backgroundImage: `url(${img.url})`,
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                                cursor: 'pointer'
                            }}
                            title={img.name}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
