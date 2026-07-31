"use client";

import React from 'react';
import { Square, Sparkles, Droplet, Ban } from 'lucide-react';
import { BannerElement } from '@/lib/types/bannerEditor';
import { SidebarPillInput, SidebarSliderInput } from './FigmaSidebarInputs';
import { FigmaColorPickerRow, FigmaColorPickerSwatch } from './FigmaColorPickerRow';
import {
    DashedIcon, RadiusIcon, ThicknessIcon, OpacityIcon,
    BlurIcon, GrainIcon, WidthIcon, HeightIcon,
    PaddingIcon, FontSizeIcon, WeightIcon
} from './FigmaStyleIcons';

import { CustomDropdown, Option } from '@/components/ui/CustomDropdown';

interface FigmaCouponStylePanelProps {
    selectedElement: BannerElement;
    onUpdateElement: (id: string, updated: Partial<BannerElement>) => void;
}

const fontFamilies = [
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

const fontOptions: Option[] = fontFamilies.map((f) => ({
    label: f.label,
    value: f.value
}));

const borderStyles: Array<{ label: string; value: BannerElement['borderStyle']; icon: React.ReactNode }> = [
    { label: 'Sólido', value: 'solid', icon: <Square size={13} /> },
    { label: 'Tracejado', value: 'dashed', icon: <DashedIcon /> },
    { label: 'Brilho / Glow', value: 'glow', icon: <Sparkles size={13} /> },
    { label: 'Gradiente', value: 'gradient', icon: <Droplet size={13} /> },
    { label: 'Nenhum', value: 'none', icon: <Ban size={13} /> }
];

const sectionBoxStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
    paddingBottom: '12px'
};

function StyleSectionTitle({ children }: { children: React.ReactNode }) {
    return (
        <div style={{ fontWeight: 400, color: '#ffffff', fontSize: '12px' }}>
            {children}
        </div>
    );
}

