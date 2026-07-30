"use client";

import React, { useRef, useEffect, useState } from 'react';
import { Search, Plus, Trash2, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface TickerToolbarProps {
    searchTerm: string;
    setSearchTerm: (term: string) => void;
    activeTab: 'all' | 'active' | 'inactive';
    setActiveTab: (tab: 'all' | 'active' | 'inactive') => void;
    totalCount: number;
    activeCount: number;
    inactiveCount: number;
    selectedCount: number;
    onBulkDelete: () => void;
    onBulkToggleActive: (status: boolean) => void;
    onOpenNew: () => void;
}

export const TickerToolbar: React.FC<TickerToolbarProps> = ({
    searchTerm,
    setSearchTerm,
    activeTab,
    setActiveTab,
    totalCount,
    activeCount,
    inactiveCount,
    selectedCount,
    onBulkDelete,
    onBulkToggleActive,
    onOpenNew
}) => {
    const tabAllRef = useRef<HTMLButtonElement>(null);
    const tabActiveRef = useRef<HTMLButtonElement>(null);
    const tabInactiveRef = useRef<HTMLButtonElement>(null);
    const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });

    useEffect(() => {
        let currentRef = tabAllRef;
        if (activeTab === 'active') currentRef = tabActiveRef;
        if (activeTab === 'inactive') currentRef = tabInactiveRef;

        if (currentRef.current) {
            setIndicatorStyle({
                left: currentRef.current.offsetLeft,
                width: currentRef.current.offsetWidth
            });
        }
    }, [activeTab, totalCount]);

    return (
        <div style={{ marginBottom: '1.25rem', width: '100%' }}>
            {/* Unified Toolbar Row: Tabs + Search + Action Button */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', width: '100%', flexWrap: 'nowrap' }}>
                {/* Left: Tabs with Animated Orange Indicator */}
                <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', flexShrink: 0, position: 'relative', paddingBottom: '4px' }}>
                    <button
                        ref={tabAllRef}
                        onClick={() => setActiveTab('all')}
                        style={{
                            background: 'none',
                            border: 'none',
                            padding: '0.4rem 0',
                            fontSize: '14px',
                            fontWeight: activeTab === 'all' ? 600 : 500,
                            color: activeTab === 'all' ? 'var(--text-primary)' : 'var(--text-muted)',
                            cursor: 'pointer',
                            transition: 'color 0.2s',
                            whiteSpace: 'nowrap'
                        }}
                    >
                        Todos ({totalCount})
                    </button>
                    <button
                        ref={tabActiveRef}
                        onClick={() => setActiveTab('active')}
                        style={{
                            background: 'none',
                            border: 'none',
                            padding: '0.4rem 0',
                            fontSize: '14px',
                            fontWeight: activeTab === 'active' ? 600 : 500,
                            color: activeTab === 'active' ? 'var(--text-primary)' : 'var(--text-muted)',
                            cursor: 'pointer',
                            transition: 'color 0.2s',
                            whiteSpace: 'nowrap'
                        }}
                    >
                        Ativos ({activeCount})
                    </button>
                    <button
                        ref={tabInactiveRef}
                        onClick={() => setActiveTab('inactive')}
                        style={{
                            background: 'none',
                            border: 'none',
                            padding: '0.4rem 0',
                            fontSize: '14px',
                            fontWeight: activeTab === 'inactive' ? 600 : 500,
                            color: activeTab === 'inactive' ? 'var(--text-primary)' : 'var(--text-muted)',
                            cursor: 'pointer',
                            transition: 'color 0.2s',
                            whiteSpace: 'nowrap'
                        }}
                    >
                        Inativos ({inactiveCount})
                    </button>

                    {/* Animated Orange Tab Indicator */}
                    <div style={{
                        position: 'absolute',
                        bottom: 0,
                        left: `${indicatorStyle.left}px`,
                        width: `${indicatorStyle.width}px`,
                        height: '2px',
                        backgroundColor: '#f97316',
                        borderRadius: '2px',
                        transition: 'left 0.25s cubic-bezier(0.4, 0, 0.2, 1), width 0.25s cubic-bezier(0.4, 0, 0.2, 1)'
                    }} />
                </div>

                {/* Center: Search Field (Fill Content) */}
                <div className="search-wrapper" style={{ flex: '1 1 auto', minWidth: 0, margin: 0 }}>
                    <Search className="search-icon" size={20} />
                    <input
                        type="text"
                        placeholder="Buscar por texto, destaque ou link..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input-field"
                    />
                </div>

                {/* Right: Add Button */}
                <button
                    className="btn-add-product"
                    onClick={onOpenNew}
                    style={{ flexShrink: 0, whiteSpace: 'nowrap' }}
                >
                    <Plus size={18} /> Novo Aviso
                </button>
            </div>

            {/* Bulk Actions Bar */}
            {selectedCount > 0 && (
                <div className="animate-fade-in" style={{
                    backgroundColor: 'var(--card-bg)',
                    borderRadius: '12px',
                    marginTop: '0.75rem',
                    padding: '0.75rem 1.25rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    border: '1px solid var(--border)'
                }}>
                    <span style={{ fontSize: '13.5px', color: 'var(--text-primary)' }}>
                        {selectedCount} aviso{selectedCount > 1 ? 's' : ''} selecionado{selectedCount > 1 ? 's' : ''}
                    </span>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => onBulkToggleActive(true)}
                            style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px' }}
                        >
                            <CheckCircle2 size={14} color="#22c55e" /> Ativar Selecionados
                        </Button>
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => onBulkToggleActive(false)}
                            style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px' }}
                        >
                            <XCircle size={14} color="var(--text-muted)" /> Desativar Selecionados
                        </Button>
                        <Button
                            variant="destructive"
                            size="sm"
                            onClick={onBulkDelete}
                            style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px' }}
                        >
                            <Trash2 size={14} /> Excluir Selecionados
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
};
