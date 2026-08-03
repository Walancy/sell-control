"use client";

import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { BenefitsBarConfig, BenefitItem } from '@/lib/types/bannerEditor';
import { CustomDropdown } from '@/components/ui/CustomDropdown';
import { SidebarPillInput } from './FigmaSidebarInputs';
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

const fontFamiliesOptions = [
    { label: 'Inter', value: 'Inter' },
    { label: 'Roboto', value: 'Roboto' },
    { label: 'Outfit', value: 'Outfit' },
    { label: 'Montserrat', value: 'Montserrat' },
    { label: 'Playfair Display', value: 'Playfair Display' },
    { label: 'Poppins', value: 'Poppins' },
    { label: 'Space Grotesk', value: 'Space Grotesk' },
    { label: 'Bebas Neue', value: 'Bebas Neue' },
    { label: 'Oswald', value: 'Oswald' },
    { label: 'Raleway', value: 'Raleway' },
    { label: 'Lato', value: 'Lato' },
    { label: 'Open Sans', value: 'Open Sans' },
    { label: 'Lora', value: 'Lora' },
    { label: 'Cinzel', value: 'Cinzel' },
    { label: 'Pacifico', value: 'Pacifico' }
];

const iconOptions = BENEFIT_ICONS.map(i => ({
    label: '',
    value: i.value,
    icon: <BenefitIcon name={i.value} size={15} />
}));

interface FigmaBenefitsTabProps {
    config?: BenefitsBarConfig;
    onChangeConfig: (config: BenefitsBarConfig) => void;
}

export function FigmaBenefitsTab({ config, onChangeConfig }: FigmaBenefitsTabProps) {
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', color: '#ffffff', fontSize: '13px' }}>
            {/* Control Switcher & Customizations Bar */}
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px', padding: '12px 16px', backgroundColor: 'rgba(255, 255, 255, 0.03)', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                {/* Active Toggle Switch */}
                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontWeight: 600 }}>
                    <input
                        type="checkbox"
                        checked={currentConfig.enabled}
                        onChange={(e) => updateConfig({ enabled: e.target.checked })}
                        style={{ width: '16px', height: '16px', accentColor: '#007af5', cursor: 'pointer' }}
                    />
                    Exibir Barra de Benefícios Inferior
                </label>

                {/* Customizations Controls */}
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '16px' }}>
                    {/* Font Dropdown */}
                    <div style={{ width: '140px' }}>
                        <CustomDropdown
                            compact
                            options={fontFamiliesOptions}
                            value={currentConfig.fontFamily || 'Inter'}
                            onChange={(val) => updateConfig({ fontFamily: val })}
                        />
                    </div>

                    {/* Opacity Pill */}
                    <div style={{ width: '85px' }}>
                        <SidebarPillInput
                            label="Opacidade"
                            value={String(currentConfig.bgOpacity ?? 90)}
                            unit="%"
                            onChange={(v) => updateConfig({ bgOpacity: Math.min(100, Math.max(0, parseInt(v) || 0)) })}
                        />
                    </div>

                    {/* Color Pickers (32x30px swatches) */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontSize: '11px', color: '#a1a1aa' }}>Fundo</span>
                        <input
                            type="color"
                            value={currentConfig.bgColor || '#111114'}
                            onChange={(e) => updateConfig({ bgColor: e.target.value })}
                            style={{ width: '32px', height: '30px', border: 'none', borderRadius: '6px', cursor: 'pointer', backgroundColor: 'transparent' }}
                        />
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontSize: '11px', color: '#a1a1aa' }}>Texto</span>
                        <input
                            type="color"
                            value={currentConfig.textColor || '#ffffff'}
                            onChange={(e) => updateConfig({ textColor: e.target.value })}
                            style={{ width: '32px', height: '30px', border: 'none', borderRadius: '6px', cursor: 'pointer', backgroundColor: 'transparent' }}
                        />
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontSize: '11px', color: '#a1a1aa' }}>Ícone</span>
                        <input
                            type="color"
                            value={currentConfig.iconColor || '#ff6b00'}
                            onChange={(e) => updateConfig({ iconColor: e.target.value })}
                            style={{ width: '32px', height: '30px', border: 'none', borderRadius: '6px', cursor: 'pointer', backgroundColor: 'transparent' }}
                        />
                    </div>
                </div>
            </div>

            {/* Benefits Table */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '12px 16px', backgroundColor: 'rgba(255, 255, 255, 0.02)', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontWeight: 600, fontSize: '13px' }}>Itens de Benefícios</span>
                    <button
                        type="button"
                        onClick={handleAddItem}
                        style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '8px', backgroundColor: '#007af5', color: '#ffffff', border: 'none', fontSize: '12px', fontWeight: 500, cursor: 'pointer' }}
                    >
                        <Plus size={14} /> Adicionar Benefício
                    </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {currentConfig.items.map((item) => (
                        <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 10px', backgroundColor: 'rgba(255, 255, 255, 0.04)', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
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
                                style={{ flex: 1, padding: '6px 10px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: '#ffffff', fontSize: '13px', outline: 'none' }}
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
        </div>
    );
}
