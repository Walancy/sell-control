"use client";

import React from 'react';
import { BenefitsBarConfig } from '@/lib/types/bannerEditor';
import { CustomDropdown } from '@/components/ui/CustomDropdown';
import { SidebarPillInput } from './FigmaSidebarInputs';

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

const sectionBoxStyle: React.CSSProperties = {
    backgroundColor: 'var(--bg-secondary, rgba(255, 255, 255, 0.03))',
    borderRadius: '10px',
    padding: '10px 12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
};

const labelStyle: React.CSSProperties = {
    fontSize: '11px',
    fontWeight: 600,
    color: 'var(--text-muted, #a1a1aa)',
    textTransform: 'uppercase',
    letterSpacing: '0.04em'
};

const colorSwatchBoxStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'var(--bg-card, rgba(255, 255, 255, 0.03))',
    padding: '4px 8px',
    borderRadius: '8px',
    height: '32px'
};

interface FigmaBenefitsStylePanelProps {
    config?: BenefitsBarConfig;
    onChangeConfig: (config: BenefitsBarConfig) => void;
}

export function FigmaBenefitsStylePanel({ config, onChangeConfig }: FigmaBenefitsStylePanelProps) {
    const currentConfig = config || {
        enabled: true,
        bgColor: '#111114',
        bgOpacity: 90,
        fontFamily: 'Inter',
        textColor: '#ffffff',
        iconColor: '#ff6b00',
        items: []
    };

    const updateConfig = (updated: Partial<BenefitsBarConfig>) => {
        onChangeConfig({ ...currentConfig, ...updated });
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {/* Visibilidade */}
            <div style={sectionBoxStyle}>
                <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', fontWeight: 600, fontSize: '12px', color: 'var(--text-primary, #ffffff)' }}>
                    Exibir Barra de Benefícios
                    <input
                        type="checkbox"
                        checked={currentConfig.enabled}
                        onChange={(e) => updateConfig({ enabled: e.target.checked })}
                        style={{ width: '16px', height: '16px', accentColor: 'var(--accent-blue, #007af5)', cursor: 'pointer' }}
                    />
                </label>
            </div>

            {/* Aparência */}
            <div style={sectionBoxStyle}>
                <span style={labelStyle}>Aparência</span>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', alignItems: 'center' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted, #a1a1aa)' }}>Cor do Fundo</span>
                        <div style={colorSwatchBoxStyle}>
                            <input
                                type="color"
                                value={currentConfig.bgColor || '#111114'}
                                onChange={(e) => updateConfig({ bgColor: e.target.value })}
                                style={{ width: '32px', height: '24px', border: 'none', borderRadius: '4px', cursor: 'pointer', backgroundColor: 'transparent' }}
                            />
                            <span style={{ fontSize: '11px', textTransform: 'uppercase', fontFamily: 'monospace', color: 'var(--text-primary, #ffffff)' }}>{currentConfig.bgColor}</span>
                        </div>
                    </div>

                    <SidebarPillInput
                        label="Opacidade"
                        value={String(currentConfig.bgOpacity ?? 90)}
                        unit="%"
                        onChange={(v) => updateConfig({ bgOpacity: Math.min(100, Math.max(0, parseInt(v) || 0)) })}
                    />
                </div>
            </div>

            {/* Tipografia */}
            <div style={sectionBoxStyle}>
                <span style={labelStyle}>Tipografia</span>
                <CustomDropdown
                    label="Fonte"
                    options={fontFamiliesOptions}
                    value={currentConfig.fontFamily || 'Inter'}
                    onChange={(val) => updateConfig({ fontFamily: val })}
                />
            </div>

            {/* Cores */}
            <div style={sectionBoxStyle}>
                <span style={labelStyle}>Cores dos Elementos</span>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted, #a1a1aa)' }}>Texto</span>
                        <div style={colorSwatchBoxStyle}>
                            <input
                                type="color"
                                value={currentConfig.textColor || '#ffffff'}
                                onChange={(e) => updateConfig({ textColor: e.target.value })}
                                style={{ width: '32px', height: '24px', border: 'none', borderRadius: '4px', cursor: 'pointer', backgroundColor: 'transparent' }}
                            />
                            <span style={{ fontSize: '11px', textTransform: 'uppercase', fontFamily: 'monospace', color: 'var(--text-primary, #ffffff)' }}>{currentConfig.textColor}</span>
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted, #a1a1aa)' }}>Ícones</span>
                        <div style={colorSwatchBoxStyle}>
                            <input
                                type="color"
                                value={currentConfig.iconColor || '#ff6b00'}
                                onChange={(e) => updateConfig({ iconColor: e.target.value })}
                                style={{ width: '32px', height: '24px', border: 'none', borderRadius: '4px', cursor: 'pointer', backgroundColor: 'transparent' }}
                            />
                            <span style={{ fontSize: '11px', textTransform: 'uppercase', fontFamily: 'monospace', color: 'var(--text-primary, #ffffff)' }}>{currentConfig.iconColor}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
