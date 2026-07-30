"use client";

import React, { useState } from 'react';
import { Sparkles, Plus, X } from 'lucide-react';
import { Recommendation } from './types';

interface RecommendationModalProceduresProps {
    editingItem: Partial<Recommendation>;
    setEditingItem: React.Dispatch<React.SetStateAction<Partial<Recommendation>>>;
}

export const RecommendationModalProcedures: React.FC<RecommendationModalProceduresProps> = ({
    editingItem,
    setEditingItem
}) => {
    const [procedureInput, setProcedureInput] = useState('');

    const handleAdd = () => {
        if (!procedureInput.trim()) return;
        const currentList = editingItem.procedures || [];
        setEditingItem(prev => ({
            ...prev,
            procedures: [...currentList, procedureInput.trim()]
        }));
        setProcedureInput('');
    };

    const handleRemove = (index: number) => {
        const updated = [...(editingItem.procedures || [])];
        updated.splice(index, 1);
        setEditingItem(prev => ({ ...prev, procedures: updated }));
    };

    return (
        <div style={{ marginTop: '1.25rem' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.65rem' }}>
                <Sparkles size={16} color="#f97316" />
                <h4 style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
                    Recomendação de Procedimentos
                </h4>
            </div>

            {/* Procedures Grid / List */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '0.65rem' }}>
                {(editingItem.procedures || []).map((proc, idx) => (
                    <div
                        key={idx}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            backgroundColor: 'rgba(255, 255, 255, 0.04)',
                            border: '1px solid var(--border)',
                            borderRadius: '8px',
                            padding: '6px 10px',
                            fontSize: '12px',
                            color: 'var(--text-primary)'
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', overflow: 'hidden' }}>
                            <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#f97316', flexShrink: 0 }} />
                            <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{proc}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => handleRemove(idx)}
                            style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '2px' }}
                            title="Remover procedimento"
                        >
                            <X size={13} />
                        </button>
                    </div>
                ))}
            </div>

            {/* Input to Add Procedure */}
            <div style={{ display: 'flex', gap: '6px' }}>
                <input
                    type="text"
                    value={procedureInput}
                    onChange={(e) => setProcedureInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAdd(); } }}
                    placeholder="Adicionar novo procedimento (ex: Fitagem para definição)"
                    style={{
                        flex: 1,
                        height: '34px',
                        backgroundColor: 'var(--card-bg)',
                        border: '1px solid var(--border)',
                        borderRadius: '8px',
                        padding: '0 10px',
                        fontSize: '12px',
                        color: 'var(--text-primary)',
                        outline: 'none'
                    }}
                />
                <button
                    type="button"
                    onClick={handleAdd}
                    style={{
                        height: '34px',
                        padding: '0 12px',
                        backgroundColor: 'rgba(249, 115, 22, 0.12)',
                        border: '1px solid rgba(249, 115, 22, 0.3)',
                        borderRadius: '8px',
                        color: '#f97316',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        whiteSpace: 'nowrap'
                    }}
                >
                    <Plus size={14} /> Adicionar
                </button>
            </div>
        </div>
    );
};
