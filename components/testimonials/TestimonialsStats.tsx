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

    const stats = [
        {
            label: 'Total de Depoimentos',
            value: total,
            icon: MessageSquare,
            color: 'text-blue-500',
            bg: 'bg-blue-500/10'
        },
        {
            label: 'Depoimentos Ativos',
            value: active,
            icon: CheckCircle2,
            color: 'text-emerald-500',
            bg: 'bg-emerald-500/10'
        },
        {
            label: 'Depoimentos Inativos',
            value: inactive,
            icon: Clock,
            color: 'text-amber-500',
            bg: 'bg-amber-500/10'
        },
        {
            label: 'Avaliação Média',
            value: `${avgRating} ★`,
            icon: Star,
            color: 'text-amber-400',
            bg: 'bg-amber-400/10'
        }
    ];

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {stats.map((stat, idx) => {
                const Icon = stat.icon;
                return (
                    <div
                        key={idx}
                        className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-4 flex items-center gap-3.5"
                    >
                        <div className={`p-2.5 rounded-lg ${stat.bg} ${stat.color} flex items-center justify-center shrink-0`}>
                            <Icon size={20} />
                        </div>
                        <div>
                            <p className="text-xs text-[var(--text-secondary)] font-normal">{stat.label}</p>
                            <h4 className="text-lg font-semibold text-[var(--text-primary)] mt-0.5">{stat.value}</h4>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};
