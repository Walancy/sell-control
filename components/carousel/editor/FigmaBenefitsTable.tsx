"use client";

import React from 'react';
import { Plus, Trash2, CheckCircle, Circle } from 'lucide-react';
import { BenefitsBarConfig, BenefitItem } from '@/lib/types/bannerEditor';
import { CustomDropdown } from '@/components/ui/CustomDropdown';
import { BENEFIT_ICONS } from './BenefitIcon';

export const DEFAULT_BENEFITS_BAR_CONFIG: BenefitsBarConfig = {
    enabled: true,
    bgColor: '#111114',
    bgOpacity: 90,
    fontFamily: 'Inter',
    textColor: '#ffffff',
    iconColor: '#ff6b00',
    items: [
        { id: 'b1', text: 'Frete Grátis acima de R$ 199', icon: 'Truck', enabled: true },
        { id: 'b2', text: 'Até 6x sem juros no cartão', icon: 'CreditCard', enabled: true },
        { id: 'b3', text: 'Entrega Rápida em todo Brasil', icon: 'Zap', enabled: true },
        { id: 'b4', text: 'Compra 100% Segura', icon: 'ShieldCheck', enabled: true }
    ]
};

const iconOptions = BENEFIT_ICONS.map(i => ({ label: i.label, value: i.value }));

interface FigmaBenefitsTableProps {
    config?: BenefitsBarConfig;
    onChangeConfig: (config: BenefitsBarConfig) => void;
}

export function FigmaBenefitsTable({ config, onChangeConfig }: FigmaBenefitsTableProps) {
    const currentConfig: BenefitsBarConfig = config || DEFAULT_BENEFITS_BAR_CONFIG;

    const updateConfig = (updated: Partial<BenefitsBarConfig>) => {
        onChangeConfig({ ...currentConfig, ...updated });
    };

    const handleAddItem = () => {
        const newItem: BenefitItem = {
            id: `b_${Date.now()}`,
            text: 'Novo Benefício',
            icon: 'Truck',
            enabled: true
        };
        updateConfig({ items: [...currentConfig.items, newItem] });
    };

    const handleUpdateItem = (id: string, updated: Partial<BenefitItem>) => {
        const updatedItems = currentConfig.items.map(item =>
            item.id === id ? { ...item, ...updated } : item
        );
        updateConfig({ items: updatedItems });
    };

    const handleDeleteItem = (id: string) => {
        const updatedItems = currentConfig.items.filter(item => item.id !== id);
        updateConfig({ items: updatedItems });
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '10px 14px', backgroundColor: 'var(--bg-secondary, rgba(255, 255, 255, 0.02))', borderRadius: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text-primary, #ffffff)' }}>Itens de Benefícios</span>
                <button
                    type="button"
                    onClick={handleAddItem}
                    style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '8px', backgroundColor: 'var(--accent-blue, #007af5)', color: '#ffffff', border: 'none', fontSize: '12px', fontWeight: 500, cursor: 'pointer', height: '32px' }}
                >
                    <Plus size={14} /> Adicionar Benefício
                </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {currentConfig.items.map((item) => (
                    <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '6px 10px', backgroundColor: 'var(--bg-card, rgba(255, 255, 255, 0.04))', borderRadius: '8px' }}>
                        <button
                            type="button"
                            onClick={() => handleUpdateItem(item.id, { enabled: !item.enabled })}
                            style={{ background: 'none', border: 'none', color: item.enabled ? 'var(--accent-green, #10b981)' : 'var(--text-muted, #6b7280)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                            title={item.enabled ? 'Benefício Ativo' : 'Benefício Inativo'}
                        >
                            {item.enabled ? <CheckCircle size={16} /> : <Circle size={16} />}
                        </button>

                        <div style={{ width: '170px' }}>
                            <CustomDropdown
                                options={iconOptions}
                                value={item.icon || 'Truck'}
                                onChange={(val) => handleUpdateItem(item.id, { icon: val })}
                            />
                        </div>

                        <input
                            type="text"
                            value={item.text}
                            onChange={(e) => handleUpdateItem(item.id, { text: e.target.value })}
                            placeholder="Texto do benefício..."
                            style={{ flex: 1, padding: '0 10px', height: '32px', background: 'var(--bg-card, rgba(255,255,255,0.05))', border: 'none', borderRadius: '6px', color: 'var(--text-primary, #ffffff)', fontSize: '13px', outline: 'none' }}
                        />

                        <button
                            type="button"
                            onClick={() => handleDeleteItem(item.id)}
                            style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px', borderRadius: '4px', display: 'flex', alignItems: 'center' }}
                            title="Excluir Benefício"
                        >
                            <Trash2 size={15} />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
