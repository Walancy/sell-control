"use client";

import React from 'react';
import { Star, Clock } from 'lucide-react';

interface RecentFavoritesSectionProps {
    onSelectPreset: (preset: { type: 'solid' | 'gradient'; color: string }) => void;
}

export function RecentFavoritesSection({ onSelectPreset }: RecentFavoritesSectionProps) {
    const presets = [
        { type: 'solid' as const, color: '#151515' },
        { type: 'solid' as const, color: '#09090b' },
        { type: 'solid' as const, color: '#18181b' },
        { type: 'solid' as const, color: '#ff6b00' },
        { type: 'solid' as const, color: '#007af5' },
        { type: 'solid' as const, color: '#10b981' },
        { type: 'solid' as const, color: '#8b5cf6' },
        { type: 'solid' as const, color: '#ec4899' },
        { type: 'solid' as const, color: '#f59e0b' },
        { type: 'solid' as const, color: '#ef4444' },
        { type: 'solid' as const, color: '#06b6d4' },
        { type: 'gradient' as const, color: 'linear-gradient(135deg, #007af5, #00f2fe)' },
        { type: 'gradient' as const, color: 'linear-gradient(135deg, #8b5cf6, #ec4899)' },
        { type: 'gradient' as const, color: 'linear-gradient(135deg, #ff6b00, #ff007a)' },
        { type: 'gradient' as const, color: 'linear-gradient(135deg, #10b981, #059669)' },
        { type: 'gradient' as const, color: 'linear-gradient(135deg, #3b82f6, #1d4ed8)' },
        { type: 'gradient' as const, color: 'linear-gradient(135deg, #f59e0b, #d97706)' },
        { type: 'gradient' as const, color: 'linear-gradient(135deg, #6366f1, #a855f7)' },
        { type: 'gradient' as const, color: 'linear-gradient(135deg, #06b6d4, #3b82f6)' },
        { type: 'gradient' as const, color: 'linear-gradient(135deg, #ff416c, #ff4b2b)' },
    ];

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#ffffff', fontSize: '12px', fontWeight: 500 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Star size={13} color="#f59e0b" />
                    <span>Favoritos & Presets</span>
                </div>
                <Clock size={12} color="#a1a1aa" />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                {presets.map((item, idx) => (
                    <button
                        key={idx}
                        type="button"
                        onClick={() => onSelectPreset(item)}
                        style={{
                            width: '24px',
                            height: '24px',
                            borderRadius: '5px',
                            border: 'none',
                            background: item.color,
                            cursor: 'pointer',
                            transition: 'transform 0.15s ease',
                            padding: 0
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.15)')}
                        onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                    />
                ))}
            </div>
        </div>
    );
}
