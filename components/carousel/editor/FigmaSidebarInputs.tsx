"use client";

import React from 'react';
import { Eye, EyeOff, Minus } from 'lucide-react';

interface SidebarPillInputProps {
    label?: string;
    value: string | number;
    onChange?: (val: string) => void;
    width?: string;
    flex?: number;
    unit?: string;
    tag?: string;
}

export function SidebarPillInput({
    label,
    value,
    onChange,
    width,
    flex = 1,
    unit,
    tag
}: SidebarPillInputProps) {
    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            height: '30px',
            backgroundColor: '#27272a',
            borderRadius: '6px',
            padding: '0 8px',
            flex: flex,
            width: width || 'auto',
            boxSizing: 'border-box'
        }}>
            {label && (
                <span style={{
                    color: '#a1a1aa',
                    marginRight: '4px',
                    fontWeight: 400,
                    fontSize: '11px'
                }}>
                    {label}
                </span>
            )}
            <input
                type="text"
                value={value}
                onChange={(e) => onChange?.(e.target.value)}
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
            {tag && (
                <span style={{ color: '#a1a1aa', fontSize: '10px', marginLeft: '4px', fontWeight: 400 }}>
                    {tag}
                </span>
            )}
            {unit && (
                <span style={{ color: '#a1a1aa', fontSize: '11px', marginLeft: '2px', fontWeight: 400 }}>
                    {unit}
                </span>
            )}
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
