'use client';

import React from 'react';
import {
    MousePointer,
    Image as ImageIcon,
    Type,
    Square,
    EyeOff,
    RotateCw,
    Palette,
    Trash2,
    Save,
    ArrowLeft,
    Plus
} from 'lucide-react';

interface FigmaToolbarProps {
    onAddImage: () => void;
    onAddText: () => void;
    onAddButton: () => void;
    onAddHotspot: () => void;
    onToggleRotateModal: () => void;
    onDeleteSelected?: () => void;
    onSave: () => void;
    onBack: () => void;
    hasSelection: boolean;
    saving?: boolean;
}

export const FigmaToolbar: React.FC<FigmaToolbarProps> = ({
    onAddImage,
    onAddText,
    onAddButton,
    onAddHotspot,
    onToggleRotateModal,
    onDeleteSelected,
    onSave,
    onBack,
    hasSelection,
    saving = false
}) => {
    const btnStyle = (active: boolean = false): React.CSSProperties => ({
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '6px',
        height: '36px',
        padding: '0 12px',
        borderRadius: '8px',
        backgroundColor: active ? 'rgba(249, 115, 22, 0.2)' : 'rgba(255, 255, 255, 0.06)',
        color: active ? '#f97316' : 'var(--text-primary)',
        border: 'none',
        fontSize: '12.5px',
        fontWeight: 600,
        cursor: 'pointer',
        transition: 'all 0.2s ease'
    });

    return (
        <div
            style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 12px',
                backgroundColor: 'var(--card-bg, #18181b)',
                borderRadius: '12px',
                border: '1px solid var(--border, rgba(255, 255, 255, 0.08))',
                gap: '8px',
                flexWrap: 'wrap'
            }}
        >
            {/* Left Back Button */}
            <button type="button" onClick={onBack} style={btnStyle(false)}>
                <ArrowLeft size={16} />
                <span>Voltar</span>
            </button>

            {/* Middle Figma Main Tools */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: 'rgba(0, 0, 0, 0.2)', padding: '4px', borderRadius: '10px' }}>
                <button type="button" onClick={onAddImage} style={btnStyle(false)} title="Upload / Ajustar Imagem (I)">
                    <ImageIcon size={16} color="#f97316" />
                    <span>Imagem</span>
                </button>

                <button type="button" onClick={onAddText} style={btnStyle(false)} title="Adicionar Texto (T)">
                    <Type size={16} color="#3b82f6" />
                    <span>Texto</span>
                </button>

                <button type="button" onClick={onAddButton} style={btnStyle(false)} title="Adicionar Botão Visível (B)">
                    <Square size={16} color="#10b981" />
                    <span>Botão</span>
                </button>

                <button type="button" onClick={onAddHotspot} style={btnStyle(false)} title="Adicionar Botão Invisível / Região de Clique (H)">
                    <EyeOff size={16} color="#eab308" />
                    <span>Botão Invisível</span>
                </button>

                <button type="button" onClick={onToggleRotateModal} style={btnStyle(false)} title="Girar & Redimensionar Imagem de Fundo">
                    <RotateCw size={16} color="#ec4899" />
                    <span>Girar / Zoom</span>
                </button>
            </div>

            {/* Right Tools: Delete & Save */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {hasSelection && onDeleteSelected && (
                    <button
                        type="button"
                        onClick={onDeleteSelected}
                        style={{ ...btnStyle(false), backgroundColor: 'rgba(239, 68, 68, 0.15)', color: '#ef4444' }}
                    >
                        <Trash2 size={16} />
                        <span>Excluir</span>
                    </button>
                )}

                <button
                    type="button"
                    onClick={onSave}
                    disabled={saving}
                    style={{ ...btnStyle(true), backgroundColor: '#f97316', color: '#ffffff' }}
                >
                    <Save size={16} />
                    <span>{saving ? 'Salvando...' : 'Salvar Banner'}</span>
                </button>
            </div>
        </div>
    );
};
