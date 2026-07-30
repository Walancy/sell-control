"use client";

import React, { useState } from 'react';
import { Plus, X, Pipette, Sliders, Square, Film, Image as ImageIcon, Play, AlignLeft, Droplet, Ban } from 'lucide-react';

interface FigmaColorPickerProps {
    color: string;
    onChangeColor: (color: string) => void;
    opacity: number;
    onChangeOpacity: (opacity: number) => void;
    onClose?: () => void;
}

export function FigmaColorPicker({
    color,
    onChangeColor,
    opacity,
    onChangeOpacity,
    onClose
}: FigmaColorPickerProps) {
    const [activeTab, setActiveTab] = useState<'custom' | 'libraries'>('custom');
    const [activeMode, setActiveMode] = useState<number>(7);
    const [hexValue, setHexValue] = useState(color.replace('#', '') || '151515');

    const modeIcons = [
        <Square size={13} key={0} />,
        <div style={{ width: 12, height: 12, border: '1px dashed #fff' }} key={1} />,
        <Film size={13} key={2} />,
        <ImageIcon size={13} key={3} />,
        <Play size={13} key={4} />,
        <AlignLeft size={13} key={5} />,
        <Droplet size={13} key={6} />,
        <Ban size={13} key={7} />
    ];

    const handleHexChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setHexValue(val);
        if (/^[0-9A-Fa-f]{6}$/.test(val)) {
            onChangeColor(`#${val}`);
        }
    };

    return (
        <div style={{
            width: '235px',
            backgroundColor: '#1c1c20',
            borderRadius: '12px',
            padding: '12px',
            border: '1px solid #2e2e34',
            color: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            userSelect: 'none',
            zIndex: 100
        }}>
            {/* Header Tabs */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', gap: '14px', fontSize: '12px', fontWeight: 400 }}>
                    <span
                        onClick={() => setActiveTab('custom')}
                        style={{ cursor: 'pointer', color: activeTab === 'custom' ? '#ffffff' : '#71717a' }}
                    >
                        Custom
                    </span>
                    <span
                        onClick={() => setActiveTab('libraries')}
                        style={{ cursor: 'pointer', color: activeTab === 'libraries' ? '#ffffff' : '#71717a' }}
                    >
                        Libraries
                    </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Plus size={14} color="#71717a" style={{ cursor: 'pointer' }} />
                    {onClose && <X size={14} color="#71717a" onClick={onClose} style={{ cursor: 'pointer' }} />}
                </div>
            </div>

            {/* Mode Icons Row */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: '#121214',
                padding: '3px',
                borderRadius: '6px'
            }}>
                {modeIcons.map((icon, idx) => {
                    const isActive = activeMode === idx;
                    return (
                        <button
                            key={idx}
                            type="button"
                            onClick={() => setActiveMode(idx)}
                            style={{
                                width: '22px',
                                height: '22px',
                                borderRadius: '4px',
                                border: 'none',
                                backgroundColor: isActive ? '#007af5' : 'transparent',
                                color: isActive ? '#ffffff' : '#71717a',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer'
                            }}
                        >
                            {icon}
                        </button>
                    );
                })}
            </div>

            {/* Sub-header inside Picker */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px', color: '#a1a1aa' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#000' }} />
                    <span style={{ fontWeight: 400, color: '#ffffff' }}>1.09 : 1</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span>⊘ AA</span>
                    <Sliders size={13} style={{ cursor: 'pointer' }} />
                </div>
            </div>

            {/* Color Gradient Canvas Box */}
            <div style={{
                height: '140px',
                borderRadius: '8px',
                position: 'relative',
                background: 'linear-gradient(to right, #ffffff, #ff0000)',
                overflow: 'hidden',
                cursor: 'crosshair'
            }}>
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(to top, #000000, transparent)'
                }} />
                {/* S-curve Dotted Line */}
                <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
                    <path d="M 10 130 C 60 110, 120 100, 220 50" stroke="rgba(255,255,255,0.4)" strokeDasharray="3 3" fill="none" strokeWidth="1.5" />
                </svg>
                {/* Cursor Ring Handle */}
                <div style={{
                    position: 'absolute',
                    left: '14px',
                    bottom: '14px',
                    width: '14px',
                    height: '14px',
                    borderRadius: '50%',
                    border: '2px solid #ffffff',
                    boxShadow: '0 0 4px rgba(0,0,0,0.8)',
                    transform: 'translate(-50%, 50%)'
                }} />
            </div>

            {/* Hue & Opacity Sliders with Pipette */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Pipette size={14} color="#71717a" style={{ cursor: 'pointer', flexShrink: 0 }} />
                    <div style={{
                        flex: 1,
                        height: '10px',
                        borderRadius: '5px',
                        background: 'linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)',
                        position: 'relative',
                        cursor: 'pointer'
                    }}>
                        <div style={{
                            position: 'absolute',
                            left: '12%',
                            top: '50%',
                            transform: 'translate(-50%, -50%)',
                            width: '12px',
                            height: '12px',
                            borderRadius: '50%',
                            border: '2px solid #ffffff',
                            boxShadow: '0 0 3px rgba(0,0,0,0.6)'
                        }} />
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '14px' }} />
                    <div style={{
                        flex: 1,
                        height: '10px',
                        borderRadius: '5px',
                        background: 'linear-gradient(to right, transparent, #ffffff)',
                        position: 'relative',
                        cursor: 'pointer'
                    }}>
                        <div style={{
                            position: 'absolute',
                            right: '2px',
                            top: '50%',
                            transform: 'translate(50%, -50%)',
                            width: '12px',
                            height: '12px',
                            borderRadius: '50%',
                            border: '2px solid #ffffff',
                            boxShadow: '0 0 3px rgba(0,0,0,0.6)'
                        }} />
                    </div>
                </div>
            </div>

            {/* Bottom Row Controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{
                    height: '28px',
                    backgroundColor: '#121214',
                    borderRadius: '5px',
                    padding: '0 6px',
                    fontSize: '11px',
                    color: '#ffffff',
                    fontWeight: 400,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    cursor: 'pointer'
                }}>
                    <span>Hex</span>
                    <span style={{ fontSize: '9px', color: '#71717a' }}>▼</span>
                </div>

                <input
                    type="text"
                    value={hexValue}
                    onChange={handleHexChange}
                    style={{
                        flex: 1,
                        height: '28px',
                        borderRadius: '5px',
                        border: 'none',
                        backgroundColor: '#121214',
                        color: '#ffffff',
                        fontSize: '11px',
                        fontWeight: 400,
                        padding: '0 8px',
                        outline: 'none',
                        textTransform: 'uppercase'
                    }}
                />

                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    height: '28px',
                    backgroundColor: '#121214',
                    borderRadius: '5px',
                    padding: '0 8px',
                    width: '60px'
                }}>
                    <input
                        type="number"
                        value={opacity}
                        onChange={(e) => onChangeOpacity(Number(e.target.value))}
                        min={0}
                        max={100}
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
                    <span style={{ fontSize: '11px', color: '#71717a' }}>%</span>
                </div>
            </div>
        </div>
    );
}
