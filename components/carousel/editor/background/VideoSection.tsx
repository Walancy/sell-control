"use client";

import React, { useRef } from 'react';
import { RotateCcw, Volume2, VolumeX, Upload, Trash2, Link as LinkIcon, Play } from 'lucide-react';
import { Slider } from '@/components/ui/Slider';

interface VideoSectionProps {
    videoUrl: string;
    onChangeVideoUrl: (url: string) => void;
    loop: boolean;
    onChangeLoop: (val: boolean) => void;
    autoplay: boolean;
    onChangeAutoplay: (val: boolean) => void;
    mute: boolean;
    onChangeMute: (val: boolean) => void;
    speed: number;
    onChangeSpeed: (val: number) => void;
    overlay: number;
    onChangeOverlay: (val: number) => void;
}

export function VideoSection({
    videoUrl,
    onChangeVideoUrl,
    loop,
    onChangeLoop,
    autoplay,
    onChangeAutoplay,
    mute,
    onChangeMute,
    speed,
    onChangeSpeed,
    overlay,
    onChangeOverlay
}: VideoSectionProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const speeds = [0.5, 1.0, 1.5, 2.0];

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const blobUrl = URL.createObjectURL(file);
            onChangeVideoUrl(blobUrl);
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {/* Hidden Video File Input */}
            <input
                ref={fileInputRef}
                type="file"
                accept="video/mp4,video/webm,video/ogg"
                onChange={handleFileSelect}
                style={{ display: 'none' }}
            />

            {/* Video Upload Dropzone & Preview Box */}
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
                    position: 'relative'
                }}
            >
                {videoUrl ? (
                    <>
                        <video
                            src={videoUrl}
                            muted
                            loop
                            autoPlay
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        <div
                            style={{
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
                            <span style={{ color: '#ffffff', fontSize: '11px', fontWeight: 600 }}>Trocar Vídeo</span>
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onChangeVideoUrl('');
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
                        <span style={{ fontSize: '11px', fontWeight: 600, color: '#ffffff' }}>Clique para enviar vídeo</span>
                        <span style={{ fontSize: '9.5px', color: '#a1a1aa' }}>MP4, WEBM ou OGG</span>
                    </div>
                )}
            </div>

            {/* Video URL Input */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                height: '28px',
                backgroundColor: '#27272a',
                borderRadius: '6px',
                padding: '0 8px'
            }}>
                <LinkIcon size={12} color="#a1a1aa" />
                <input
                    type="text"
                    placeholder="Ou cole a URL do vídeo aqui..."
                    value={videoUrl.startsWith('blob:') ? 'Vídeo enviado localmente' : videoUrl}
                    onChange={(e) => onChangeVideoUrl(e.target.value)}
                    style={{
                        flex: 1,
                        background: 'none',
                        border: 'none',
                        color: '#ffffff',
                        fontSize: '10.5px',
                        fontWeight: 400,
                        outline: 'none'
                    }}
                />
                {videoUrl && (
                    <button
                        type="button"
                        onClick={() => onChangeVideoUrl('')}
                        style={{ background: 'none', border: 'none', color: '#a1a1aa', cursor: 'pointer', padding: 0 }}
                        title="Limpar Vídeo"
                    >
                        <Trash2 size={11} />
                    </button>
                )}
            </div>

            {/* Video Controls Toggles */}
            <div style={{ display: 'flex', gap: '6px' }}>
                <button
                    type="button"
                    onClick={() => onChangeLoop(!loop)}
                    style={{
                        flex: 1,
                        height: '28px',
                        borderRadius: '6px',
                        border: 'none',
                        backgroundColor: loop ? '#007af5' : '#27272a',
                        color: loop ? '#ffffff' : '#a1a1aa',
                        fontSize: '10.5px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '4px'
                    }}
                >
                    <RotateCcw size={12} />
                    <span>Loop</span>
                </button>

                <button
                    type="button"
                    onClick={() => onChangeMute(!mute)}
                    style={{
                        flex: 1,
                        height: '28px',
                        borderRadius: '6px',
                        border: 'none',
                        backgroundColor: mute ? '#007af5' : '#27272a',
                        color: mute ? '#ffffff' : '#a1a1aa',
                        fontSize: '10.5px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '4px'
                    }}
                >
                    {mute ? <VolumeX size={12} /> : <Volume2 size={12} />}
                    <span>Mudo</span>
                </button>

                <button
                    type="button"
                    onClick={() => onChangeAutoplay(!autoplay)}
                    style={{
                        flex: 1,
                        height: '28px',
                        borderRadius: '6px',
                        border: 'none',
                        backgroundColor: autoplay ? '#007af5' : '#27272a',
                        color: autoplay ? '#ffffff' : '#a1a1aa',
                        fontSize: '10.5px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '4px'
                    }}
                >
                    <Play size={12} />
                    <span>Autoplay</span>
                </button>
            </div>

            {/* Playback Speed Selector */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '10.5px', color: '#a1a1aa' }}>
                <span>Velocidade</span>
                <div style={{ display: 'flex', gap: '4px' }}>
                    {speeds.map((s) => (
                        <button
                            key={s}
                            type="button"
                            onClick={() => onChangeSpeed(s)}
                            style={{
                                width: '32px',
                                height: '22px',
                                borderRadius: '4px',
                                border: 'none',
                                backgroundColor: speed === s ? '#007af5' : '#27272a',
                                color: speed === s ? '#ffffff' : '#a1a1aa',
                                fontSize: '10px',
                                fontWeight: 600,
                                cursor: 'pointer'
                            }}
                        >
                            {s}x
                        </button>
                    ))}
                </div>
            </div>

            {/* Dark Overlay Slider */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '10.5px', color: '#a1a1aa' }}>
                <span style={{ width: '80px' }}>Escurecer</span>
                <div style={{ flex: 1, margin: '0 8px' }}>
                    <Slider min={0} max={100} value={overlay} onChange={onChangeOverlay} />
                </div>
                <span style={{ color: '#ffffff', width: '28px', textAlign: 'right', fontWeight: 600 }}>{overlay}%</span>
            </div>
        </div>
    );
}
