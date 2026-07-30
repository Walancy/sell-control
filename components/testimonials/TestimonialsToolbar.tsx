"use client";

import React, { useRef, useEffect, useState } from 'react';
import { Search, Plus } from 'lucide-react';

interface TestimonialsToolbarProps {
    searchTerm: string;
    setSearchTerm: (value: string) => void;
    statusFilter: 'all' | 'active' | 'inactive';
    setStatusFilter: (value: 'all' | 'active' | 'inactive') => void;
    onOpenNew: () => void;
    totalCount: number;
    activeCount: number;
    inactiveCount: number;
}

export const TestimonialsToolbar: React.FC<TestimonialsToolbarProps> = ({
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    onOpenNew,
    totalCount,
    activeCount,
    inactiveCount
}) => {
    const allTabRef = useRef<HTMLButtonElement>(null);
    const activeTabRef = useRef<HTMLButtonElement>(null);
    const inactiveTabRef = useRef<HTMLButtonElement>(null);
    const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });

    useEffect(() => {
        let currentRef: HTMLButtonElement | null = null;
        if (statusFilter === 'all') currentRef = allTabRef.current;
        else if (statusFilter === 'active') currentRef = activeTabRef.current;
        else if (statusFilter === 'inactive') currentRef = inactiveTabRef.current;

        if (currentRef) {
            setIndicatorStyle({
                left: currentRef.offsetLeft,
                width: currentRef.offsetWidth
            });
        }
    }, [statusFilter, totalCount]);

    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem', width: '100%', flexWrap: 'nowrap' }}>
            {/* Left: Tabs with Animated Orange Indicator */}
            <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', flexShrink: 0, position: 'relative', paddingBottom: '4px' }}>
                <button
                    ref={allTabRef}
                    onClick={() => setStatusFilter('all')}
                    style={{
                        background: 'none',
                        border: 'none',
                        padding: '0.4rem 0',
                        fontSize: '14px',
                        fontWeight: statusFilter === 'all' ? 600 : 500,
                        color: statusFilter === 'all' ? 'var(--text-primary)' : 'var(--text-muted)',
                        cursor: 'pointer',
                        transition: 'color 0.2s',
                        whiteSpace: 'nowrap'
                    }}
                >
                    Todos ({totalCount})
                </button>
                <button
                    ref={activeTabRef}
                    onClick={() => setStatusFilter('active')}
                    style={{
                        background: 'none',
                        border: 'none',
                        padding: '0.4rem 0',
                        fontSize: '14px',
                        fontWeight: statusFilter === 'active' ? 600 : 500,
                        color: statusFilter === 'active' ? 'var(--text-primary)' : 'var(--text-muted)',
                        cursor: 'pointer',
                        transition: 'color 0.2s',
                        whiteSpace: 'nowrap'
                    }}
                >
                    Ativos ({activeCount})
                </button>
                <button
                    ref={inactiveTabRef}
                    onClick={() => setStatusFilter('inactive')}
                    style={{
                        background: 'none',
                        border: 'none',
                        padding: '0.4rem 0',
                        fontSize: '14px',
                        fontWeight: statusFilter === 'inactive' ? 600 : 500,
                        color: statusFilter === 'inactive' ? 'var(--text-primary)' : 'var(--text-muted)',
                        cursor: 'pointer',
                        transition: 'color 0.2s',
                        whiteSpace: 'nowrap'
                    }}
                >
                    Inativos ({inactiveCount})
                </button>

                {/* Animated Orange Tab Indicator */}
                <div
                    style={{
                        position: 'absolute',
                        bottom: 0,
                        left: `${indicatorStyle.left}px`,
                        width: `${indicatorStyle.width}px`,
                        height: '2px',
                        backgroundColor: '#f97316',
                        borderRadius: '2px',
                        transition: 'left 0.25s cubic-bezier(0.4, 0, 0.2, 1), width 0.25s cubic-bezier(0.4, 0, 0.2, 1)'
                    }}
                />
            </div>

            {/* Center: Search Field (Fill Content) */}
            <div className="search-wrapper" style={{ flex: '1 1 auto', minWidth: 0, margin: 0 }}>
                <Search className="search-icon" size={20} />
                <input
                    type="text"
                    placeholder="Buscar por nome, cargo ou depoimento..."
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
                <Plus size={18} /> Novo Depoimento
            </button>
        </div>
    );
};
