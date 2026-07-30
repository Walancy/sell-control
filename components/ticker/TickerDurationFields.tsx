"use client";

import React from 'react';
import { Calendar } from 'lucide-react';
import { TickerItem } from './types';

interface TickerDurationFieldsProps {
    editingItem: Partial<TickerItem>;
    setEditingItem: React.Dispatch<React.SetStateAction<Partial<TickerItem>>>;
}

const formatDateForInput = (isoStr?: string | null) => {
    if (!isoStr) return '';
    try {
        const d = new Date(isoStr);
        if (isNaN(d.getTime())) return '';
        const pad = (n: number) => n < 10 ? '0' + n : n;
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    } catch {
        return '';
    }
};

export const TickerDurationFields: React.FC<TickerDurationFieldsProps> = ({
    editingItem,
    setEditingItem
}) => {
    const handleQuickPreset = (days: number | null) => {
        const now = new Date();
        if (days === null) {
            setEditingItem(prev => ({ ...prev, starts_at: null, expires_at: null }));
        } else {
            const expireDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
            setEditingItem(prev => ({
                ...prev,
                starts_at: prev.starts_at || now.toISOString(),
                expires_at: expireDate.toISOString()
            }));
        }
    };

    return (
        <div style={{
            border: '1px solid var(--border)',
            borderRadius: '12px',
            padding: '1rem',
            backgroundColor: 'rgba(255, 255, 255, 0.02)'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Calendar size={16} color="#f97316" />
                    <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                        Programação de Exibição (Duração)
                    </span>
                </div>

                {/* Quick Presets */}
                <div style={{ display: 'flex', gap: '4px' }}>
                    <button
                        type="button"
                        onClick={() => handleQuickPreset(null)}
                        style={{
                            fontSize: '10.5px',
                            fontWeight: 600,
                            padding: '2px 7px',
                            borderRadius: '6px',
                            border: '1px solid var(--border)',
                            backgroundColor: !editingItem.expires_at ? 'rgba(249, 115, 22, 0.12)' : 'transparent',
                            color: !editingItem.expires_at ? '#f97316' : 'var(--text-muted)',
                            cursor: 'pointer'
                        }}
                    >
                        Sem limite
                    </button>
                    <button
                        type="button"
                        onClick={() => handleQuickPreset(1)}
                        style={{
                            fontSize: '10.5px',
                            fontWeight: 600,
                            padding: '2px 7px',
                            borderRadius: '6px',
                            border: '1px solid var(--border)',
                            backgroundColor: 'transparent',
                            color: 'var(--text-muted)',
                            cursor: 'pointer'
                        }}
                    >
                        +24h
                    </button>
                    <button
                        type="button"
                        onClick={() => handleQuickPreset(7)}
                        style={{
                            fontSize: '10.5px',
                            fontWeight: 600,
                            padding: '2px 7px',
                            borderRadius: '6px',
                            border: '1px solid var(--border)',
                            backgroundColor: 'transparent',
                            color: 'var(--text-muted)',
                            cursor: 'pointer'
                        }}
                    >
                        +7 dias
                    </button>
                    <button
                        type="button"
                        onClick={() => handleQuickPreset(30)}
                        style={{
                            fontSize: '10.5px',
                            fontWeight: 600,
                            padding: '2px 7px',
                            borderRadius: '6px',
                            border: '1px solid var(--border)',
                            backgroundColor: 'transparent',
                            color: 'var(--text-muted)',
                            cursor: 'pointer'
                        }}
                    >
                        +30 dias
                    </button>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                    <label style={{ fontSize: '11.5px', fontWeight: 500, color: 'var(--text-muted)', marginBottom: '5px', display: 'block' }}>
                        Início da Exibição
                    </label>
                    <input
                        type="datetime-local"
                        value={formatDateForInput(editingItem.starts_at)}
                        onChange={e => setEditingItem(prev => ({ ...prev, starts_at: e.target.value ? new Date(e.target.value).toISOString() : null }))}
                        className="custom-datetime-input"
                    />
                </div>

                <div>
                    <label style={{ fontSize: '11.5px', fontWeight: 500, color: 'var(--text-muted)', marginBottom: '5px', display: 'block' }}>
                        Término da Exibição (Validade)
                    </label>
                    <input
                        type="datetime-local"
                        value={formatDateForInput(editingItem.expires_at)}
                        onChange={e => setEditingItem(prev => ({ ...prev, expires_at: e.target.value ? new Date(e.target.value).toISOString() : null }))}
                        className="custom-datetime-input"
                    />
                </div>
            </div>
        </div>
    );
};
