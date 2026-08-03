"use client";

import React, { useState } from 'react';
import { Square, Sparkles, Droplet, Ban, Percent, FileText, Ticket } from 'lucide-react';
import { BannerElement } from '@/lib/types/bannerEditor';
import { SidebarPillInput, SidebarSliderInput } from './FigmaSidebarInputs';
import { FigmaColorPickerSwatch } from './FigmaColorPickerRow';
import {
    DashedIcon, RadiusIcon, ThicknessIcon, OpacityIcon, BlurIcon, GrainIcon,
    WidthIcon, HeightIcon, PaddingIcon, FontSizeIcon, WeightIcon
} from './FigmaStyleIcons';
import { CustomDropdown } from '@/components/ui/CustomDropdown';

interface FigmaCouponStylePanelProps {
    selectedElement: BannerElement;
    onUpdateElement: (id: string, updated: Partial<BannerElement>) => void;
}

const fontOptions = ['Inter', 'Roboto', 'Outfit', 'Montserrat', 'Playfair Display', 'Poppins', 'Space Grotesk', 'Bebas Neue', 'Oswald', 'Raleway', 'Lato', 'Open Sans', 'Lora', 'Cinzel', 'Pacifico'].map(f => ({ label: f, value: f }));

const textTargetOptions = [
    { label: 'Valor do Desconto', value: 'val', icon: <Percent size={13} /> },
    { label: 'Regra / Condição', value: 'min', icon: <FileText size={13} /> },
    { label: 'Código do Cupom', value: 'code', icon: <Ticket size={13} /> }
];

const borderStyles: Array<{ label: string; value: BannerElement['borderStyle']; icon: React.ReactNode }> = [
    { label: 'Sólido', value: 'solid', icon: <Square size={13} /> },
    { label: 'Tracejado', value: 'dashed', icon: <DashedIcon /> },
    { label: 'Brilho / Glow', value: 'glow', icon: <Sparkles size={13} /> },
    { label: 'Gradiente', value: 'gradient', icon: <Droplet size={13} /> },
    { label: 'Nenhum', value: 'none', icon: <Ban size={13} /> }
];

const sectionBoxStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: '8px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '12px' };
function StyleSectionTitle({ children }: { children: React.ReactNode }) { return <div style={{ fontWeight: 400, color: '#ffffff', fontSize: '12px' }}>{children}</div>; }

