"use client";

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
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
    const [popoverPos, setPopoverPos] = useState({ top: 0, left: 0 });
    const triggerRef = useRef<HTMLDivElement>(null);
    const hexVal = (color || '#ffffff').toUpperCase();

    const updatePosition = () => {
        if (triggerRef.current) {
            const rect = triggerRef.current.getBoundingClientRect();
            const calculatedLeft = Math.max(10, rect.right - 210);
            setPopoverPos({
                top: rect.bottom + 6,
                left: calculatedLeft
            });
        }
    };

    const togglePicker = () => {
        if (!showPicker) {
            updatePosition();
        }
        setShowPicker(!showPicker);
    };

    useEffect(() => {
        if (!showPicker) return;
        const handleScrollOrResize = () => updatePosition();
        window.addEventListener('scroll', handleScrollOrResize, true);
        window.addEventListener('resize', handleScrollOrResize);
        return () => {
            window.removeEventListener('scroll', handleScrollOrResize, true);
            window.removeEventListener('resize', handleScrollOrResize);
        };
    }, [showPicker]);

    return (
        <div ref={triggerRef} style={{ position: 'relative' }}>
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
                    onClick={togglePicker}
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

            {showPicker && typeof window !== 'undefined' && createPortal(
                <div style={{ position: 'fixed', left: `${popoverPos.left}px`, top: `${popoverPos.top}px`, zIndex: 999999 }}>
                    <FigmaColorPickerPopover
                        color={hexVal}
                        opacity={opacity}
                        onChangeColor={onChangeColor}
                        onChangeOpacity={(op) => onChangeOpacity?.(op)}
                        onClose={() => setShowPicker(false)}
                        style={{ position: 'relative', top: 0, left: 0, right: 'auto' }}
                    />
                </div>,
                document.body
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
