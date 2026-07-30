"use client";

import React from 'react';
import { MessageSquare, CheckCircle2, Clock, Star } from 'lucide-react';

interface Testimonial {
    id?: number;
    name: string;
    role?: string;
    text: string;
    image?: string;
    rating?: number;
    is_active: boolean;
    display_order: number;
}

interface TestimonialsStatsProps {
    testimonials: Testimonial[];
}

export const TestimonialsStats: React.FC<TestimonialsStatsProps> = ({ testimonials }) => {
    const total = testimonials.length;
    const active = testimonials.filter(t => t.is_active).length;
    const inactive = total - active;
    const avgRating = total > 0
        ? (testimonials.reduce((acc, t) => acc + (t.rating || 5), 0) / total).toFixed(1)
        : '5.0';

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
            {/* Total Depoimentos */}
            <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                        TOTAL DE DEPOIMENTOS
                    </span>
                    <MessageSquare size={14} color="var(--text-muted)" />
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                    <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>
                        {total}
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>registrados</span>
                </div>
            </div>

            {/* Depoimentos Ativos */}
            <div style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.06)', paddingLeft: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                        DEPOIMENTOS ATIVOS
                    </span>
                    <CheckCircle2 size={14} color="var(--text-muted)" />
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                    <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>
                        {active}
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--accent-green)', fontWeight: 500 }}>no e-commerce</span>
                </div>
            </div>

            {/* Depoimentos Inativos */}
            <div style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.06)', paddingLeft: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                        DEPOIMENTOS INATIVOS
                    </span>
                    <Clock size={14} color="var(--text-muted)" />
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                    <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>
                        {inactive}
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>ocultos</span>
                </div>
            </div>

            {/* Avaliação Média */}
            <div style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.06)', paddingLeft: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                        AVALIAÇÃO MÉDIA
                    </span>
                    <Star size={14} color="var(--text-muted)" />
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                    <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>
                        {avgRating} ★
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>pontuação</span>
                </div>
            </div>
        </div>
    );
};