export function FigmaCouponStylePanel({ selectedElement, onUpdateElement }: FigmaCouponStylePanelProps) {
    const handleUpdate = (updated: Partial<BannerElement>) => {
        onUpdateElement(selectedElement.id, updated);
    };

    const handleNumUpdate = (field: keyof BannerElement, valStr: string, maxVal?: number) => {
        let parsed = parseFloat(valStr);
        if (isNaN(parsed)) parsed = 0;
        if (maxVal !== undefined) parsed = Math.min(maxVal, parsed);
        onUpdateElement(selectedElement.id, { [field]: parsed });
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* 1. Borda & Contorno */}
            <div style={sectionBoxStyle}>
                <StyleSectionTitle>Borda & Contorno</StyleSectionTitle>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{
                        display: 'flex',
                        height: '30px',
                        backgroundColor: '#27272a',
                        borderRadius: '6px',
                        padding: '2px',
                        boxSizing: 'border-box',
                        gap: '2px',
                        flex: 1
                    }}>
                        {borderStyles.map((b) => {
                            const isActive = (selectedElement.borderStyle || 'solid') === b.value;
                            return (
                                <button
                                    key={b.value}
                                    type="button"
                                    title={b.label}
                                    onClick={() => handleUpdate({ borderStyle: b.value })}
                                    style={{
                                        flex: 1,
                                        height: '26px',
                                        border: 'none',
                                        backgroundColor: isActive ? '#007af5' : 'transparent',
                                        color: isActive ? '#ffffff' : '#a1a1aa',
                                        borderRadius: '4px',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        padding: 0
                                    }}
                                >
                                    {b.icon}
                                </button>
                            );
                        })}
                    </div>

                    <FigmaColorPickerSwatch
                        color={selectedElement.borderColor || '#ff6b00'}
                        opacity={selectedElement.borderOpacity ?? 100}
                        onChangeColor={(hex) => handleUpdate({ borderColor: hex })}
                        onChangeOpacity={(op) => handleUpdate({ borderOpacity: op })}
                    />
                </div>

                <div style={{ display: 'flex', gap: '6px' }}>
                    <SidebarPillInput
                        label={<RadiusIcon />}
                        title="Arredondamento (Radius)"
                        value={selectedElement.borderRadius ?? 16}
                        unit="px"
                        onChange={(v) => handleNumUpdate('borderRadius', v)}
                    />
                    <SidebarPillInput
                        label={<ThicknessIcon />}
                        title="Espessura da Borda"
                        value={selectedElement.borderWidth ?? 1.5}
                        unit="px"
                        onChange={(v) => handleNumUpdate('borderWidth', v)}
                    />
                </div>
            </div>

            {/* 2. Fundo, Blur & Efeitos */}
            <div style={sectionBoxStyle}>
                <StyleSectionTitle>Fundo, Blur & Efeitos</StyleSectionTitle>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ display: 'flex', gap: '6px', flex: 1 }}>
                        <SidebarPillInput
                            label={<OpacityIcon />}
                            title="Opacidade do Fundo"
                            value={selectedElement.bgOpacity ?? 95}
                            unit="%"
                            max={100}
                            onChange={(v) => handleNumUpdate('bgOpacity', v, 100)}
                        />
                        <SidebarPillInput
                            label={<GrainIcon />}
                            title="Intensidade de Grain / Ruído"
                            value={selectedElement.grainIntensity ?? 0}
                            unit="%"
                            max={100}
                            onChange={(v) => handleNumUpdate('grainIntensity', v, 100)}
                        />
                    </div>

                    {/* Quadradinho da cor do fundo à direita */}
                    <FigmaColorPickerSwatch
                        color={selectedElement.bgColor || '#ffffff'}
                        opacity={selectedElement.bgOpacity ?? 95}
                        onChangeColor={(hex) => handleUpdate({ bgColor: hex })}
                        onChangeOpacity={(op) => handleUpdate({ bgOpacity: op })}
                    />
                </div>

                {/* Barra de arraste slider para Blur em baixo */}
                <SidebarSliderInput
                    label={<BlurIcon />}
                    title="Intensidade de Blur"
                    value={selectedElement.backdropBlur ?? 8}
                    min={0}
                    max={40}
                    unit="px"
                    onChange={(val) => handleUpdate({ backdropBlur: val })}
                />
            </div>

            {/* 3. Tipografia & Fonte */}
            <div style={sectionBoxStyle}>
                <StyleSectionTitle>Fonte & Texto</StyleSectionTitle>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ flex: 1 }}>
                        <CustomDropdown
                            options={fontOptions}
                            value={selectedElement.fontFamily || 'Inter'}
                            onChange={(val) => handleUpdate({ fontFamily: val })}
                            placeholder="Selecione a Fonte"
                        />
                    </div>

                    {/* Quadradinho da cor do texto à direita da seleção de fonte */}
                    <FigmaColorPickerSwatch
                        color={selectedElement.textColor || '#111827'}
                        onChangeColor={(hex) => handleUpdate({ textColor: hex })}
                    />
                </div>

                <div style={{ display: 'flex', gap: '6px' }}>
                    <SidebarPillInput
                        label={<FontSizeIcon />}
                        title="Tamanho da Fonte (px)"
                        value={selectedElement.couponValSize ?? 24}
                        unit="px"
                        onChange={(v) => handleNumUpdate('couponValSize', v)}
                    />
                    <SidebarPillInput
                        label={<WeightIcon />}
                        title="Peso da Fonte"
                        value={selectedElement.fontWeight ?? 700}
                        onChange={(v) => handleNumUpdate('fontWeight', v)}
                    />
                    <button
                        type="button"
                        title="Alternar Maiúsculas / Minúsculas"
                        onClick={() => handleUpdate({ textTransform: selectedElement.textTransform === 'uppercase' ? 'none' : 'uppercase' })}
                        style={{
                            width: '36px',
                            height: '30px',
                            fontSize: '11px',
                            fontWeight: selectedElement.textTransform === 'uppercase' ? 600 : 400,
                            backgroundColor: selectedElement.textTransform === 'uppercase' ? '#007af5' : '#27272a',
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

            {/* 4. Dimensionamento */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <StyleSectionTitle>Dimensionamento</StyleSectionTitle>
                <div style={{ display: 'flex', gap: '6px' }}>
                    <SidebarPillInput
                        label={<WidthIcon />}
                        title="Largura (%)"
                        value={selectedElement.width ?? 25}
                        unit="%"
                        max={100}
                        onChange={(v) => handleNumUpdate('width', v, 100)}
                    />
                    <SidebarPillInput
                        label={<HeightIcon />}
                        title="Altura (%)"
                        value={selectedElement.height ?? 18}
                        unit="%"
                        max={100}
                        onChange={(v) => handleNumUpdate('height', v, 100)}
                    />
                    <SidebarPillInput
                        label={<PaddingIcon />}
                        title="Padding Interno"
                        value={selectedElement.padding ?? 14}
                        unit="px"
                        onChange={(v) => handleNumUpdate('padding', v)}
                    />
                </div>
            </div>
        </div>
    );
}
