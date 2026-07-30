"use client";

import React, { useState } from 'react';
import { PatternType } from './types';
import { Grid, CircleDot, Minus, Sparkles, Box, Hexagon, Waves, LayoutGrid } from 'lucide-react';
import { Slider } from '@/components/ui/Slider';

interface PatternSectionProps {
    type: PatternType;
    onChangeType: (p: PatternType) => void;
    color: string;
    onChangeColor: (c: string) => void;
    size: number;
    onChangeSize: (s: number) => void;
    opacity: number;
    onChangeOpacity: (o: number) => void;
}

export function PatternSection({
    type,
    onChangeType,
    color,
    onChangeColor,
    size,
    onChangeSize,
    opacity,
    onChangeOpacity
}: PatternSectionProps) {
    const patterns: Array<{ id: PatternType; label: string; icon: React.ReactNode }> = [
        { id: 'grid', label: 'Grid', icon: <Grid size={13} /> },
        { id: 'dots', label: 'Pontos', icon: <CircleDot size={13} /> },
        { id: 'lines', label: 'Linhas', icon: <Minus size={13} /> },
        { id: 'noise', label: 'Ruído', icon: <Sparkles size={13} /> },
        { id: 'geometric', label: 'Formas', icon: <Box size={13} /> },
        { id: 'hexagon', label: 'Hexágono', icon: <Hexagon size={13} /> },
        { id: 'waves', label: 'Ondas', icon: <Waves size={13} /> },
        { id: 'checker', label: 'Xadrez', icon: <LayoutGrid size={13} /> }
    ];

    const patternColors = ['#ffffff', '#007af5', '#ff6b00', '#10b981', '#8b5cf6', '#ec4899', '#f59e0b'];

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {/* Pattern Gallery Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '4px' }}>
                {patterns.map((p) => (
                    <button
                        key={p.id}
                        type="button"
                        onClick={() => onChangeType(p.id)}
                        style={{
                            height: '32px',
                            borderRadius: '6px',
                            border: 'none',
                            backgroundColor: type === p.id ? '#007af5' : '#27272a',
                            color: type === p.id ? '#ffffff' : '#a1a1aa',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '4px',
                            cursor: 'pointer',
                            fontSize: '10px',
                            fontWeight: 600
                        }}
                        title={p.label}
                    >
                        {p.icon}
                        <span>{p.label}</span>
                    </button>
                ))}
            </div>

            {/* Pattern Color Selector */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '10.5px', color: '#a1a1aa' }}>
                <span>Cor do Padrão</span>
                <div style={{ display: 'flex', gap: '5px' }}>
                    {patternColors.map((c) => (
                        <button
                            key={c}
                            type="button"
                            onClick={() => onChangeColor(c)}
                            style={{
                                width: '18px',
                                height: '18px',
                                borderRadius: '50%',
                                backgroundColor: c,
                                border: color === c ? '2px solid #007af5' : '1px solid rgba(255,255,255,0.2)',
                                cursor: 'pointer'
                            }}
                        />
                    ))}
                </div>
            </div>

            {/* Pattern Size Slider */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '10.5px', color: '#a1a1aa' }}>
                <span style={{ width: '80px' }}>Tamanho</span>
                <div style={{ flex: 1, margin: '0 8px' }}>
                    <Slider min={8} max={80} value={size} onChange={onChangeSize} />
                </div>
                <span style={{ color: '#ffffff', width: '28px', textAlign: 'right', fontWeight: 600 }}>{size}px</span>
            </div>

            {/* Opacity Slider */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '10.5px', color: '#a1a1aa' }}>
                <span style={{ width: '80px' }}>Opacidade</span>
                <div style={{ flex: 1, margin: '0 8px' }}>
                    <Slider min={0} max={100} value={opacity} onChange={onChangeOpacity} />
                </div>
                <span style={{ color: '#ffffff', width: '28px', textAlign: 'right', fontWeight: 600 }}>{opacity}%</span>
            </div>
        </div>
    );
}
