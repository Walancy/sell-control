"use client";

import React from 'react';
import { BenefitsBarConfig } from '@/lib/types/bannerEditor';
import { CustomDropdown } from '@/components/ui/CustomDropdown';
import { SidebarPillInput, SidebarSliderInput } from './FigmaSidebarInputs';
import { FigmaColorPickerRow, FigmaColorPickerSwatch } from './FigmaColorPickerRow';
import { OpacityIcon, FontSizeIcon, WeightIcon, GrainIcon, BlurIcon } from './FigmaStyleIcons';

import { DEFAULT_BENEFITS_BAR_CONFIG } from './FigmaBenefitsTable';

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
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
    paddingBottom: '12px'
};

function StyleSectionTitle({ children }: { children: React.ReactNode }) {
    return <div style={{ fontWeight: 400, color: '#ffffff', fontSize: '12px' }}>{children}</div>;
}

interface FigmaBenefitsStylePanelProps {
    config?: BenefitsBarConfig;
    onChangeConfig: (config: BenefitsBarConfig) => void;
}

export function FigmaBenefitsStylePanel({ config, onChangeConfig }: FigmaBenefitsStylePanelProps) {
    const currentConfig: BenefitsBarConfig = {
        ...DEFAULT_BENEFITS_BAR_CONFIG,
        ...(config || {}),
        items: (config?.items && config.items.length > 0) ? config.items : DEFAULT_BENEFITS_BAR_CONFIG.items
    };

    const updateConfig = (updated: Partial<BenefitsBarConfig>) => {
        onChangeConfig({ ...currentConfig, ...updated });
    };

    const handleNumUpdate = (field: keyof BenefitsBarConfig, valStr: string) => {
        let parsed = parseFloat(valStr);
        if (isNaN(parsed)) parsed = 0;
        updateConfig({ [field]: parsed });
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

            {/* 2. Fundo, Blur & Efeitos */}
            <div style={sectionBoxStyle}>
                <StyleSectionTitle>Fundo, Blur & Efeitos</StyleSectionTitle>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ display: 'flex', gap: '6px', flex: 1 }}>
                        <SidebarPillInput
                            label={<OpacityIcon />}
                            title="Opacidade do Fundo"
                            value={currentConfig.bgOpacity ?? 90}
                            unit="%"
                            max={100}
                            onChange={(v) => handleNumUpdate('bgOpacity', v)}
                        />
                        <SidebarPillInput
                            label={<GrainIcon />}
                            title="Intensidade de Grain / Ruído"
                            value={currentConfig.grainIntensity ?? 0}
                            unit="%"
                            max={100}
                            onChange={(v) => handleNumUpdate('grainIntensity', v)}
                        />
                    </div>
                    <FigmaColorPickerSwatch
                        color={currentConfig.bgColor || '#111114'}
                        opacity={currentConfig.bgOpacity ?? 90}
                        onChangeColor={(hex) => updateConfig({ bgColor: hex })}
                        onChangeOpacity={(op) => updateConfig({ bgOpacity: op })}
                    />
                </div>

                <SidebarSliderInput
                    label={<BlurIcon />}
                    title="Intensidade de Blur / Desfoque"
                    value={currentConfig.backdropBlur ?? 8}
                    min={0}
                    max={40}
                    unit="px"
                    onChange={(val) => updateConfig({ backdropBlur: val })}
                />
            </div>

            {/* 3. Fonte & Texto */}
            <div style={sectionBoxStyle}>
                <StyleSectionTitle>Fonte & Texto</StyleSectionTitle>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ flex: 1 }}>
                        <CustomDropdown
                            compact
                            options={fontFamiliesOptions}
                            value={currentConfig.fontFamily || 'Inter'}
                            onChange={(val) => updateConfig({ fontFamily: val })}
                            placeholder="Selecione a Fonte"
                        />
                    </div>
                    <FigmaColorPickerSwatch
                        color={currentConfig.textColor || '#ffffff'}
                        onChangeColor={(hex) => updateConfig({ textColor: hex })}
                    />
                </div>

                <div style={{ display: 'flex', gap: '6px' }}>
                    <SidebarPillInput
                        label={<FontSizeIcon />}
                        title="Tamanho da Fonte (px)"
                        value={currentConfig.fontSize ?? 8}
                        unit="px"
                        onChange={(v) => handleNumUpdate('fontSize', v)}
                    />
                    <SidebarPillInput
                        label={<WeightIcon />}
                        title="Peso da Fonte"
                        value={currentConfig.fontWeight ?? 500}
                        step={100}
                        min={100}
                        max={900}
                        onChange={(v) => {
                            let parsed = parseFloat(v);
                            if (isNaN(parsed)) parsed = 500;
                            const rounded = Math.min(900, Math.max(100, Math.round(parsed / 100) * 100));
                            updateConfig({ fontWeight: rounded });
                        }}
                    />
                    <button
                        type="button"
                        title="Alternar Maiúsculas / Minúsculas"
                        onClick={() => updateConfig({ textTransform: currentConfig.textTransform === 'uppercase' ? 'none' : 'uppercase' })}
                        style={{
                            width: '36px',
                            height: '30px',
                            fontSize: '11px',
                            fontWeight: currentConfig.textTransform === 'uppercase' ? 600 : 400,
                            backgroundColor: currentConfig.textTransform === 'uppercase' ? '#007af5' : '#27272a',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            flexShrink: 0
                        }}
                    >
                        AA
                    </button>
                </div>
            </div>

            {/* 4. Ícones & Destaques */}
            <div style={sectionBoxStyle}>
                <StyleSectionTitle>Ícones & Destaques</StyleSectionTitle>
                <FigmaColorPickerRow
                    label="Cor dos Ícones"
                    color={currentConfig.iconColor || '#ff6b00'}
                    onChangeColor={(hex) => updateConfig({ iconColor: hex })}
                />
            </div>
        </div>
    );
}
