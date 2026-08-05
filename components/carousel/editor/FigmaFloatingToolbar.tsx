"use client";

import React, { useState, useRef } from 'react';
import { MousePointer2, Type, Image as ImageIcon, Undo2, Redo2, Monitor, Tablet, Smartphone, Scale } from 'lucide-react';

interface FigmaFloatingToolbarProps {
    activeTool?: string;
    onSelectTool?: (toolId: string) => void;
    onInsertImage?: (dataUrl: string) => void;
    onUndo?: () => void;
    onRedo?: () => void;
    canUndo?: boolean;
    canRedo?: boolean;
    activeBreakpoint?: 'desktop' | 'tablet' | 'mobile';
    onChangeBreakpoint?: (breakpoint: 'desktop' | 'tablet' | 'mobile') => void;
    isScaleMode?: boolean;
    onToggleScaleMode?: () => void;
}

export function FigmaFloatingToolbar({
    activeTool = 'select',
    onSelectTool,
    onInsertImage,
    onUndo,
    onRedo,
    canUndo = false,
    canRedo = false,
    activeBreakpoint = 'desktop',
    onChangeBreakpoint,
    isScaleMode = false,
    onToggleScaleMode
}: FigmaFloatingToolbarProps) {
    const [currentTool, setCurrentTool] = useState(activeTool);
    const imageInputRef = useRef<HTMLInputElement>(null);

    const handleToolClick = (id: string) => {
        setCurrentTool(id);
        onSelectTool?.(id);
    };

    const handleImageFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const result = event.target?.result as string;
                if (result) onInsertImage?.(result);
            };
            reader.readAsDataURL(file);
        }
        e.target.value = '';
    };

    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '2px', backgroundColor: '#27272a', padding: '4px', borderRadius: '8px', userSelect: 'none' }}>
            <button type="button" title="Desktop" onClick={() => onChangeBreakpoint?.('desktop')} style={{ width: '28px', height: '28px', borderRadius: '6px', border: 'none', backgroundColor: activeBreakpoint === 'desktop' ? '#007af5' : 'transparent', color: activeBreakpoint === 'desktop' ? '#ffffff' : '#a1a1aa', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Monitor size={15} />
            </button>
            <button type="button" title="Tablet" onClick={() => onChangeBreakpoint?.('tablet')} style={{ width: '28px', height: '28px', borderRadius: '6px', border: 'none', backgroundColor: activeBreakpoint === 'tablet' ? '#007af5' : 'transparent', color: activeBreakpoint === 'tablet' ? '#ffffff' : '#a1a1aa', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Tablet size={15} />
            </button>
            <button type="button" title="Celular" onClick={() => onChangeBreakpoint?.('mobile')} style={{ width: '28px', height: '28px', borderRadius: '6px', border: 'none', backgroundColor: activeBreakpoint === 'mobile' ? '#007af5' : 'transparent', color: activeBreakpoint === 'mobile' ? '#ffffff' : '#a1a1aa', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Smartphone size={15} />
            </button>

            <div style={{ width: '1px', height: '16px', backgroundColor: 'rgba(255, 255, 255, 0.12)', margin: '0 3px' }} />

            <button type="button" title="Desfazer (Ctrl+Z)" onClick={onUndo} disabled={!canUndo} style={{ width: '28px', height: '28px', borderRadius: '6px', border: 'none', backgroundColor: 'transparent', color: canUndo ? '#ffffff' : 'rgba(255, 255, 255, 0.3)', cursor: canUndo ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Undo2 size={15} />
            </button>
            <button type="button" title="Refazer (Ctrl+Y)" onClick={onRedo} disabled={!canRedo} style={{ width: '28px', height: '28px', borderRadius: '6px', border: 'none', backgroundColor: 'transparent', color: canRedo ? '#ffffff' : 'rgba(255, 255, 255, 0.3)', cursor: canRedo ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Redo2 size={15} />
            </button>

            <div style={{ width: '1px', height: '16px', backgroundColor: 'rgba(255, 255, 255, 0.12)', margin: '0 3px' }} />

            <button type="button" onClick={() => handleToolClick('select')} style={{ height: '28px', width: '28px', borderRadius: '6px', border: 'none', backgroundColor: currentTool === 'select' && !isScaleMode ? '#007af5' : 'transparent', color: currentTool === 'select' && !isScaleMode ? '#ffffff' : '#a1a1aa', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }} title="Seleção (V)">
                <MousePointer2 size={15} />
            </button>

            <button type="button" onClick={onToggleScaleMode} style={{ height: '28px', padding: '0 6px', borderRadius: '6px', border: 'none', backgroundColor: isScaleMode ? '#007af5' : 'transparent', color: isScaleMode ? '#ffffff' : '#a1a1aa', display: 'flex', alignItems: 'center', gap: '3px', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }} title="Modo Escala de Conteúdo (Tecla K)">
                <Scale size={14} />
                <span>K</span>
            </button>

            <button type="button" onClick={() => handleToolClick('text')} style={{ height: '28px', width: '28px', borderRadius: '6px', border: 'none', backgroundColor: currentTool === 'text' ? '#007af5' : 'transparent', color: currentTool === 'text' ? '#ffffff' : '#a1a1aa', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }} title="Texto">
                <Type size={15} />
            </button>

            <input
                ref={imageInputRef}
                type="file"
                accept="image/png"
                onChange={handleImageFileSelected}
                style={{ display: 'none' }}
            />
            <button type="button" onClick={() => imageInputRef.current?.click()} style={{ height: '28px', width: '28px', borderRadius: '6px', border: 'none', backgroundColor: 'transparent', color: '#a1a1aa', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }} title="Inserir Imagem (PNG)">
                <ImageIcon size={15} />
            </button>
        </div>
    );
}