export function FigmaCouponStylePanel({ selectedElement, onUpdateElement }: FigmaCouponStylePanelProps) {
    const [targetText, setTargetText] = useState<'val' | 'min' | 'code'>('val');

    const handleUpdate = (updated: Partial<BannerElement>) => onUpdateElement(selectedElement.id, updated);
    const handleNumUpdate = (field: keyof BannerElement, valStr: string, maxVal?: number) => {
        let parsed = parseFloat(valStr);
        if (isNaN(parsed)) parsed = 0;
        if (maxVal !== undefined) parsed = Math.min(maxVal, parsed);
        onUpdateElement(selectedElement.id, { [field]: parsed });
    };

    const isUppercase = selectedElement.textTransform === 'uppercase';
    const targetSizeField = targetText === 'val' ? 'couponValSize' : (targetText === 'min' ? 'couponMinSize' : 'couponCodeSize');
    const targetSizeVal = targetText === 'val' ? (selectedElement.couponValSize ?? 22) : (targetText === 'min' ? (selectedElement.couponMinSize ?? 11) : (selectedElement.couponCodeSize ?? 10));

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* 1. Borda & Contorno */}
            <div style={sectionBoxStyle}>
                <StyleSectionTitle>Borda & Contorno</StyleSectionTitle>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ display: 'flex', height: '30px', backgroundColor: '#27272a', borderRadius: '6px', padding: '2px', boxSizing: 'border-box', gap: '2px', flex: 1 }}>
                        {borderStyles.map((b) => (
                            <button
                                key={b.value}
                                type="button"
                                title={b.label}
                                onClick={() => handleUpdate({ borderStyle: b.value })}
                                style={{ flex: 1, height: '26px', border: 'none', backgroundColor: (selectedElement.borderStyle || 'solid') === b.value ? '#007af5' : 'transparent', color: (selectedElement.borderStyle || 'solid') === b.value ? '#ffffff' : '#a1a1aa', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                            >
                                {b.icon}
                            </button>
                        ))}
                    </div>
                    <FigmaColorPickerSwatch color={selectedElement.borderColor || '#ff6b00'} opacity={selectedElement.borderOpacity ?? 100} onChangeColor={(hex) => handleUpdate({ borderColor: hex })} onChangeOpacity={(op) => handleUpdate({ borderOpacity: op })} />
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                    <SidebarPillInput label={<RadiusIcon />} title="Arredondamento (Radius)" value={selectedElement.borderRadius ?? 16} unit="px" onChange={(v) => handleNumUpdate('borderRadius', v)} />
                    <SidebarPillInput label={<ThicknessIcon />} title="Espessura da Borda" value={selectedElement.borderWidth ?? 1.5} unit="px" onChange={(v) => handleNumUpdate('borderWidth', v)} />
                </div>
            </div>

            {/* 2. Fundo, Blur & Efeitos */}
            <div style={sectionBoxStyle}>
                <StyleSectionTitle>Fundo, Blur & Efeitos</StyleSectionTitle>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ display: 'flex', gap: '6px', flex: 1 }}>
                        <SidebarPillInput label={<OpacityIcon />} title="Opacidade do Fundo" value={selectedElement.bgOpacity ?? 95} unit="%" max={100} onChange={(v) => handleNumUpdate('bgOpacity', v, 100)} />
                        <SidebarPillInput label={<GrainIcon />} title="Intensidade de Grain / Ruído" value={selectedElement.grainIntensity ?? 0} unit="%" max={100} onChange={(v) => handleNumUpdate('grainIntensity', v, 100)} />
                    </div>
                    <FigmaColorPickerSwatch color={selectedElement.bgColor || '#ffffff'} opacity={selectedElement.bgOpacity ?? 95} onChangeColor={(hex) => handleUpdate({ bgColor: hex })} onChangeOpacity={(op) => handleUpdate({ bgOpacity: op })} />
                </div>
                <SidebarSliderInput label={<BlurIcon />} title="Intensidade de Blur" value={selectedElement.backdropBlur ?? 8} min={0} max={40} unit="px" onChange={(val) => handleUpdate({ backdropBlur: val })} />
            </div>

            {/* 3. Tipografia & Fonte */}
            <div style={sectionBoxStyle}>
                <StyleSectionTitle>Fonte & Texto</StyleSectionTitle>
                <CustomDropdown compact options={textTargetOptions} value={targetText} onChange={(val) => setTargetText(val as 'val' | 'min' | 'code')} placeholder="Texto a Configurar" />
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ flex: 1 }}>
                        <CustomDropdown compact options={fontOptions} value={selectedElement.fontFamily || 'Inter'} onChange={(val) => handleUpdate({ fontFamily: val })} placeholder="Selecione a Fonte" />
                    </div>
                    <FigmaColorPickerSwatch color={selectedElement.textColor || '#111827'} onChangeColor={(hex) => handleUpdate({ textColor: hex })} />
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                    <SidebarPillInput label={<FontSizeIcon />} title="Tamanho da Fonte (px)" value={targetSizeVal} unit="px" onChange={(v) => handleNumUpdate(targetSizeField, v)} />
                    <SidebarPillInput
                        label={<WeightIcon />}
                        title="Peso da Fonte"
                        value={selectedElement.fontWeight ?? 700}
                        step={100}
                        min={100}
                        max={900}
                        onChange={(v) => {
                            let parsed = parseFloat(v);
                            if (isNaN(parsed)) parsed = 700;
                            handleUpdate({ fontWeight: Math.min(900, Math.max(100, Math.round(parsed / 100) * 100)) });
                        }}
                    />
                    <button
                        type="button"
                        title="Alternar Maiúsculas / Minúsculas"
                        onClick={() => handleUpdate({ textTransform: isUppercase ? 'none' : 'uppercase' })}
                        style={{ width: '36px', height: '30px', fontSize: '11px', fontWeight: isUppercase ? 600 : 400, backgroundColor: isUppercase ? '#007af5' : '#27272a', color: '#ffffff', border: 'none', borderRadius: '6px', cursor: 'pointer', flexShrink: 0 }}
                    >
                        AA
                    </button>
                </div>
            </div>

            {/* 4. Dimensionamento */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <StyleSectionTitle>Dimensionamento</StyleSectionTitle>
                <div style={{ display: 'flex', gap: '6px' }}>
                    <SidebarPillInput label={<WidthIcon />} title="Largura (%)" value={selectedElement.width ?? 25} unit="%" max={100} onChange={(v) => handleNumUpdate('width', v, 100)} />
                    <SidebarPillInput label={<HeightIcon />} title="Altura (%)" value={selectedElement.height ?? 18} unit="%" max={100} onChange={(v) => handleNumUpdate('height', v, 100)} />
                    <SidebarPillInput label={<PaddingIcon />} title="Padding Interno" value={selectedElement.padding ?? 14} unit="px" onChange={(v) => handleNumUpdate('padding', v)} />
                </div>
            </div>
        </div>
    );
}
