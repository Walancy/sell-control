"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Pipette, Check, SlidersHorizontal, ChevronDown } from 'lucide-react';

interface FigmaColorPickerPopoverProps {
    color: string;
    opacity: number;
    onChangeColor: (hex: string) => void;
    onChangeOpacity: (opacity: number) => void;
    onClose?: () => void;
}

// Math helpers for Color conversions & WCAG Contrast
function hsvToRgb(h: number, s: number, v: number) {
    s = s / 100;
    v = v / 100;
    const c = v * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = v - c;
    let r = 0, g = 0, b = 0;
    if (h >= 0 && h < 60) { r = c; g = x; b = 0; }
    else if (h >= 60 && h < 120) { r = x; g = c; b = 0; }
    else if (h >= 120 && h < 180) { r = 0; g = c; b = x; }
    else if (h >= 180 && h < 240) { r = 0; g = x; b = c; }
    else if (h >= 240 && h < 300) { r = x; g = 0; b = c; }
    else if (h >= 300 && h < 360) { r = c; g = 0; b = x; }
    return {
        r: Math.round((r + m) * 255),
        g: Math.round((g + m) * 255),
        b: Math.round((b + m) * 255)
    };
}

function rgbToHex(r: number, g: number, b: number) {
    return '#' + [r, g, b].map(x => Math.min(255, Math.max(0, x)).toString(16).padStart(2, '0')).join('');
}

function hexToRgb(hex: string) {
    let c = hex.replace('#', '');
    if (c.length === 3) c = c.split('').map(x => x + x).join('');
    if (c.length !== 6) return { r: 217, g: 217, b: 217 };
    const num = parseInt(c, 16);
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function rgbToHsv(r: number, g: number, b: number) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const d = max - min;
    let h = 0;
    const s = max === 0 ? 0 : d / max;
    const v = max;
    if (max !== min) {
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }
    return { h: Math.round(h * 360), s: Math.round(s * 100), v: Math.round(v * 100) };
}

function getContrastRatio(r: number, g: number, b: number) {
    const getL = (val: number) => {
        val /= 255;
        return val <= 0.03928 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4);
    };
    const l1 = getL(r) * 0.2126 + getL(g) * 0.7152 + getL(b) * 0.0722;
    const ratio = (l1 + 0.05) / 0.05;
    return ratio.toFixed(2);
}

