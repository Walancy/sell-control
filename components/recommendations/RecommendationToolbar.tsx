"use client";

import React, { useRef, useState, useEffect } from 'react';
import { Search, Plus, Zap, ChevronDown, Download } from 'lucide-react';
import { RecTranslation } from '@/lib/i18n/recommendationsTranslations';

interface RecommendationToolbarProps {
    activeTab: 'all' | 'active' | 'inactive';
    onSelectTab: (tab: 'all' | 'active' | 'inactive') => void;
    searchTerm: string;
    onSearchChange: (value: string) => void;
    onNewRecommendation: () => void;
    totalCount: number;
    activeCount: number;
    inactiveCount: number;
    t: RecTranslation;
}

export const RecommendationToolbar: React.FC<RecommendationToolbarProps> = ({
    activeTab,
    onSelectTab,
    searchTerm,
    onSearchChange,
    onNewRecommendation,
    totalCount,
    activeCount,
    inactiveCount,
    t
}) => {
    const [isActionsOpen, setIsActionsOpen] = useState(false);
    const actionsRef = useRef<HTMLDivElement>(null);
    const allTabRef = useRef<HTMLButtonElement>(null);
    const activeTabRef = useRef<HTMLButtonElement>(null);
    const inactiveTabRef = useRef<HTMLButtonElement>(null);
    const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });

    useEffect(() => {
        let targetBtn = allTabRef.current;
        if (activeTab === 'active') targetBtn = activeTabRef.current;
        if (activeTab === 'inactive') targetBtn = inactiveTabRef.current;

        if (targetBtn) {
            setIndicatorStyle({
                left: targetBtn.offsetLeft,
                width: targetBtn.offsetWidth
            });
        }
    }, [activeTab, totalCount, activeCount, inactiveCount]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (actionsRef.current && !actionsRef.current.contains(event.target as Node)) {
                setIsActionsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            marginBottom: '1.25rem',
            flexWrap: 'nowrap'
        }}>
            {/* Left: Animated Tab Indicator */}
            <div style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                gap: '0.25rem',
                backgroundColor: 'transparent',
                paddingBottom: '2px'
            }}>
                <button
                    ref={allTabRef}
                    type="button"
                    onClick={() => onSelectTab('all')}
                    style={{
                        background: 'none',
                        border: 'none',
                        padding: '0.5rem 0.85rem',
                        fontSize: '13.5px',
                        fontWeight: activeTab === 'all' ? 500 : 400,
                        color: activeTab === 'all' ? 'var(--text-primary)' : 'var(--text-muted)',
                        cursor: 'pointer',
                        transition: 'color 0.2s'
                    }}
                >
                    {t.allTab} ({totalCount})
                </button>
                <button
                    ref={activeTabRef}
                    type="button"
                    onClick={() => onSelectTab('active')}
                    style={{
                        background: 'none',
                        border: 'none',
                        padding: '0.5rem 0.85rem',
                        fontSize: '13.5px',
                        fontWeight: activeTab === 'active' ? 500 : 400,
                        color: activeTab === 'active' ? 'var(--text-primary)' : 'var(--text-muted)',
                        cursor: 'pointer',
                        transition: 'color 0.2s'
                    }}
                >
                    {t.activeTab} ({activeCount})
                </button>
                <button
                    ref={inactiveTabRef}
                    type="button"
                    onClick={() => onSelectTab('inactive')}
                    style={{
                        background: 'none',
                        border: 'none',
                        padding: '0.5rem 0.85rem',
                        fontSize: '13.5px',
                        fontWeight: activeTab === 'inactive' ? 500 : 400,
                        color: activeTab === 'inactive' ? 'var(--text-primary)' : 'var(--text-muted)',
                        cursor: 'pointer',
                        transition: 'color 0.2s'
                    }}
                >
                    {t.inactiveTab} ({inactiveCount})
                </button>

                {/* Animated Indicator */}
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

            {/* Center: Search Field */}
            <div className="search-wrapper" style={{ flex: 1, margin: 0 }}>
                <Search className="search-icon" size={20} />
                <input
                    type="text"
                    placeholder={t.searchPlaceholder}
                    value={searchTerm}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className="search-input-field"
                    style={{ height: '42px' }}
                />
            </div>

            {/* Right: Actions + Add Button */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
                <div ref={actionsRef} style={{ position: 'relative' }}>
                    <button
                        type="button"
                        onClick={() => setIsActionsOpen(!isActionsOpen)}
                        style={{
                            backgroundColor: 'transparent',
                            color: 'var(--text-primary)',
                            border: '1px solid #f97316',
                            borderRadius: '10px',
                            height: '42px',
                            padding: '0 1.1rem',
                            fontSize: '13.5px',
                            fontWeight: 500,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                        }}
                    >
                        <Zap size={16} color="#f97316" />
                        <span>{t.actions}</span>
                        <ChevronDown size={14} style={{ transform: isActionsOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
                    </button>

                    {isActionsOpen && (
                        <div style={{
                            position: 'absolute',
                            top: 'calc(100% + 6px)',
                            right: 0,
                            backgroundColor: 'var(--card-bg)',
                            border: '1px solid var(--border)',
                            borderRadius: '12px',
                            padding: '6px',
                            minWidth: '160px',
                            zIndex: 100,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '2px'
                        }}>
                            <button
                                type="button"
                                onClick={() => setIsActionsOpen(false)}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '10px',
                                    width: '100%',
                                    padding: '8px 12px',
                                    background: 'none',
                                    border: 'none',
                                    borderRadius: '8px',
                                    color: 'var(--text-primary)',
                                    fontSize: '13px',
                                    cursor: 'pointer',
                                    textAlign: 'left'
                                }}
                            >
                                <Download size={15} color="var(--text-muted)" />
                                <span>{t.export}</span>
                            </button>
                        </div>
                    )}
                </div>

                <button
                    type="button"
                    className="btn-add-product"
                    onClick={onNewRecommendation}
                    style={{ height: '42px', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                    <Plus size={18} /> {t.newRecommendation}
                </button>
            </div>
        </div>
    );
};
