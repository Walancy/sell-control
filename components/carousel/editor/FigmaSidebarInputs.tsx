"use client";

import React, { useState } from 'react';
import { Eye, EyeOff, Minus } from 'lucide-react';

interface SidebarPillInputProps {
    label?: string | React.ReactNode;
    value: string | number;
    onChange?: (val: string) => void;
    width?: string;
    flex?: number;
    unit?: string;
    tag?: string;
    title?: string;
    min?: number;
    max?: number;
    step?: number;
}

export function SidebarPillInput({
    label,
    value,
    onChange,
    width,
    flex = 1,
    unit,
    tag,
    title,
    min,
    max,
    step
}: SidebarPillInputProps) {
    const [unitHovered, setUnitHovered] = useState(false);
    const [labelHovered, setLabelHovered] = useState(false);

    const minBound = min !== undefined ? min : 0;
    const maxBound = max !== undefined ? max : (unit === '%' ? 100 : (unit === '°' ? 360 : undefined));

    const handleScrubMouseDown = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (!onChange) return;

        const startX = e.clientX;
        const initialVal = parseFloat(String(value)) || 0;

        const handleMouseMove = (moveEvt: MouseEvent) => {
            const deltaX = moveEvt.clientX - startX;
            if (step) {
                const stepsCount = Math.round(deltaX / 8);
                let rawNew = Math.round((initialVal + stepsCount * step) / step) * step;
                if (minBound !== undefined) rawNew = Math.max(minBound, rawNew);
                if (maxBound !== undefined) rawNew = Math.min(maxBound, rawNew);
                onChange(rawNew.toString());
                return;
            }
            const multiplier = moveEvt.shiftKey ? 10 : (moveEvt.altKey ? 0.1 : 1);
            let rawNew = Math.round((initialVal + deltaX * multiplier) * 10) / 10;
            if (minBound !== undefined) rawNew = Math.max(minBound, rawNew);
            if (maxBound !== undefined) rawNew = Math.min(maxBound, rawNew);
            onChange(rawNew.toString());
        };

        const handleMouseUp = () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
            document.body.style.cursor = 'default';
        };

        document.body.style.cursor = 'ew-resize';
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!onChange) return;
        const valStr = e.target.value;
        const num = parseFloat(valStr);
        if (!isNaN(num) && maxBound !== undefined && num > maxBound) {
            onChange(maxBound.toString());
            return;
        }
        onChange(valStr);
    };

    return (
        <div title={title} style={{
            display: 'flex',
            alignItems: 'center',
            height: '30px',
            backgroundColor: '#27272a',
            borderRadius: '6px',
            padding: '0 8px',
            flex: flex,
            width: width || 'auto',
            minWidth: 0,
            boxSizing: 'border-box'
        }}>
            {label && (
                <span
                    onMouseEnter={() => setLabelHovered(true)}
                    onMouseLeave={() => setLabelHovered(false)}
                    onMouseDown={handleScrubMouseDown}
                    style={{
                        color: labelHovered ? '#ffffff' : '#a1a1aa',
                        backgroundColor: labelHovered ? 'rgba(255, 255, 255, 0.12)' : 'transparent',
                        borderRadius: '3px',
                        padding: '1px 3px',
                        marginRight: '2px',
                        fontWeight: 400,
                        fontSize: '11px',
                        display: 'flex',
                        alignItems: 'center',
                        cursor: 'ew-resize',
                        userSelect: 'none',
                        transition: 'all 0.15s ease'
                    }}
                >
                    {label}
                </span>
            )}
            <input
                type="text"
                value={value}
                onChange={handleInputChange}
                style={{
                    width: '100%',
                    background: 'none',
                    border: 'none',
                    color: '#ffffff',
                    fontSize: '11px',
                    fontWeight: 400,
                    outline: 'none',
                    textAlign: 'center'
                }}
            />
            {tag && (
                <span style={{ color: '#a1a1aa', fontSize: '10px', marginLeft: '4px', fontWeight: 400 }}>
                    {tag}
                </span>
            )}
            {unit && (
                <span
                    onMouseEnter={() => setUnitHovered(true)}
                    onMouseLeave={() => setUnitHovered(false)}
                    onMouseDown={handleScrubMouseDown}
                    style={{
                        color: unitHovered ? '#ffffff' : '#a1a1aa',
                        backgroundColor: unitHovered ? 'rgba(255, 255, 255, 0.12)' : 'transparent',
                        borderRadius: '3px',
                        padding: '1px 3px',
                        marginLeft: '1px',
                        fontWeight: unitHovered ? 500 : 400,
                        fontSize: '11px',
                        cursor: 'ew-resize',
                        userSelect: 'none',
                        transition: 'all 0.15s ease'
                    }}
                >
                    {unit}
                </span>
            )}
        </div>
    );
}

