"use client";

import React from 'react';
import { Sparkles, Edit3, Trash2 } from 'lucide-react';
import { Recommendation } from './types';

interface RecommendationCardProps {
    item: Recommendation;
    onEdit: (item: Recommendation) => void;
    onDelete: (id: number) => void;
    onToggleActive: (id: number, currentStatus: boolean) => void;
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({
    item,
    onEdit,
    onDelete,
    onToggleActive
}) => {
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
            {/* Image Container with Rounded Corners & Sparkle Badge */}
            <div style={{
                position: 'relative',
                width: '100%',
                aspectRatio: '1 / 1',
                borderRadius: '20px',
                overflow: 'hidden',
                marginBottom: '1rem',
                backgroundColor: 'var(--card-bg)',
                border: '1px solid var(--border)',
                boxShadow: '0 4px 16px rgba(0,0,0,0.06)'
            }}>
                <img
                    src={item.image || 'https://images.unsplash.com/photo-1560869713-7d0a29430803?w=500&h=500&fit=crop'}
                    alt={item.title}
                    style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        transition: 'transform 0.5s ease'
                    }}
                    className="group-hover:scale-105"
                    onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=500&h=500&fit=crop';
                    }}
                />

                {/* Status Badge (Top-Right) */}
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        if (item.id) onToggleActive(item.id, item.is_active);
                    }}
                    style={{
                        position: 'absolute',
                        top: '12px',
                        right: '12px',
                        backgroundColor: item.is_active ? 'rgba(34, 197, 94, 0.9)' : 'rgba(107, 114, 128, 0.9)',
                        backdropFilter: 'blur(8px)',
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
                    {item.is_active ? 'Ativo' : 'Inativo'}
                </button>

                {/* Delete Button (Top-Left) */}
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        if (item.id) onDelete(item.id);
                    }}
                    style={{
                        position: 'absolute',
                        top: '12px',
                        left: '12px',
                        backgroundColor: 'rgba(239, 68, 68, 0.85)',
                        backdropFilter: 'blur(8px)',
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

                {/* Sparkle Badge (Bottom-Right corner) */}
                <div style={{
                    position: 'absolute',
                    bottom: '12px',
                    right: '12px',
                    backgroundColor: 'rgba(255, 255, 255, 0.25)',
                    backdropFilter: 'blur(12px)',
                    borderRadius: '50%',
                    width: '32px',
                    height: '32px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#ffffff',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
                }}>
                    <Sparkles size={16} fill="rgba(255, 255, 255, 0.8)" color="transparent" />
                </div>

                {/* Hover Overlay "Editar Detalhes" */}
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.35)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: 0,
                    transition: 'opacity 0.25s ease'
                }} className="group-hover:opacity-100">
                    <span style={{
                        backgroundColor: '#ffffff',
                        color: '#000000',
                        padding: '8px 16px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                    }}>
                        <Edit3 size={14} color="#f97316" /> Editar Detalhes
                    </span>
                </div>
            </div>

            {/* Title & Description Centered Below Image */}
            <h3 style={{
                fontSize: '1.15rem',
                fontWeight: 700,
                color: 'var(--text-primary)',
                marginBottom: '4px',
                lineHeight: 1.2
            }}>
                {item.title}
            </h3>
            <p style={{
                fontSize: '0.825rem',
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
