"use client";

import React from 'react';
import { Sparkles, Edit3, Trash2 } from 'lucide-react';
import { Recommendation } from './types';
import { RecTranslation } from '@/lib/i18n/recommendationsTranslations';

interface RecommendationCardProps {
    item: Recommendation;
    onEdit: (item: Recommendation) => void;
    onDelete: (id: number) => void;
    onToggleActive: (id: number, currentStatus: boolean) => void;
    t?: RecTranslation;
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({
    item,
    onEdit,
    onDelete,
    onToggleActive,
    t
}) => {
    const activeText = t?.cardActive || 'Ativo';
    const inactiveText = t?.cardInactive || 'Inativo';
    const editDetailsText = t?.cardEditDetails || 'Editar Detalhes';

    return (
        <div
            onClick={() => onEdit(item)}
            style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                cursor: 'pointer'
            }}
            className="group"
        >
            <div style={{
                position: 'relative',
                width: '100%',
                aspectRatio: '1 / 1',
                borderRadius: '16px',
                overflow: 'hidden',
                marginBottom: '0.85rem',
                backgroundColor: 'var(--card-bg)',
                border: '1px solid var(--border)'
            }}>
                <img
                    src={item.image || 'https://images.unsplash.com/photo-1560869713-7d0a29430803?w=500&h=500&fit=crop'}
                    alt={item.title}
                    style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        transition: 'transform 0.4s ease'
                    }}
                    className="group-hover:scale-105"
                    onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=500&h=500&fit=crop';
                    }}
                />

                {/* Status Badge */}
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        if (item.id) onToggleActive(item.id, item.is_active);
                    }}
                    style={{
                        position: 'absolute',
                        top: '10px',
                        right: '10px',
                        backgroundColor: item.is_active ? 'rgba(34, 197, 94, 0.9)' : 'rgba(107, 114, 128, 0.9)',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '20px',
                        padding: '4px 10px',
                        fontSize: '11px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        zIndex: 2
                    }}
                >
                    {item.is_active ? activeText : inactiveText}
                </button>

                {/* Delete Button */}
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        if (item.id) onDelete(item.id);
                    }}
                    style={{
                        position: 'absolute',
                        top: '10px',
                        left: '10px',
                        backgroundColor: 'rgba(239, 68, 68, 0.9)',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '50%',
                        width: '30px',
                        height: '30px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        opacity: 0,
                        transition: 'opacity 0.2s ease',
                        zIndex: 2
                    }}
                    className="group-hover:opacity-100"
                    title="Excluir Recomendação"
                >
                    <Trash2 size={14} />
                </button>

                {/* Sparkle Badge */}
                <div style={{
                    position: 'absolute',
                    bottom: '10px',
                    right: '10px',
                    backgroundColor: 'rgba(0, 0, 0, 0.35)',
                    borderRadius: '50%',
                    width: '30px',
                    height: '30px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#ffffff'
                }}>
                    <Sparkles size={15} color="#ffffff" />
                </div>

                {/* Hover Overlay */}
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.4)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: 0,
                    transition: 'opacity 0.2s ease'
                }} className="group-hover:opacity-100">
                    <span style={{
                        backgroundColor: 'var(--card-bg)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border)',
                        padding: '6px 14px',
                        borderRadius: '16px',
                        fontSize: '12px',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                    }}>
                        <Edit3 size={14} color="#f97316" /> {editDetailsText}
                    </span>
                </div>
            </div>

            {/* Title & Description */}
            <h3 style={{
                fontSize: '1.05rem',
                fontWeight: 600,
                color: 'var(--text-primary)',
                marginBottom: '4px',
                lineHeight: 1.3
            }}>
                {item.title}
            </h3>
            <p style={{
                fontSize: '0.8rem',
                color: 'var(--text-secondary)',
                maxWidth: '280px',
                lineHeight: 1.35,
                margin: 0
            }}>
                {item.description}
            </p>
        </div>
    );
};
