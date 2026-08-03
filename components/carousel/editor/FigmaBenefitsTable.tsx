"use client";

import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { BenefitsBarConfig, BenefitItem } from '@/lib/types/bannerEditor';
import { CustomDropdown } from '@/components/ui/CustomDropdown';
import { BENEFIT_ICONS, BenefitIcon } from './BenefitIcon';

export const DEFAULT_BENEFITS_BAR_CONFIG: BenefitsBarConfig = {
    enabled: true,
    bgColor: '#111114',
    bgOpacity: 90,
    fontFamily: 'Inter',
    textColor: '#ffffff',
    iconColor: '#ff6b00',
    fontSize: 8,
    items: [
        { id: 'b1', text: 'Frete Grátis acima de R$ 199', icon: 'Truck', enabled: true },
        { id: 'b2', text: 'Até 6x sem juros no cartão', icon: 'CreditCard', enabled: true },
        { id: 'b3', text: 'Entrega Rápida em todo Brasil', icon: 'Zap', enabled: true },
        { id: 'b4', text: 'Compra 100% Segura', icon: 'ShieldCheck', enabled: true }
    ]
};

const iconOptions = BENEFIT_ICONS.map(i => ({
    label: '',
    value: i.value,
    icon: <BenefitIcon name={i.value} size={15} />
}));

interface FigmaBenefitsTableProps {
    config?: BenefitsBarConfig;
    onChangeConfig: (config: BenefitsBarConfig) => void;
}

export function FigmaBenefitsTable({ config, onChangeConfig }: FigmaBenefitsTableProps) {
    const currentConfig: BenefitsBarConfig = {
        ...DEFAULT_BENEFITS_BAR_CONFIG,
        ...(config || {}),
        items: (config?.items && config.items.length > 0) ? config.items : DEFAULT_BENEFITS_BAR_CONFIG.items
    };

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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '4px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text-primary, #ffffff)' }}>Itens de Benefícios</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '12px', fontWeight: 400, color: 'var(--text-secondary, #a1a1aa)' }}>
                            Exibir Barra de Benefícios
                        </span>
                        <button
                            type="button"
                            role="switch"
                            aria-checked={currentConfig.enabled}
                            onClick={() => updateConfig({ enabled: !currentConfig.enabled })}
                            style={{
                                position: 'relative',
                                width: '32px',
                                height: '18px',
                                borderRadius: '999px',
                                backgroundColor: currentConfig.enabled ? '#007af5' : 'rgba(255, 255, 255, 0.15)',
                                border: 'none',
                                cursor: 'pointer',
                                padding: '2px',
                                transition: 'background-color 0.2s ease',
                                display: 'flex',
                                alignItems: 'center',
                                flexShrink: 0
                            }}
                            title={currentConfig.enabled ? 'Barra de Benefícios Ativa' : 'Barra de Benefícios Inativa'}
                        >
                            <span
                                style={{
                                    width: '14px',
                                    height: '14px',
                                    borderRadius: '50%',
                                    backgroundColor: '#ffffff',
                                    transform: currentConfig.enabled ? 'translateX(14px)' : 'translateX(0px)',
                                    transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.3)'
                                }}
                            />
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={handleAddItem}
                        style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '8px', backgroundColor: 'var(--accent-blue, #007af5)', color: '#ffffff', border: 'none', fontSize: '12px', fontWeight: 500, cursor: 'pointer', height: '32px' }}
                    >
                        <Plus size={14} /> Adicionar Benefício
                    </button>
                </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {currentConfig.items.map((item) => (
                    <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '6px 10px', backgroundColor: 'var(--bg-card, rgba(255, 255, 255, 0.04))', borderRadius: '8px' }}>
                        <button
                            type="button"
                            role="switch"
                            aria-checked={item.enabled}
                            onClick={() => handleUpdateItem(item.id, { enabled: !item.enabled })}
                            style={{
                                position: 'relative',
                                width: '32px',
                                height: '18px',
                                borderRadius: '999px',
                                backgroundColor: item.enabled ? '#10b981' : 'rgba(255, 255, 255, 0.15)',
                                border: 'none',
                                cursor: 'pointer',
                                padding: '2px',
                                transition: 'background-color 0.2s ease',
                                display: 'flex',
                                alignItems: 'center',
                                flexShrink: 0
                            }}
                            title={item.enabled ? 'Benefício Ativo' : 'Benefício Inativo'}
                        >
                            <span
                                style={{
                                    width: '14px',
                                    height: '14px',
                                    borderRadius: '50%',
                                    backgroundColor: '#ffffff',
                                    transform: item.enabled ? 'translateX(14px)' : 'translateX(0px)',
                                    transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.3)'
                                }}
                            />
                        </button>

                        <div style={{ width: '46px' }}>
                            <CustomDropdown
                                grid
                                gridColumns={4}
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
