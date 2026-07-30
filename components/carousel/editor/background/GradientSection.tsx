"use client";

import React, { useState, useRef, useCallback } from 'react';
import { GradientType, ColorStop } from './types';
import { Slider } from '@/components/ui/Slider';
import { FigmaColorPickerPopover } from './FigmaColorPickerPopover';
import { Plus, Trash2 } from 'lucide-react';

interface GradientSectionProps {
    type: GradientType;
    onChangeType: (t: GradientType) => void;
    angle: number;
    onChangeAngle: (a: number) => void;
    stops: ColorStop[];
    onChangeStops: (stops: ColorStop[]) => void;
}

export function GradientSection({
    type,
    onChangeType,
    angle,
    onChangeAngle,
    stops,
    onChangeStops
}: GradientSectionProps) {
    const [selectedStopId, setSelectedStopId] = useState<string>(stops[0]?.id || '1');
    const [showColorPicker, setShowColorPicker] = useState<boolean>(false);
    const gradientBarRef = useRef<HTMLDivElement>(null);

    const types: Array<{ id: GradientType; label: string }> = [
        { id: 'linear', label: 'Linear' },
        { id: 'radial', label: 'Radial' },
        { id: 'conic', label: 'Cônico' }
    ];

    const presets = [
        { name: 'Sunset', colors: ['#ff6b00', '#ff007a'] },
        { name: 'Ocean', colors: ['#007af5', '#00f2fe'] },
        { name: 'Emerald', colors: ['#10b981', '#059669'] },
        { name: 'Cyberpunk', colors: ['#8b5cf6', '#ec4899', '#3b82f6'] },
        { name: 'Midnight', colors: ['#0f172a', '#1e1b4b', '#312e81'] },
        { name: 'Gold', colors: ['#f59e0b', '#d97706', '#78350f'] }
    ];

    const activeStop = stops.find(s => s.id === selectedStopId) || stops[0];

    const handleApplyPreset = (colors: string[]) => {
        const step = 100 / (colors.length - 1);
        const newStops: ColorStop[] = colors.map((c, idx) => ({
            id: String(idx + 1),
            color: c,
            position: Math.round(idx * step)
        }));
        onChangeStops(newStops);
        if (newStops[0]) setSelectedStopId(newStops[0].id);
    };

    const handleAddStopAtPosition = (posPercent: number) => {
        const newId = String(Date.now());
        const newStop: ColorStop = {
            id: newId,
            color: activeStop ? activeStop.color : '#3b82f6',
            position: posPercent
        };
        const updated = [...stops, newStop].sort((a, b) => a.position - b.position);
        onChangeStops(updated);
        setSelectedStopId(newId);
        setShowColorPicker(true);
    };

    const handleRemoveStop = (id: string) => {
        if (stops.length <= 2) return;
        const updated = stops.filter(s => s.id !== id);
        onChangeStops(updated);
        if (selectedStopId === id && updated.length > 0) {
            setSelectedStopId(updated[0].id);
        }
    };

    const handleUpdateStopColor = (id: string, color: string) => {
        const updated = stops.map(s => s.id === id ? { ...s, color } : s);
        onChangeStops(updated);
    };

    const handleUpdateStopPosition = useCallback((id: string, position: number) => {
        const updated = stops.map(s => s.id === id ? { ...s, position } : s);
        onChangeStops(updated);
    }, [stops, onChangeStops]);

    // Drag Handle across the gradient bar with distinction between Click and Drag
    const handleStartDrag = (stopId: string, startEvt: React.MouseEvent | React.TouchEvent) => {
        startEvt.stopPropagation();
        setSelectedStopId(stopId);

        const startX = 'touches' in startEvt ? startEvt.touches[0].clientX : startEvt.clientX;
        const startY = 'touches' in startEvt ? startEvt.touches[0].clientY : startEvt.clientY;
        let hasMoved = false;

        const onMove = (moveEvt: MouseEvent | TouchEvent) => {
            const clientX = 'touches' in moveEvt ? moveEvt.touches[0].clientX : moveEvt.clientX;
            const clientY = 'touches' in moveEvt ? moveEvt.touches[0].clientY : moveEvt.clientY;

            if (Math.hypot(clientX - startX, clientY - startY) > 3) {
                hasMoved = true;
            }

            if (!gradientBarRef.current) return;
            const rect = gradientBarRef.current.getBoundingClientRect();
            const rawPos = ((clientX - rect.left) / rect.width) * 100;
            const clampedPos = Math.round(Math.min(100, Math.max(0, rawPos)));
            handleUpdateStopPosition(stopId, clampedPos);
        };

        const onUp = () => {
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
            window.removeEventListener('touchmove', onMove);
            window.removeEventListener('touchend', onUp);

            // Abria o color picker SOMENTE se foi um clique simples sem arrastar
            if (!hasMoved) {
                setShowColorPicker(true);
            }
        };

        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
        window.addEventListener('touchmove', onMove);
        window.addEventListener('touchend', onUp);
    };

    // Click on empty space of bar to add a new stop at that click position
    const handleBarClick = (e: React.MouseEvent) => {
        if ((e.target as HTMLElement).hasAttribute('data-stop-handle')) return;
        if (!gradientBarRef.current) return;
        const rect = gradientBarRef.current.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const posPercent = Math.round(Math.min(100, Math.max(0, (clickX / rect.width) * 100)));
        handleAddStopAtPosition(posPercent);
    };

    const sortedStops = [...stops].sort((a, b) => a.position - b.position);
    const stopsGradientStr = sortedStops.map(s => `${s.color} ${s.position}%`).join(', ');

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', position: 'relative' }}>
            {/* Gradient Subtypes Selector */}
            <div style={{ display: 'flex', gap: '4px', backgroundColor: '#27272a', padding: '2px', borderRadius: '6px' }}>
                {types.map((t) => (
                    <button
                        key={t.id}
                        type="button"
                        onClick={() => onChangeType(t.id)}
                        style={{
                            flex: 1,
                            height: '24px',
                            borderRadius: '4px',
                            border: 'none',
                            backgroundColor: type === t.id ? '#007af5' : 'transparent',
                            color: type === t.id ? '#ffffff' : '#a1a1aa',
                            fontSize: '11px',
                            fontWeight: 600,
                            cursor: 'pointer'
                        }}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {/* Angle Control (Linear & Conic) */}
            {(type === 'linear' || type === 'conic') && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ color: '#a1a1aa', fontSize: '11px', width: '45px' }}>Ângulo</span>
                    <div style={{ flex: 1 }}>
                        <Slider min={0} max={360} value={angle} onChange={onChangeAngle} />
                    </div>
                    <span style={{ color: '#ffffff', fontSize: '11px', width: '32px', textAlign: 'right', fontWeight: 600 }}>{angle}°</span>

                    {/* Quick Angle Presets */}
                    <div style={{ display: 'flex', gap: '2px' }}>
                        {[0, 90, 180, 270].map(a => (
                            <button
                                key={a}
                                type="button"
                                onClick={() => onChangeAngle(a)}
                                title={`${a}°`}
                                style={{
                                    height: '20px',
                                    padding: '0 4px',
                                    borderRadius: '3px',
                                    border: 'none',
                                    backgroundColor: angle === a ? '#007af5' : '#27272a',
                                    color: '#ffffff',
                                    fontSize: '9.5px',
                                    fontWeight: 600,
                                    cursor: 'pointer'
                                }}
                            >
                                {a}°
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Interactive Slim Gradient Bar with Protruding Drag Handles */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: '#a1a1aa', fontSize: '10px' }}>Barra de Cores</span>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {/* Remove Selected Stop Button */}
                        <button
                            type="button"
                            onClick={() => handleRemoveStop(selectedStopId)}
                            disabled={stops.length <= 2}
                            title="Remover cor selecionada"
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '3px',
                                background: 'none',
                                border: 'none',
                                padding: 0,
                                color: stops.length <= 2 ? '#52525b' : '#ef4444',
                                cursor: stops.length <= 2 ? 'not-allowed' : 'pointer',
                                fontSize: '10px',
                                fontWeight: 600
                            }}
                        >
                            <Trash2 size={12} />
                            <span>Remover</span>
                        </button>

                        {/* Add Stop Button */}
                        <button
                            type="button"
                            onClick={() => handleAddStopAtPosition(50)}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '3px',
                                background: 'none',
                                border: 'none',
                                padding: 0,
                                color: '#007af5',
                                fontSize: '10px',
                                fontWeight: 600,
                                cursor: 'pointer'
                            }}
                        >
                            <Plus size={11} />
                            <span>Adicionar Cor</span>
                        </button>
                    </div>
                </div>

                {/* Slim Bar (Height 12px) */}
                <div
                    ref={gradientBarRef}
                    onClick={handleBarClick}
                    style={{
                        position: 'relative',
                        height: '12px',
                        borderRadius: '6px',
                        background: `linear-gradient(90deg, ${stopsGradientStr})`,
                        border: '1px solid rgba(255, 255, 255, 0.15)',
                        margin: '8px 0',
                        cursor: 'crosshair'
                    }}
                >
                    {/* Protruding Handle Circles (Size 18px x 18px) */}
                    {sortedStops.map((stop) => {
                        const isSelected = stop.id === selectedStopId;
                        return (
                            <div
                                key={stop.id}
                                data-stop-handle="true"
                                onMouseDown={(e) => handleStartDrag(stop.id, e)}
                                onTouchStart={(e) => handleStartDrag(stop.id, e)}
                                title={`Cor: ${stop.color} (${stop.position}%) - Clique para trocar a cor, arraste para mover`}
                                style={{
                                    position: 'absolute',
                                    left: `${stop.position}%`,
                                    top: '50%',
                                    transform: 'translate(-50%, -50%)',
                                    width: '18px',
                                    height: '18px',
                                    borderRadius: '50%',
                                    backgroundColor: stop.color,
                                    border: isSelected ? '3px solid #007af5' : '3px solid #ffffff',
                                    boxShadow: isSelected ? '0 0 0 2px rgba(0, 122, 245, 0.5), 0 2px 6px rgba(0,0,0,0.7)' : '0 2px 5px rgba(0,0,0,0.6)',
                                    cursor: 'ew-resize',
                                    zIndex: isSelected ? 10 : 3
                                }}
                            />
                        );
                    })}
                </div>
            </div>

            {/* Figma Color Picker Popover for Active Stop */}
            {showColorPicker && activeStop && (
                <FigmaColorPickerPopover
                    color={activeStop.color}
                    opacity={100}
                    onChangeColor={(hex) => handleUpdateStopColor(activeStop.id, hex)}
                    onChangeOpacity={() => { }}
                    onClose={() => setShowColorPicker(false)}
                />
            )}

            {/* Presets */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span style={{ color: '#a1a1aa', fontSize: '10px' }}>Presets de Gradiente</span>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '4px' }}>
                    {presets.map((p) => (
                        <button
                            key={p.name}
                            type="button"
                            onClick={() => handleApplyPreset(p.colors)}
                            style={{
                                height: '22px',
                                borderRadius: '4px',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                background: `linear-gradient(90deg, ${p.colors.join(', ')})`,
                                cursor: 'pointer'
                            }}
                            title={p.name}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
