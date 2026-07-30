"use client";

import React from 'react';
import { Megaphone, CheckCircle2, XCircle, Link as LinkIcon } from 'lucide-react';
import { TickerItem } from './types';

interface TickerStatsProps {
    items: TickerItem[];
}

export const TickerStats: React.FC<TickerStatsProps> = ({ items }) => {
    const total = items.length;
    const active = items.filter(i => i.is_active).length;
    const inactive = total - active;
    const withLink = items.filter(i => Boolean(i.link)).length;

    return (
        <div style={{
            backgroundColor: 'var(--card-bg)',
            borderRadius: '16px',
            padding: '1.1rem 1.5rem',
            marginBottom: '1.25rem',
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '1.25rem',
            alignItems: 'center'
        }}>
            {/* Total Avisos */}
            <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                        TOTAL DE AVISOS
                    </span>
                    <Megaphone size={14} color="#f97316" />
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                    <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>
                        {total}
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>cadastrados</span>
                </div>
            </div>

            {/* Avisos Ativos */}
            <div style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.06)', paddingLeft: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                        AVISOS ATIVOS
                    </span>
                    <CheckCircle2 size={14} color="#22c55e" />
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                    <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em', color: '#22c55e' }}>
                        {active}
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>em exibição</span>
                </div>
            </div>

            {/* Avisos Inativos */}
            <div style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.06)', paddingLeft: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                        AVISOS INATIVOS
                    </span>
                    <XCircle size={14} color="var(--text-muted)" />
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                    <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--text-muted)' }}>
                        {inactive}
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>pausados</span>
                </div>
            </div>

            {/* Com Link */}
            <div style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.06)', paddingLeft: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                        COM LINK
                    </span>
                    <LinkIcon size={14} color="var(--accent-blue)" />
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                    <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--accent-blue)' }}>
                        {withLink}
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>redirecionamentos</span>
                </div>
            </div>
        </div>
    );
};
