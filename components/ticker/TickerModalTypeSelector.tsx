"use client";

import React from 'react';
import { Megaphone, Ticket } from 'lucide-react';

interface TickerModalTypeSelectorProps {
    noticeType: 'notice' | 'coupon';
    onTypeChange: (type: 'notice' | 'coupon') => void;
}

export const TickerModalTypeSelector: React.FC<TickerModalTypeSelectorProps> = ({
    noticeType,
    onTypeChange
}) => {
    return (
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', marginBottom: '1rem' }}>
            <button
                type="button"
                onClick={() => onTypeChange('notice')}
                style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    padding: '0.6rem',
                    borderRadius: '10px',
                    border: noticeType === 'notice' ? '1px solid #f97316' : '1px solid var(--border)',
                    backgroundColor: noticeType === 'notice' ? 'rgba(249, 115, 22, 0.1)' : 'rgba(255, 255, 255, 0.03)',
                    color: noticeType === 'notice' ? '#f97316' : 'var(--text-muted)',
                    fontWeight: 600,
                    fontSize: '13px',
                    cursor: 'pointer'
                }}
            >
                <Megaphone size={16} /> Aviso Padrão
            </button>

            <button
                type="button"
                onClick={() => onTypeChange('coupon')}
                style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    padding: '0.6rem',
                    borderRadius: '10px',
                    border: noticeType === 'coupon' ? '1px solid #f97316' : '1px solid var(--border)',
                    backgroundColor: noticeType === 'coupon' ? 'rgba(249, 115, 22, 0.1)' : 'rgba(255, 255, 255, 0.03)',
                    color: noticeType === 'coupon' ? '#f97316' : 'var(--text-muted)',
                    fontWeight: 600,
                    fontSize: '13px',
                    cursor: 'pointer'
                }}
            >
                <Ticket size={16} /> Cupom na Header
            </button>
        </div>
    );
};