interface SidebarSliderInputProps {
    label?: string | React.ReactNode;
    value: number;
    onChange: (val: number) => void;
    min?: number;
    max?: number;
    unit?: string;
    title?: string;
}

export function SidebarSliderInput({
    label,
    value,
    onChange,
    min = 0,
    max = 40,
    unit = 'px',
    title
}: SidebarSliderInputProps) {
    return (
        <div title={title} style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            height: '30px',
            backgroundColor: '#27272a',
            borderRadius: '6px',
            padding: '0 8px',
            width: '100%',
            boxSizing: 'border-box'
        }}>
            {label && (
                <span style={{ color: '#a1a1aa', fontSize: '11px', display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                    {label}
                </span>
            )}
            <input
                type="range"
                min={min}
                max={max}
                value={value}
                onChange={(e) => onChange(Number(e.target.value))}
                style={{
                    flex: 1,
                    accentColor: '#007af5',
                    cursor: 'pointer',
                    height: '4px'
                }}
            />
            <span style={{ color: '#ffffff', fontSize: '11px', fontFamily: 'monospace', flexShrink: 0 }}>
                {value}{unit}
            </span>
        </div>
    );
}

interface FillRowProps {
    isImage?: boolean;
    name: string;
    opacity: number;
    disabled?: boolean;
}

export function FillRow({ isImage, name, opacity, disabled = false }: FillRowProps) {
    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            width: '100%',
            opacity: disabled ? 0.45 : 1
        }}>
            {/* Unified Dark Pill Container */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                height: '30px',
                backgroundColor: '#27272a',
                borderRadius: '6px',
                padding: '0 8px',
                flex: 1,
                boxSizing: 'border-box'
            }}>
                {/* Left Swatch Icon */}
                {isImage ? (
                    <div style={{
                        width: '16px',
                        height: '12px',
                        borderRadius: '2px',
                        background: 'linear-gradient(to bottom, #ffffff 30%, #1f1f23 30%, #1f1f23 70%, #ffffff 70%)',
                        marginRight: '8px',
                        flexShrink: 0
                    }} />
                ) : (
                    <div style={{
                        width: '14px',
                        height: '14px',
                        borderRadius: '2px',
                        background: 'linear-gradient(to right, #000000 50%, #71717a 50%)',
                        marginRight: '8px',
                        flexShrink: 0
                    }} />
                )}

                {/* Hex or Name Text */}
                <span style={{
                    color: '#ffffff',
                    fontSize: '11px',
                    fontWeight: 400,
                    flex: 1,
                    fontFamily: 'sans-serif'
                }}>
                    {name}
                </span>

                {/* Vertical Divider */}
                <div style={{
                    width: '1px',
                    height: '14px',
                    backgroundColor: '#3f3f46',
                    margin: '0 8px'
                }} />

                {/* Opacity Value */}
                <span style={{ color: '#ffffff', fontSize: '11px', fontWeight: 400 }}>
                    {opacity}
                </span>
                <span style={{ color: '#ffffff', fontSize: '11px', fontWeight: 400, marginLeft: '4px' }}>
                    %
                </span>
            </div>

            {/* Action Buttons Outside Pill */}
            <button type="button" style={sidebarIconBtnStyle} title="Visibilidade">
                {disabled ? <EyeOff size={14} color="#a1a1aa" /> : <Eye size={14} color="#a1a1aa" />}
            </button>
            <button type="button" style={sidebarIconBtnStyle} title="Remover">
                <Minus size={14} color="#a1a1aa" />
            </button>
        </div>
    );
}

export const sidebarIconBtnStyle: React.CSSProperties = {
    width: '24px',
    height: '24px',
    borderRadius: '4px',
    border: 'none',
    backgroundColor: 'transparent',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    flexShrink: 0
};
