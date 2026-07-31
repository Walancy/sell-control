"use client";

import React, { useState } from 'react';
import { FigmaColorPickerPopover } from './background/FigmaColorPickerPopover';

interface FigmaColorPickerRowProps {
    label: string;
    color: string;
    opacity?: number;
    onChangeColor: (hex: string) => void;
    onChangeOpacity?: (opacity: number) => void;
}

export function FigmaColorPickerSwatch({
    color,
    opacity = 100,
    onChangeColor,
    onChangeOpacity
}: {
    color: string;
    opacity?: number;
    onChangeColor: (hex: string) => void;
    onChangeOpacity?: (opacity: number) => void;
}) {
    const [showPicker, setShowPicker] = useState(false);
    const hexVal = (color || '#ffffff').toUpperCase();

    return (
        <div style={{ position: 'relative' }}>
            <div style={{
                width: '32px',
                height: '30px',
                borderRadius: '6px',
                overflow: 'hidden',
                position: 'relative',
                backgroundImage: `repeating-conic-gradient(#e0e0e0 0% 25%, #ffffff 0% 50%) 0% 0% / 8px 8px`,
                border: showPicker ? '2px solid #007af5' : '1px solid rgba(255, 255, 255, 0.15)',
                flexShrink: 0
            }}>
                <button
                    type="button"
                    onClick={() => setShowPicker(!showPicker)}
                    title="Abrir seletor de cores"
                    style={{
                        width: '100%',
                        height: '100%',
                        backgroundColor: hexVal,
                        opacity: opacity / 100,
                        border: 'none',
                        cursor: 'pointer',
                        padding: 0,
                        outline: 'none'
                    }}
                />
            </div>

            {showPicker && (
                <div style={{ position: 'absolute', right: 0, top: '34px', zIndex: 1000 }}>
                    <FigmaColorPickerPopover
                        color={hexVal}
                        opacity={opacity}
                        onChangeColor={onChangeColor}
                        onChangeOpacity={(op) => onChangeOpacity?.(op)}
                        onClose={() => setShowPicker(false)}
                    />
                </div>
            )}
        </div>
    );
}

export function FigmaColorPickerRow({
    label,
    color,
    opacity = 100,
    onChangeColor,
    onChangeOpacity
}: FigmaColorPickerRowProps) {
    const [showPicker, setShowPicker] = useState(false);
    const hexVal = (color || '#ffffff').toUpperCase();

    return (
        <div style={{ position: 'relative' }}>
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '11px',
                color: '#a1a1aa',
                height: '30px'
            }}>
                <span>{label}</span>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <FigmaColorPickerSwatch
                        color={hexVal}
                        opacity={opacity}
                        onChangeColor={onChangeColor}
                        onChangeOpacity={onChangeOpacity}
                    />

                    <input
                        type="text"
                        value={hexVal}
                        onFocus={() => setShowPicker(true)}
                        onChange={(e) => onChangeColor(e.target.value)}
                        style={{
                            width: '65px',
                            height: '30px',
                            backgroundColor: '#27272a',
                            border: 'none',
                            borderRadius: '6px',
                            color: '#ffffff',
                            fontSize: '11px',
                            fontFamily: 'monospace',
                            textAlign: 'center',
                            outline: 'none'
                        }}
                    />
                </div>
            </div>
        </div>
    );
}
