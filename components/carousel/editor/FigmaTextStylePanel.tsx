"use client";

import React from 'react';
import { AlignLeft, AlignCenter, AlignRight, AlignJustify, Italic, Underline, Strikethrough } from 'lucide-react';
import { BannerElement } from '@/lib/types/bannerEditor';
import { CustomDropdown } from '@/components/ui/CustomDropdown';
import { SidebarPillInput } from './FigmaSidebarInputs';
import { FigmaColorPickerSwatch } from './FigmaColorPickerRow';
import { FontSizeIcon, WeightIcon, OpacityIcon } from './FigmaStyleIcons';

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

const toolBtnGroupStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#27272a',
    borderRadius: '6px',
    padding: '2px',
    height: '30px',
    boxSizing: 'border-box'
};

const toolBtnStyle = (active: boolean): React.CSSProperties => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    height: '26px',
    borderRadius: '4px',
    border: 'none',
    backgroundColor: active ? '#007af5' : 'transparent',
    color: active ? '#ffffff' : '#a1a1aa',
    cursor: 'pointer',
    transition: 'all 0.15s ease'
});

interface FigmaTextStylePanelProps {
    selectedElement: BannerElement;
    onUpdateElement: (id: string, updated: Partial<BannerElement>) => void;
}

export function FigmaTextStylePanel({ selectedElement, onUpdateElement }: FigmaTextStylePanelProps) {
    const handleUpdate = (updated: Partial<BannerElement>) => onUpdateElement(selectedElement.id, updated);
    const handleNumUpdate = (field: keyof BannerElement, valStr: string) => {
        let num = parseFloat(valStr);
        if (isNaN(num)) num = 0;
        handleUpdate({ [field]: num });
    };

    const isUppercase = selectedElement.textTransform === 'uppercase';
    const isItalic = selectedElement.fontStyle === 'italic';
    const isUnderline = selectedElement.textDecoration === 'underline';
    const isStrike = selectedElement.textDecoration === 'line-through';

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* 1. Conteúdo do Texto */}
            <div style={sectionBoxStyle}>
                <StyleSectionTitle>Conteúdo do Texto</StyleSectionTitle>
                <textarea
                    value={selectedElement.text || ''}
                    onChange={(e) => handleUpdate({ text: e.target.value })}
                    placeholder="Digite seu texto..."
                    rows={2}
                    style={{
                        width: '100%',
                        backgroundColor: '#27272a',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '6px 8px',
                        color: '#ffffff',
                        fontSize: '11px',
                        outline: 'none',
                        resize: 'vertical',
                        boxSizing: 'border-box',
                        fontFamily: selectedElement.fontFamily || 'inherit'
                    }}
                />
            </div>

            {/* 2. Fonte & Texto */}
            <div style={sectionBoxStyle}>
                <StyleSectionTitle>Fonte & Texto</StyleSectionTitle>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ flex: 1 }}>
                        <CustomDropdown
                            compact
                            options={fontFamiliesOptions}
                            value={selectedElement.fontFamily || 'Inter'}
                            onChange={(val) => handleUpdate({ fontFamily: val })}
                            placeholder="Selecione a Fonte"
                        />
                    </div>
                    <FigmaColorPickerSwatch
                        color={selectedElement.textColor || '#ffffff'}
                        onChangeColor={(hex) => handleUpdate({ textColor: hex })}
                    />
                </div>

                <div style={{ display: 'flex', gap: '6px' }}>
                    <SidebarPillInput
                        label={<FontSizeIcon />}
                        title="Tamanho da Fonte (px)"
                        value={selectedElement.fontSize ?? 24}
                        unit="px"
                        onChange={(v) => handleNumUpdate('fontSize', v)}
                    />
                    <SidebarPillInput
                        label={<WeightIcon />}
                        title="Peso da Fonte"
                        value={selectedElement.fontWeight ?? 400}
                        step={100}
                        min={100}
                        max={900}
                        onChange={(v) => {
                            let parsed = parseFloat(v);
                            if (isNaN(parsed)) parsed = 400;
                            const rounded = Math.min(900, Math.max(100, Math.round(parsed / 100) * 100));
                            handleUpdate({ fontWeight: rounded });
                        }}
                    />
                    <button
                        type="button"
                        title="Alternar Maiúsculas / Minúsculas"
                        onClick={() => handleUpdate({ textTransform: isUppercase ? 'none' : 'uppercase' })}
                        style={{
                            width: '36px',
                            height: '30px',
                            fontSize: '11px',
                            fontWeight: isUppercase ? 600 : 400,
                            backgroundColor: isUppercase ? '#007af5' : '#27272a',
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

                <div style={{ display: 'flex', gap: '6px' }}>
                    <div style={{ ...toolBtnGroupStyle, flex: 1 }}>
                        <button type="button" onClick={() => handleUpdate({ textAlign: 'left' })} style={toolBtnStyle(selectedElement.textAlign === 'left' || !selectedElement.textAlign)} title="Alinhar à Esquerda"><AlignLeft size={13} /></button>
                        <button type="button" onClick={() => handleUpdate({ textAlign: 'center' })} style={toolBtnStyle(selectedElement.textAlign === 'center')} title="Centralizar"><AlignCenter size={13} /></button>
                        <button type="button" onClick={() => handleUpdate({ textAlign: 'right' })} style={toolBtnStyle(selectedElement.textAlign === 'right')} title="Alinhar à Direita"><AlignRight size={13} /></button>
                        <button type="button" onClick={() => handleUpdate({ textAlign: 'justify' })} style={toolBtnStyle(selectedElement.textAlign === 'justify')} title="Justificar"><AlignJustify size={13} /></button>
                    </div>

                    <div style={{ ...toolBtnGroupStyle, flex: 1 }}>
                        <button type="button" onClick={() => handleUpdate({ fontStyle: isItalic ? 'normal' : 'italic' })} style={toolBtnStyle(isItalic)} title="Itálico"><Italic size={13} /></button>
                        <button type="button" onClick={() => handleUpdate({ textDecoration: isUnderline ? 'none' : 'underline' })} style={toolBtnStyle(isUnderline)} title="Sublinhado"><Underline size={13} /></button>
                        <button type="button" onClick={() => handleUpdate({ textDecoration: isStrike ? 'none' : 'line-through' })} style={toolBtnStyle(isStrike)} title="Tachado"><Strikethrough size={13} /></button>
                    </div>
                </div>
            </div>

            {/* 3. Opacidade & Fundo da Caixa */}
            <div style={sectionBoxStyle}>
                <StyleSectionTitle>Fundo & Opacidade</StyleSectionTitle>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ flex: 1 }}>
                        <SidebarPillInput
                            label={<OpacityIcon />}
                            title="Opacidade do Elemento"
                            value={selectedElement.opacity ?? 100}
                            unit="%"
                            max={100}
                            onChange={(v) => handleNumUpdate('opacity', v)}
                        />
                    </div>
                    <FigmaColorPickerSwatch
                        color={selectedElement.bgColor || 'transparent'}
                        opacity={selectedElement.opacity ?? 100}
                        onChangeColor={(hex) => handleUpdate({ bgColor: hex })}
                    />
                </div>
            </div>
        </div>
    );
}
