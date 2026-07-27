"use client";

import React, { useState, useRef, useEffect } from 'react';
import { MoreVertical, Copy, Check, Edit2, Trash2, Power } from 'lucide-react';

export interface Coupon {
    id?: number;
    code: string;
    discount_type: 'percentage' | 'fixed';
    discount_value: number;
    min_purchase: number;
    is_active: boolean;
    max_uses?: number | null;
    used_count?: number;
    starts_at?: string;
    expires_at?: string;
}

interface CouponCardProps {
    item: Coupon;
    copiedCode: string | null;
    onCopy: (code: string) => void;
    onToggleActive: (id: number, currentStatus: boolean) => void;
    onEdit: (item: Coupon) => void;
    onDelete: (id: number) => void;
}

export const CouponCard = ({
    item,
    copiedCode,
    onCopy,
    onToggleActive,
    onEdit,
    onDelete
}: CouponCardProps) => {
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    const now = new Date();
    const isFutureScheduled = item.starts_at && new Date(item.starts_at) > now;
    const isExpired = item.expires_at && new Date(item.expires_at) < now;
    const isLimitReached = !!(item.max_uses && item.max_uses > 0 && (item.used_count || 0) >= item.max_uses);

    // Status resolution
    let statusLabel = 'Ativo';
    let statusColor = '#22c55e';
    let statusBg = 'rgba(34,197,94,0.12)';
    let isCurrentlyOperative = item.is_active && !isFutureScheduled && !isExpired && !isLimitReached;

    if (!item.is_active) {
        statusLabel = 'Inativo';
        statusColor = 'var(--text-muted)';
        statusBg = 'rgba(255,255,255,0.05)';
    } else if (isLimitReached) {
        statusLabel = 'Esgotado';
        statusColor = '#ef4444';
        statusBg = 'rgba(239,68,68,0.15)';
    } else if (isFutureScheduled) {
        statusLabel = 'Agendado';
        statusColor = '#3b82f6';
        statusBg = 'rgba(59,130,246,0.15)';
    } else if (isExpired) {
        statusLabel = 'Expirado';
        statusColor = '#ef4444';
        statusBg = 'rgba(239,68,68,0.15)';
    }

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setMenuOpen(false);
            }
        };
        if (menuOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [menuOpen]);

    return (
        <div
            style={{
                position: 'relative',
                width: '100%',
                backgroundColor: 'var(--card-bg)',
                border: 'none',
                borderRadius: '18px',
                padding: '1rem',
                display: 'flex',
                alignItems: 'stretch',
                justifyContent: 'space-between',
                opacity: isCurrentlyOperative || isFutureScheduled ? 1 : 0.45,
                transition: 'all 0.2s ease',
                boxSizing: 'border-box',
                minHeight: '140px'
            }}
        >


            {/* Left Main Ticket Info */}
            <div style={{ flex: 1, paddingRight: '0.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                {/* Header: Code Name, Status & 3-Dots Popup Menu */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', overflow: 'hidden' }}>
                        <span style={{
                            fontFamily: 'monospace',
                            fontSize: '1.05rem',
                            fontWeight: 600,
                            color: 'var(--text-primary)',
                            letterSpacing: '0.04em',
                            whiteSpace: 'nowrap',
                            textOverflow: 'ellipsis',
                            overflow: 'hidden'
                        }}>
                            {item.code}
                        </span>

                        <span style={{
                            fontSize: '0.625rem',
                            fontWeight: 600,
                            color: statusColor,
                            backgroundColor: statusBg,
                            padding: '0.1rem 0.4rem',
                            borderRadius: '10px',
                            flexShrink: 0
                        }}>
                            {statusLabel}
                        </span>
                    </div>

                    {/* 3-Dots Menu Button */}
                    <div style={{ position: 'relative' }} ref={menuRef}>
                        <button
                            onClick={() => setMenuOpen(!menuOpen)}
                            style={{
                                background: 'transparent',
                                border: 'none',
                                color: 'var(--text-secondary)',
                                cursor: 'pointer',
                                padding: '0.2rem',
                                borderRadius: '6px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                            title="Opções"
                        >
                            <MoreVertical size={16} />
                        </button>

                        {/* Options Popup Dropdown */}
                        {menuOpen && (
                            <div
                                className="action-menu animate-slide-down"
                                style={{
                                    position: 'absolute',
                                    right: 0,
                                    top: '100%',
                                    marginTop: '4px',
                                    width: '135px',
                                    zIndex: 100
                                }}
                            >
                                <button
                                    className="action-menu-item"
                                    onClick={() => {
                                        onCopy(item.code);
                                        setMenuOpen(false);
                                    }}
                                >
                                    {copiedCode === item.code ? <Check size={13} style={{ color: '#22c55e' }} /> : <Copy size={13} />}
                                    {copiedCode === item.code ? 'Copiado!' : 'Copiar Código'}
                                </button>

                                <button
                                    className="action-menu-item"
                                    onClick={() => {
                                        item.id && onToggleActive(item.id, item.is_active);
                                        setMenuOpen(false);
                                    }}
                                    style={{ color: item.is_active ? '#ef4444' : '#22c55e' }}
                                >
                                    <Power size={13} />
                                    {item.is_active ? 'Desativar' : 'Ativar'}
                                </button>

                                <button
                                    className="action-menu-item"
                                    onClick={() => {
                                        onEdit(item);
                                        setMenuOpen(false);
                                    }}
                                >
                                    <Edit2 size={13} /> Editar
                                </button>

                                <button
                                    className="action-menu-item danger"
                                    onClick={() => {
                                        item.id && onDelete(item.id);
                                        setMenuOpen(false);
                                    }}
                                >
                                    <Trash2 size={13} /> Excluir
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Main Discount Amount */}
                <div style={{ margin: '0.35rem 0' }}>
                    <span style={{ fontSize: '1.3rem', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
                        {item.discount_type === 'percentage'
                            ? `${item.discount_value}% OFF`
                            : `R$ ${item.discount_value.toFixed(2)}`}
                    </span>
                </div>

                {/* Dates, Usages & Minimum Purchase Meta Information */}
                <div style={{ fontSize: '0.675rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>Mínimo:</span>
                        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                            {item.min_purchase > 0 ? `R$ ${item.min_purchase.toFixed(2)}` : 'Sem mín.'}
                        </span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>Usos / Limite:</span>
                        <span style={{ fontWeight: 600, color: isLimitReached ? '#ef4444' : 'var(--text-primary)' }}>
                            {item.max_uses && item.max_uses > 0
                                ? `${item.used_count || 0} / ${item.max_uses}`
                                : `${item.used_count || 0} (Ilimitado)`}
                        </span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>Validade:</span>
                        <span style={{ fontWeight: 600, color: isExpired ? '#ef4444' : 'var(--text-primary)' }}>
                            {item.expires_at
                                ? new Date(item.expires_at).toLocaleDateString('pt-BR')
                                : 'Sem exp.'}
                        </span>
                    </div>
                </div>
            </div>

            {/* Vertical Perforated Line */}
            <div style={{
                borderRight: '1px dashed rgba(255, 255, 255, 0.12)',
                margin: '0 0.25rem'
            }} />

            {/* Right Ticket Stub: Vertical Code Text */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                paddingLeft: '0.5rem',
                paddingRight: '0.25rem'
            }}>
                <span style={{
                    fontFamily: 'monospace',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    color: 'var(--text-secondary)',
                    letterSpacing: '0.08em',
                    writingMode: 'vertical-rl',
                    transform: 'rotate(180deg)',
                    userSelect: 'none'
                }}>
                    Nº {item.code}
                </span>
            </div>
        </div>
    );
};
