"use client";

import React from 'react';
import { Save } from 'lucide-react';

interface FigmaEditorFooterProps {
    onUndo?: () => void;
    onRedo?: () => void;
    canUndo?: boolean;
    canRedo?: boolean;
    onSave?: () => void;
    saving?: boolean;
}

export function FigmaEditorFooter({
    onSave,
    saving = false
}: FigmaEditorFooterProps) {
    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            width: '100%',
            padding: '4px 0',
            userSelect: 'none'
        }}>
            {/* Bottom Right Orange Button */}
            <button
                type="button"
                onClick={onSave}
                disabled={saving}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    height: '34px',
                    padding: '0 16px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: '#ff6b00',
                    color: '#ffffff',
                    fontSize: '13px',
                    fontWeight: 400,
                    cursor: saving ? 'not-allowed' : 'pointer',
                    opacity: saving ? 0.7 : 1,
                    transition: 'all 0.15s ease'
                }}
            >
                <Save size={15} />
                <span>{saving ? 'Salvando...' : 'Salvar Banner'}</span>
            </button>
        </div>
    );
}
