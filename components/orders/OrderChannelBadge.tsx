'use client';

import React from 'react';
import { Store, ShoppingBag } from 'lucide-react';

export type OrderChannel = 'Física' | 'E-commerce';

interface OrderChannelBadgeProps {
    channel?: OrderChannel;
}

export const OrderChannelBadge: React.FC<OrderChannelBadgeProps> = ({ channel = 'Física' }) => {
    const isEcommerce = channel === 'E-commerce';

    const style: React.CSSProperties = {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        fontSize: '11px',
        fontWeight: 600,
        padding: '3px 8px',
        borderRadius: '6px',
        backgroundColor: isEcommerce ? 'rgba(59, 130, 246, 0.12)' : 'rgba(16, 185, 129, 0.12)',
        color: isEcommerce ? 'var(--accent-blue, #3b82f6)' : 'var(--accent-green, #10b981)',
        letterSpacing: '0.02em'
    };

    return (
        <span style={style} role="status" aria-label={`Canal de venda: ${channel}`}>
            {isEcommerce ? (
                <ShoppingBag size={12} aria-hidden="true" />
            ) : (
                <Store size={12} aria-hidden="true" />
            )}
            <span>{channel}</span>
        </span>
    );
};
