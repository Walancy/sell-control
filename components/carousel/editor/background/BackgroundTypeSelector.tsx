"use client";

import React from 'react';
import { Palette, Sparkles, Image as ImageIcon, Video, Grid } from 'lucide-react';
import { BackgroundType } from './types';

interface BackgroundTypeSelectorProps {
    activeType: BackgroundType;
    onChangeType: (type: BackgroundType) => void;
}

export function BackgroundTypeSelector({
    activeType,
    onChangeType
}: BackgroundTypeSelectorProps) {
    const types: Array<{ id: BackgroundType; label: string; icon: React.ReactNode }> = [
        { id: 'solid', label: 'Cor Sólida', icon: <Palette size={13} /> },
        { id: 'gradient', label: 'Gradiente', icon: <Sparkles size={13} /> },
        { id: 'image', label: 'Imagem', icon: <ImageIcon size={13} /> },
        { id: 'video', label: 'Vídeo', icon: <Video size={13} /> },
        { id: 'pattern', label: 'Padrão', icon: <Grid size={13} /> }
    ];

    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '3px',
            backgroundColor: '#232328',
            padding: '3px',
            borderRadius: '8px'
        }}>
            {types.map((item) => {
                const isActive = activeType === item.id;
                return (
                    <button
                        key={item.id}
                        type="button"
                        onClick={() => onChangeType(item.id)}
                        style={{
                            height: '28px',
                            padding: '0 10px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px',
                            borderRadius: '6px',
                            border: 'none',
                            backgroundColor: isActive ? '#007af5' : 'transparent',
                            color: isActive ? '#ffffff' : '#a1a1aa',
                            fontSize: '11px',
                            fontWeight: 400,
                            cursor: 'pointer',
                            transition: 'all 0.15s ease'
                        }}
                    >
                        {item.icon}
                        <span>{item.label}</span>
                    </button>
                );
            })}
        </div>
    );
}