export function FigmaColorPickerPopover({
    color,
    opacity,
    onChangeColor,
    onChangeOpacity,
    onClose
}: FigmaColorPickerPopoverProps) {
    const initialRgb = hexToRgb(color);
    const initialHsv = rgbToHsv(initialRgb.r, initialRgb.g, initialRgb.b);

    const [hue, setHue] = useState(initialHsv.h);
    const [sat, setSat] = useState(initialHsv.s);
    const [val, setVal] = useState(initialHsv.v);
    const [format, setFormat] = useState<'Hex' | 'RGB' | 'HSL'>('Hex');
    const [formatOpen, setFormatOpen] = useState(false);

    const canvasRef = useRef<HTMLDivElement>(null);
    const hueSliderRef = useRef<HTMLDivElement>(null);
    const alphaSliderRef = useRef<HTMLDivElement>(null);
    const popoverRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const rgb = hexToRgb(color);
        const hsv = rgbToHsv(rgb.r, rgb.g, rgb.b);
        setHue(hsv.h);
        setSat(hsv.s);
        setVal(hsv.v);
    }, [color]);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
                onClose?.();
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [onClose]);

    const updateColorFromHsv = useCallback((h: number, s: number, v: number) => {
        const rgb = hsvToRgb(h, s, v);
        const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
        onChangeColor(hex);
    }, [onChangeColor]);

    // 2D Canvas Drag
    const handleCanvasMove = useCallback((e: MouseEvent | TouchEvent) => {
        if (!canvasRef.current) return;
        const rect = canvasRef.current.getBoundingClientRect();
        const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
        const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

        const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
        const y = Math.max(0, Math.min(rect.height, clientY - rect.top));

        const newSat = Math.round((x / rect.width) * 100);
        const newVal = Math.round((1 - y / rect.height) * 100);

        setSat(newSat);
        setVal(newVal);
        updateColorFromHsv(hue, newSat, newVal);
    }, [hue, updateColorFromHsv]);

    const handleCanvasMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
        handleCanvasMove(e.nativeEvent);
        const onMove = (moveEvt: MouseEvent | TouchEvent) => handleCanvasMove(moveEvt);
        const onUp = () => {
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
            window.removeEventListener('touchmove', onMove);
            window.removeEventListener('touchend', onUp);
        };
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
        window.addEventListener('touchmove', onMove);
        window.addEventListener('touchend', onUp);
    };

    // Hue Drag
    const handleHueMove = useCallback((e: MouseEvent | TouchEvent) => {
        if (!hueSliderRef.current) return;
        const rect = hueSliderRef.current.getBoundingClientRect();
        const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
        const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
        const newHue = Math.round((x / rect.width) * 360);

        setHue(newHue);
        updateColorFromHsv(newHue, sat, val);
    }, [sat, val, updateColorFromHsv]);

    const handleHueMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
        handleHueMove(e.nativeEvent);
        const onMove = (moveEvt: MouseEvent | TouchEvent) => handleHueMove(moveEvt);
        const onUp = () => {
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
            window.removeEventListener('touchmove', onMove);
            window.removeEventListener('touchend', onUp);
        };
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
        window.addEventListener('touchmove', onMove);
        window.addEventListener('touchend', onUp);
    };

    // Alpha Drag
    const handleAlphaMove = useCallback((e: MouseEvent | TouchEvent) => {
        if (!alphaSliderRef.current) return;
        const rect = alphaSliderRef.current.getBoundingClientRect();
        const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
        const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
        const newAlpha = Math.round((x / rect.width) * 100);

        onChangeOpacity(newAlpha);
    }, [onChangeOpacity]);

    const handleAlphaMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
        handleAlphaMove(e.nativeEvent);
        const onMove = (moveEvt: MouseEvent | TouchEvent) => handleAlphaMove(moveEvt);
        const onUp = () => {
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
            window.removeEventListener('touchmove', onMove);
            window.removeEventListener('touchend', onUp);
        };
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
        window.addEventListener('touchmove', onMove);
        window.addEventListener('touchend', onUp);
    };

    // EyeDropper API
    const handleEyeDropper = async () => {
        if (typeof window !== 'undefined' && 'EyeDropper' in window) {
            try {
                // @ts-expect-error EyeDropper API
                const eyeDropper = new window.EyeDropper();
                const result = await eyeDropper.open();
                if (result?.sRGBHex) {
                    onChangeColor(result.sRGBHex);
                }
            } catch {
                // Cancelled
            }
        }
    };

    const currentRgb = hsvToRgb(hue, sat, val);
    const contrastRatio = getContrastRatio(currentRgb.r, currentRgb.g, currentRgb.b);
    const pureHueHex = rgbToHex(hsvToRgb(hue, 100, 100).r, hsvToRgb(hue, 100, 100).g, hsvToRgb(hue, 100, 100).b);

    return (
        <div
            ref={popoverRef}
            style={{
                position: 'absolute',
                top: '36px',
                left: '0',
                zIndex: 9999,
                width: '210px',
                backgroundColor: '#2c2c2c',
                borderRadius: '6px',
                boxShadow: '0 12px 28px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(255, 255, 255, 0.08)',
                padding: '8px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                userSelect: 'none',
                fontFamily: 'Inter, system-ui, sans-serif'
            }}
        >
            {/* Header: Contrast Info & WCAG Badge */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#ffffff', fontSize: '11px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                        <circle cx="8" cy="8" r="7" stroke="#ffffff" strokeWidth="1.5" />
                        <path d="M 8 1 A 7 7 0 0 1 8 15 Z" fill="#ffffff" />
                    </svg>
                    <span style={{ fontWeight: 600, fontSize: '10.5px' }}>{contrastRatio} : 1</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '2px', color: '#ffffff', fontSize: '10.5px', fontWeight: 600 }}>
                        <Check size={11} color="#ffffff" strokeWidth={2.5} />
                        <span>AA</span>
                    </div>
                    <SlidersHorizontal size={12} color="#ffffff" style={{ cursor: 'pointer' }} />
                </div>
            </div>

            {/* 2D Canvas with Figma Contrast Curve & Dotted Grid */}
            <div
                ref={canvasRef}
                onMouseDown={handleCanvasMouseDown}
                onTouchStart={handleCanvasMouseDown}
                style={{
                    position: 'relative',
                    width: '100%',
                    height: '135px',
                    borderRadius: '4px',
                    backgroundColor: pureHueHex,
                    backgroundImage: `
                        linear-gradient(to top, #000000, transparent),
                        linear-gradient(to right, #ffffff, transparent)
                    `,
                    cursor: 'crosshair',
                    overflow: 'hidden'
                }}
            >
                {/* Dotted Grid Pattern overlay under curve */}
                <svg viewBox="0 0 200 135" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
                    <defs>
                        <pattern id="figmaDots" x="0" y="0" width="8" height="8" patternUnits="userSpaceOnUse">
                            <circle cx="2" cy="2" r="0.8" fill="#ffffff" opacity="0.3" />
                        </pattern>
                    </defs>

                    <path
                        d="M 0 75 Q 110 45, 200 20 L 200 135 L 0 135 Z"
                        fill="url(#figmaDots)"
                    />

                    <path
                        d="M 0 75 Q 110 45, 200 20"
                        fill="none"
                        stroke="#ffffff"
                        strokeWidth="1.5"
                        opacity="0.8"
                    />
                </svg>

                {/* Draggable Circle Handle */}
                <div
                    style={{
                        position: 'absolute',
                        left: `${sat}%`,
                        top: `${100 - val}%`,
                        transform: 'translate(-50%, -50%)',
                        width: '10px',
                        height: '10px',
                        borderRadius: '50%',
                        backgroundColor: '#ffffff',
                        boxShadow: '0 1px 4px rgba(0,0,0,0.6)',
                        pointerEvents: 'none'
                    }}
                />
            </div>

            {/* Sliders Row: Eyedropper + Hue & Alpha Sliders */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                    type="button"
                    onClick={handleEyeDropper}
                    title="Capturar cor da tela"
                    style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        cursor: 'pointer',
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                    }}
                >
                    <Pipette size={14} />
                </button>

                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {/* Hue Slider Bar */}
                    <div
                        ref={hueSliderRef}
                        onMouseDown={handleHueMouseDown}
                        onTouchStart={handleHueMouseDown}
                        style={{
                            position: 'relative',
                            width: '100%',
                            height: '10px',
                            borderRadius: '4px',
                            background: 'linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)',
                            cursor: 'pointer'
                        }}
                    >
                        <div
                            style={{
                                position: 'absolute',
                                left: `${(hue / 360) * 100}%`,
                                top: '50%',
                                transform: 'translate(-50%, -50%)',
                                width: '10px',
                                height: '10px',
                                borderRadius: '50%',
                                backgroundColor: '#ffffff',
                                boxShadow: '0 1px 3px rgba(0,0,0,0.5)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                pointerEvents: 'none'
                            }}
                        >
                            <div style={{
                                width: '5px',
                                height: '5px',
                                borderRadius: '50%',
                                backgroundColor: pureHueHex
                            }} />
                        </div>
                    </div>

                    {/* Alpha / Opacity Slider Bar (Com Fundo Claro de Xadrez e Opacidade Dinâmica) */}
                    <div
                        ref={alphaSliderRef}
                        onMouseDown={handleAlphaMouseDown}
                        onTouchStart={handleAlphaMouseDown}
                        style={{
                            position: 'relative',
                            width: '100%',
                            height: '10px',
                            borderRadius: '4px',
                            backgroundImage: `
                                linear-gradient(to right, transparent, ${color}),
                                repeating-conic-gradient(#e0e0e0 0% 25%, #ffffff 0% 50%) 0% 0% / 6px 6px
                            `,
                            cursor: 'pointer'
                        }}
                    >
                        <div
                            style={{
                                position: 'absolute',
                                left: `${opacity}%`,
                                top: '50%',
                                transform: 'translate(-50%, -50%)',
                                width: '10px',
                                height: '10px',
                                borderRadius: '50%',
                                border: '2px solid #ffffff',
                                backgroundColor: color,
                                opacity: opacity / 100,
                                boxShadow: '0 1px 3px rgba(0,0,0,0.5)',
                                pointerEvents: 'none',
                                transition: 'left 0.05s linear, opacity 0.05s linear'
                            }}
                        />
                    </div>
                </div>
            </div>

            {/* Bottom Format & Input Row */}
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                {/* Format Dropdown Button */}
                <div style={{ position: 'relative' }}>
                    <button
                        type="button"
                        onClick={() => setFormatOpen(!formatOpen)}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '3px',
                            height: '26px',
                            padding: '0 6px',
                            backgroundColor: '#383838',
                            borderRadius: '4px',
                            border: '1px solid rgba(255, 255, 255, 0.12)',
                            color: '#ffffff',
                            fontSize: '10.5px',
                            fontWeight: 600,
                            cursor: 'pointer'
                        }}
                    >
                        <span>{format}</span>
                        <ChevronDown size={11} color="#ffffff" />
                    </button>

                    {formatOpen && (
                        <div style={{
                            position: 'absolute',
                            bottom: '30px',
                            left: 0,
                            backgroundColor: '#383838',
                            borderRadius: '4px',
                            border: '1px solid rgba(255,255,255,0.15)',
                            padding: '3px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '2px',
                            zIndex: 10
                        }}>
                            {(['Hex', 'RGB', 'HSL'] as const).map((f) => (
                                <button
                                    key={f}
                                    type="button"
                                    onClick={() => {
                                        setFormat(f);
                                        setFormatOpen(false);
                                    }}
                                    style={{
                                        padding: '3px 8px',
                                        backgroundColor: format === f ? 'rgba(255,255,255,0.15)' : 'transparent',
                                        border: 'none',
                                        borderRadius: '3px',
                                        color: '#ffffff',
                                        fontSize: '10.5px',
                                        fontWeight: 500,
                                        cursor: 'pointer',
                                        textAlign: 'left'
                                    }}
                                >
                                    {f}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Combined Inputs Box: Value + Opacity */}
                <div style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    height: '26px',
                    backgroundColor: '#383838',
                    borderRadius: '4px',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    overflow: 'hidden'
                }}>
                    <input
                        type="text"
                        value={
                            format === 'Hex'
                                ? color.replace('#', '').toUpperCase()
                                : format === 'RGB'
                                    ? `${currentRgb.r}, ${currentRgb.g}, ${currentRgb.b}`
                                    : `${hue}°, ${sat}%, ${val}%`
                        }
                        onChange={(e) => {
                            if (format === 'Hex') {
                                const valStr = e.target.value;
                                onChangeColor(valStr.startsWith('#') ? valStr : `#${valStr}`);
                            }
                        }}
                        style={{
                            flex: 1,
                            background: 'none',
                            border: 'none',
                            color: '#ffffff',
                            fontSize: '10.5px',
                            fontWeight: 600,
                            outline: 'none',
                            textTransform: 'uppercase',
                            textAlign: 'center',
                            padding: '0 2px'
                        }}
                    />

                    <div style={{ width: '1px', height: '12px', backgroundColor: 'rgba(255, 255, 255, 0.15)' }} />

                    <div style={{ display: 'flex', alignItems: 'center', width: '44px', padding: '0 2px' }}>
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
                                fontSize: '10.5px',
                                fontWeight: 600,
                                outline: 'none',
                                textAlign: 'center'
                            }}
                        />
                        <span style={{ color: '#a1a1aa', fontSize: '10px' }}>%</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
