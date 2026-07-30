"use client";

import React, { useState } from 'react';
import { Edit2, Trash2 } from 'lucide-react';
import { Switch } from '@/components/ui/Switch';

export interface Testimonial {
    id?: number;
    name: string;
    role?: string;
    text: string;
    image?: string;
    rating?: number;
    is_active: boolean;
    display_order: number;
}

interface TestimonialCardProps {
    item: Testimonial;
    onToggleActive: (id: number, currentStatus: boolean) => void;
    onEdit: (item: Testimonial) => void;
    onDelete: (id: number) => void;
}

export const TestimonialCard: React.FC<TestimonialCardProps> = ({
    item,
    onToggleActive,
    onEdit,
    onDelete
}) => {
    const [imgSrc, setImgSrc] = useState(
        item.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(item.name)}&background=333&color=fff&size=200`
    );

    return (
        <div style={{
            display: 'flex',
            width: '100%',
            backgroundColor: 'var(--card-bg)',
            border: 'none',
            borderRadius: '16px',
            overflow: 'hidden',
            minHeight: '125px',
            position: 'relative',
            boxSizing: 'border-box'
        }}>
            {/* Left Column: Full Height Customer Photo */}
            <div style={{
                width: '30%',
                minWidth: '85px',
                maxWidth: '105px',
                backgroundColor: 'rgba(255, 255, 255, 0.04)',
                position: 'relative',
                overflow: 'hidden',
                flexShrink: 0
            }}>
                <img
                    src={imgSrc}
                    alt={item.name}
                    onError={() => {
                        setImgSrc(`https://ui-avatars.com/api/?name=${encodeURIComponent(item.name)}&background=333&color=fff&size=200`);
                    }}
                    style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        display: 'block'
                    }}
                />
            </div>

            {/* Right Column: Quote & Details */}
            <div style={{
                flex: 1,
                padding: '0.75rem 0.85rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                overflow: 'hidden'
            }}>
                <div>
                    {/* Top Row: Status Badge & Quick Controls */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingBottom: '0.45rem',
                        marginBottom: '0.5rem',
                        borderBottom: '1px solid var(--border)',
                        gap: '0.4rem'
                    }}>
                        <span style={{
                            fontSize: '9.5px',
                            fontWeight: 600,
                            padding: '1px 6px',
                            borderRadius: '8px',
                            backgroundColor: item.is_active ? 'rgba(34, 197, 94, 0.12)' : 'rgba(255, 255, 255, 0.05)',
                            color: item.is_active ? '#22c55e' : 'var(--text-muted)'
                        }}>
                            {item.is_active ? 'Ativo' : 'Inativo'}
                        </span>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                            {item.id && (
                                <Switch
                                    checked={item.is_active}
                                    onChange={() => onToggleActive(item.id!, item.is_active)}
                                />
                            )}
                            <button
                                onClick={() => onEdit(item)}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    color: 'var(--text-secondary)',
                                    cursor: 'pointer',
                                    padding: '2px',
                                    display: 'flex',
                                    alignItems: 'center'
                                }}
                                title="Editar"
                            >
                                <Edit2 size={13} />
                            </button>
                            <button
                                onClick={() => item.id && onDelete(item.id)}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    color: '#ef4444',
                                    cursor: 'pointer',
                                    padding: '2px',
                                    display: 'flex',
                                    alignItems: 'center'
                                }}
                                title="Excluir"
                            >
                                <Trash2 size={13} />
                            </button>
                        </div>
                    </div>

                    {/* Testimonial Quote */}
                    <p style={{
                        fontSize: '0.78rem',
                        color: 'var(--text-secondary)',
                        lineHeight: 1.45,
                        margin: '0 0 0.5rem 0',
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                    }}>
                        &ldquo;{item.text}&rdquo;
                    </p>
                </div>

                {/* Customer Info (Name + Role) */}
                <div>
                    <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {item.name}
                    </h4>
                    <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', margin: '0.05rem 0 0 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {item.role || 'Cliente'}
                    </p>
                </div>
            </div>
        </div>
    );
};
