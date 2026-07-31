"use client";

import React, { useState } from 'react';
import {
    MousePointer2,
    Type,
    Undo2,
    Redo2,
    Monitor,
    Tablet,
    Smartphone
} from 'lucide-react';

interface FigmaFloatingToolbarProps {
    activeTool?: string;
    onSelectTool?: (toolId: string) => void;
    onUndo?: () => void;
    onRedo?: () => void;
    canUndo?: boolean;
    canRedo?: boolean;
    activeBreakpoint?: 'desktop' | 'tablet' | 'mobile';
    onChangeBreakpoint?: (breakpoint: 'desktop' | 'tablet' | 'mobile') => void;
}

export function FigmaFloatingToolbar({
    activeTool = 'select',
    onSelectTool,
    onUndo,
    onRedo,
    canUndo = false,
    canRedo = false,
    activeBreakpoint = 'desktop',
    onChangeBreakpoint
}: FigmaFloatingToolbarProps) {
    const [currentTool, setCurrentTool] = useState(activeTool);

    const handleToolClick = (id: string) => {
        setCurrentTool(id);
        onSelectTool?.(id);
    };

    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '2px',
            backgroundColor: '#27272a',
            padding: '4px',
            borderRadius: '8px',
            border: 'none',
            userSelect: 'none'
        }}>
            {/* Viewport Breakpoint Switchers (Desktop / Tablet / Mobile) */}
            <button
                type="button"
                title="Visualização Desktop (100%)"
                onClick={() => onChangeBreakpoint?.('desktop')}
                style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '6px',
                    border: 'none',
                    backgroundColor: activeBreakpoint === 'desktop' ? '#007af5' : 'transparent',
                    color: activeBreakpoint === 'desktop' ? '#ffffff' : '#a1a1aa',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.15s ease'
                }}
            >
                <Monitor size={15} />
            </button>

            <button
                type="button"
                title="Visualização Tablet (768px)"
                onClick={() => onChangeBreakpoint?.('tablet')}
                style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '6px',
                    border: 'none',
                    backgroundColor: activeBreakpoint === 'tablet' ? '#007af5' : 'transparent',
                    color: activeBreakpoint === 'tablet' ? '#ffffff' : '#a1a1aa',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.15s ease'
                }}
            >
                <Tablet size={15} />
            </button>

            <button
                type="button"
                title="Visualização Celular (375px)"
                onClick={() => onChangeBreakpoint?.('mobile')}
                style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '6px',
                    border: 'none',
                    backgroundColor: activeBreakpoint === 'mobile' ? '#007af5' : 'transparent',
                    color: activeBreakpoint === 'mobile' ? '#ffffff' : '#a1a1aa',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.15s ease'
                }}
            >
                <Smartphone size={15} />
            </button>

            {/* Vertical Divider */}
            <div style={{ width: '1px', height: '16px', backgroundColor: 'rgba(255, 255, 255, 0.12)', margin: '0 3px' }} />

            {/* Undo / Redo */}
            <button
                type="button"
                title="Desfazer (Ctrl+Z)"
                onClick={onUndo}
                disabled={!canUndo}
                style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '6px',
                    border: 'none',
                    backgroundColor: 'transparent',
                    color: canUndo ? '#ffffff' : 'rgba(255, 255, 255, 0.3)',
                    cursor: canUndo ? 'pointer' : 'not-allowed',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.15s ease'
                }}
            >
                <Undo2 size={15} />
            </button>

            <button
                type="button"
                title="Refazer (Ctrl+Y)"
                onClick={onRedo}
                disabled={!canRedo}
                style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '6px',
                    border: 'none',
                    backgroundColor: 'transparent',
                    color: canRedo ? '#ffffff' : 'rgba(255, 255, 255, 0.3)',
                    cursor: canRedo ? 'pointer' : 'not-allowed',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.15s ease'
                }}
            >
                <Redo2 size={15} />
            </button>

            {/* Vertical Divider */}
            <div style={{ width: '1px', height: '16px', backgroundColor: 'rgba(255, 255, 255, 0.12)', margin: '0 3px' }} />

            {/* Select Tool */}
            <button
                type="button"
                onClick={() => handleToolClick('select')}
                style={{
                    height: '28px',
                    width: '28px',
                    borderRadius: '6px',
                    border: 'none',
                    backgroundColor: currentTool === 'select' ? '#007af5' : 'transparent',
                    color: currentTool === 'select' ? '#ffffff' : '#a1a1aa',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                }}
                title="Seleção"
            >
                <MousePointer2 size={15} />
            </button>

            {/* Text Tool */}
            <button
                type="button"
                onClick={() => handleToolClick('text')}
                style={{
                    height: '28px',
                    width: '28px',
                    borderRadius: '6px',
                    border: 'none',
                    backgroundColor: currentTool === 'text' ? '#007af5' : 'transparent',
                    color: currentTool === 'text' ? '#ffffff' : '#a1a1aa',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                }}
                title="Texto"
            >
                <Type size={15} />
            </button>
        </div>
    );
}
