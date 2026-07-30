"use client";

import React, { useState } from 'react';
import { Pipette } from 'lucide-react';
import { FigmaColorPickerPopover } from './FigmaColorPickerPopover';

interface SolidColorSectionProps {
    color: string;
    onChangeColor: (val: string) => void;
    opacity: number;
    onChangeOpacity: (val: number) => void;
}

export function SolidColorSection({
    color,
    onChangeColor,
    opacity,
    onChangeOpacity
}: SolidColorSectionProps) {
    const [showPicker, setShowPicker] = useState(false);
    const recentColors = ['#151515', '#ff6b00', '#007af5', '#10b981', '#8b5cf6', '#ec4899', '#f59e0b'];

    const validHexColor = color.startsWith('#') && (color.length === 7 || color.length === 4)
        ? color
        : '#151515';

    const handlePickScreenColor = async () => {
        if (typeof window !== 'undefined' && 'EyeDropper' in window) {
            try {
                // @ts-expect-error EyeDropper API standard
                const eyeDropper = new window.EyeDropper();
                const result = await eyeDropper.open();
                if (result?.sRGBHex) {
                    onChangeColor(result.sRGBHex);
                }
            } catch {
                setShowPicker(true);
            }
        } else {
            setShowPicker(true);
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', position: 'relative' }}>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', position: 'relative' }}>
                {/* Color Preview Square Container (Light Checkerboard Background + Dynamic Opacity Color Layer) */}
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
                        title="Abrir seletor de cores Figma"
                        style={{
                            width: '100%',
                            height: '100%',
                            backgroundColor: validHexColor,
                            opacity: opacity / 100,
                            border: 'none',
                            cursor: 'pointer',
                            padding: 0,
                            outline: 'none',
                            transition: 'opacity 0.05s linear'
                        }}
                    />
                </div>

                {/* HEX Input + EyeDropper Pipette Button */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    height: '30px',
                    backgroundColor: '#27272a',
                    borderRadius: '6px',
                    padding: '0 8px',
                    flex: 1
                }}>
                    <button
                        type="button"
                        onClick={handlePickScreenColor}
                        title="Conta-gotas (Capturar cor da tela)"
                        style={{
                            background: 'none',
                            border: 'none',
                            padding: 0,
                            marginRight: '6px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            color: '#a1a1aa'
                        }}
                    >
                        <Pipette size={13} />
                    </button>

                    <input
                        type="text"
                        value={color}
                        onChange={(e) => onChangeColor(e.target.value)}
                        onFocus={() => setShowPicker(true)}
                        style={{
                            width: '100%',
                            background: 'none',
                            border: 'none',
                            color: '#ffffff',
                            fontSize: '11px',
                            fontWeight: 400,
                            outline: 'none',
                            textTransform: 'uppercase'
                        }}
                    />
                </div>

                {/* Opacity Input */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    height: '30px',
                    backgroundColor: '#27272a',
                    borderRadius: '6px',
                    padding: '0 8px',
                    width: '60px'
                }}>
                    <input
                        type="number"
                        min={0}
                        max={100}
                        value={opacity}
                        onChange={(e) => onChangeOpacity(Math.min(100, Math.max(0, Number(e.target.value))))}
                        style={{
                            width: '100%',
                            background: 'none',
                            border: 'none',
                            color: '#ffffff',
                            fontSize: '11px',
                            fontWeight: 400,
                            outline: 'none'
                        }}
                    />
                    <span style={{ color: '#a1a1aa', fontSize: '11px' }}>%</span>
                </div>

                {/* Popover Color Picker */}
                {showPicker && (
                    <FigmaColorPickerPopover
                        color={validHexColor}
                        opacity={opacity}
                        onChangeColor={onChangeColor}
                        onChangeOpacity={onChangeOpacity}
                        onClose={() => setShowPicker(false)}
                    />
                )}
            </div>

            {/* Recent Colors Swatches */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span style={{ color: '#a1a1aa', fontSize: '10px' }}>Cores Recentes</span>
                <div style={{ display: 'flex', gap: '6px' }}>
                    {recentColors.map((c) => (
                        <button
                            key={c}
                            type="button"
                            onClick={() => onChangeColor(c)}
                            style={{
                                width: '22px',
                                height: '22px',
                                borderRadius: '50%',
                                backgroundColor: c,
                                border: color === c ? '2px solid #007af5' : '1px solid rgba(255,255,255,0.1)',
                                cursor: 'pointer'
                            }}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
