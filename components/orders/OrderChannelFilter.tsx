'use client';

import React from 'react';
import { Store, ShoppingBag, Layers } from 'lucide-react';

export type ChannelFilterValue = 'Todos' | 'Física' | 'E-commerce';

interface OrderChannelFilterProps {
    value: ChannelFilterValue;
    onChange: (value: ChannelFilterValue) => void;
}

interface FilterOption {
    id: ChannelFilterValue;
    label: string;
    icon: React.ReactNode;
}

export const OrderChannelFilter: React.FC<OrderChannelFilterProps> = ({ value, onChange }) => {
    const options: FilterOption[] = [
        { id: 'Todos', label: 'Todos', icon: <Layers size={13} /> },
        { id: 'Física', label: 'Física', icon: <Store size={13} /> },
        { id: 'E-commerce', label: 'E-commerce', icon: <ShoppingBag size={13} /> }
    ];

    const getOptionStyle = (isSelected: boolean): React.CSSProperties => ({
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '5px 10px',
        borderRadius: '8px',
        fontSize: '12px',
        fontWeight: isSelected ? 600 : 400,
        backgroundColor: isSelected ? 'rgba(249, 115, 22, 0.15)' : 'transparent',
        color: isSelected ? '#f97316' : 'var(--text-muted)',
        border: 'none',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        whiteSpace: 'nowrap',
        flexShrink: 0
    });

    return (
        <div
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '3px',
                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                borderRadius: '10px'
            }}
            role="radiogroup"
            aria-label="Filtro por Canal de Venda"
        >
            {options.map((option) => {
                const isSelected = value === option.id;
                return (
                    <button
                        key={option.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => onChange(option.id)}
                        style={getOptionStyle(isSelected)}
                    >
                        {option.icon}
                        <span>{option.label}</span>
                    </button>
                );
            })}
        </div>
    );
};
