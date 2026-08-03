"use client";

import React from 'react';
import { Sparkles, CheckCircle2, XCircle, ShoppingBag } from 'lucide-react';
import { RecTranslation } from '@/lib/i18n/recommendationsTranslations';

interface RecommendationKpiStripProps {
    totalCount: number;
    activeCount: number;
    inactiveCount: number;
    totalLinkedProducts: number;
    activeTab: 'all' | 'active' | 'inactive';
    onSelectTab: (tab: 'all' | 'active' | 'inactive') => void;
    t: RecTranslation;
}

export const RecommendationKpiStrip: React.FC<RecommendationKpiStripProps> = ({
    totalCount,
    activeCount,
    inactiveCount,
    totalLinkedProducts,
    onSelectTab,
    t
}) => {
    return (
        <div style={{
            backgroundColor: 'var(--card-bg)',
            borderRadius: '16px',
            padding: '1.1rem 1.5rem',
            marginBottom: '1.25rem',
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '1.25rem',
            alignItems: 'center',
            border: '1px solid var(--border)'
        }}>
            <div style={{ cursor: 'pointer' }} onClick={() => onSelectTab('all')}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                        {t.totalCount}
                    </span>
                    <Sparkles size={14} color="var(--text-muted)" />
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                    <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>
                        {totalCount}
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>cards</span>
                </div>
            </div>

            <div style={{ borderLeft: '1px solid var(--border)', paddingLeft: '1.25rem', cursor: 'pointer' }} onClick={() => onSelectTab('active')}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                        {t.activeCount}
                    </span>
                    <CheckCircle2 size={14} color="var(--accent-green, #22c55e)" />
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                    <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--accent-green, #22c55e)' }}>
                        {activeCount}
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>em vigor</span>
                </div>
            </div>

            <div style={{ borderLeft: '1px solid var(--border)', paddingLeft: '1.25rem', cursor: 'pointer' }} onClick={() => onSelectTab('inactive')}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                        {t.inactiveCount}
                    </span>
                    <XCircle size={14} color="var(--text-muted)" />
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                    <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--text-muted)' }}>
                        {inactiveCount}
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>ocultos</span>
                </div>
            </div>

            <div style={{ borderLeft: '1px solid var(--border)', paddingLeft: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                        {t.linkedProducts}
                    </span>
                    <ShoppingBag size={14} color="#f97316" />
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                    <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em', color: '#f97316' }}>
                        {totalLinkedProducts}
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>itens em catálogo</span>
                </div>
            </div>
        </div>
    );
};
