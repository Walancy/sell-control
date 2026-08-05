"use client";

import React, { useState, useRef } from 'react';
import {
    AlignLeft,
    AlignCenter,
    AlignRight,
    AlignStartVertical,
    AlignCenterVertical,
    AlignEndVertical,
    RotateCw,
    FlipHorizontal,
    FlipVertical,
    Lock,
    Eye,
    Droplet,
    Grid,
    Plus,
    Square,
    Sparkles,
    Moon,
    MoreHorizontal,
    Maximize2,
    Eraser
} from 'lucide-react';
import { HeroSlideData, BannerElement, BenefitsBarConfig } from '@/lib/types/bannerEditor';
import { SidebarPillInput } from './FigmaSidebarInputs';
import { FigmaCouponStylePanel } from './FigmaCouponStylePanel';
import { FigmaTextStylePanel } from './FigmaTextStylePanel';
import { FigmaBenefitsStylePanel } from './FigmaBenefitsStylePanel';
import { TabId } from './FigmaTabHeader';
import { Slider } from '@/components/ui/Slider';
import { removeSolidBackground } from '@/lib/utils/removeImageBackground';

interface FigmaSidebarPanelProps {
    slide: HeroSlideData;
    selectedElementId?: string | null;
    onUpdateElement?: (id: string, updated: Partial<BannerElement>) => void;
    activeTab?: TabId;
    benefitsConfig?: BenefitsBarConfig;
    onChangeBenefitsConfig?: (config: BenefitsBarConfig) => void;
}

export function FigmaSidebarPanel({
    slide,
    selectedElementId,
    onUpdateElement,
    activeTab,
    benefitsConfig,
    onChangeBenefitsConfig
}: FigmaSidebarPanelProps) {
    const selectedElement = (slide.elements || []).find(el => el.id === selectedElementId);
    const [bgTolerance, setBgTolerance] = useState(32);
    const [removingBg, setRemovingBg] = useState(false);
    const [removeBgError, setRemoveBgError] = useState<string | null>(null);
    const removeBgDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const removeBgRequestIdRef = useRef(0);

    // Debounced live preview: recomputes from the pristine `originalSrc` every time
    // (never from an already-processed `src`), so re-adjusting stays non-destructive.
    const scheduleBackgroundPreview = (tolerance: number, element: BannerElement) => {
        const baseSrc = element.originalSrc || element.src;
        if (!baseSrc || !onUpdateElement) return;

        if (removeBgDebounceRef.current) clearTimeout(removeBgDebounceRef.current);
        setRemoveBgError(null);

        removeBgDebounceRef.current = setTimeout(async () => {
            const requestId = ++removeBgRequestIdRef.current;
            setRemovingBg(true);
            try {
                const result = await removeSolidBackground(baseSrc, tolerance);
                if (requestId !== removeBgRequestIdRef.current) return; // a newer drag superseded this one
                onUpdateElement(element.id, { src: result, originalSrc: baseSrc });
            } catch (err) {
                console.error('Erro ao remover fundo da imagem:', err);
                if (requestId === removeBgRequestIdRef.current) {
                    setRemoveBgError('Não foi possível remover o fundo desta imagem.');
                }
            } finally {
                if (requestId === removeBgRequestIdRef.current) setRemovingBg(false);
            }
        }, 120);
    };

    const handleToleranceChange = (value: number) => {
        setBgTolerance(value);
        if (selectedElement && selectedElement.type === 'image') {
            scheduleBackgroundPreview(value, selectedElement);
        }
    };

    const handleRestoreOriginalImage = () => {
        if (!selectedElement || !selectedElement.originalSrc || !onUpdateElement) return;
        onUpdateElement(selectedElement.id, { src: selectedElement.originalSrc });
    };

    const handleFieldChange = (field: keyof BannerElement, value: any) => {
        if (!selectedElement || !onUpdateElement) return;
        onUpdateElement(selectedElement.id, { [field]: value });
    };

    const handleNumberFieldChange = (field: keyof BannerElement, valStr: string) => {
        if (!selectedElement || !onUpdateElement) return;
        let num = parseFloat(valStr);
        if (isNaN(num)) num = 0;
        if (field === 'rotation') {
            num = Math.min(360, Math.max(0, num));
        }
        onUpdateElement(selectedElement.id, { [field]: num });
    };

    const handleRotate = () => {
        if (!selectedElement || !onUpdateElement) return;
        const current = selectedElement.rotation ?? 0;
        onUpdateElement(selectedElement.id, { rotation: (current + 90) % 360 });
    };

    const handleFlipHorizontal = () => {
        if (!selectedElement || !onUpdateElement) return;
        onUpdateElement(selectedElement.id, { flipH: !selectedElement.flipH });
    };

    const handleFlipVertical = () => {
        if (!selectedElement || !onUpdateElement) return;
        onUpdateElement(selectedElement.id, { flipV: !selectedElement.flipV });
    };

    const getElementTypeName = (type?: string) => {
        switch (type) {
            case 'rectangle': return 'Retângulo';
            case 'ellipse': return 'Elipse';
            case 'line': return 'Linha';
            case 'arrow': return 'Seta';
            case 'polygon': return 'Polígono';
            case 'star': return 'Estrela';
            case 'pen': return 'Caneta / Desenho';
            case 'text': return 'Texto';
            case 'coupon': return 'Cupom';
            case 'button': return 'Botão';
            case 'image': return 'Imagem';
            default: return 'Elemento';
        }
    };

    const posX = selectedElement ? String(selectedElement.x ?? 0) : '0';
    const posY = selectedElement ? String(selectedElement.y ?? 0) : '0';
    const angle = selectedElement ? String(selectedElement.rotation ?? 0) : '0';
    const width = selectedElement ? String(selectedElement.width ?? 20) : '20';
    const height = selectedElement ? String(selectedElement.height ?? 20) : '20';
    const opacity = selectedElement ? String(selectedElement.opacity ?? 100) : '100';
    const radius = selectedElement ? String(selectedElement.borderRadius ?? 0) : '0';
    const fillColor = selectedElement?.bgColor || '#ff6b00';
    const borderColor = selectedElement?.borderColor || '#ffffff';
    const borderWidth = selectedElement?.borderWidth ?? 2;

    if (!selectedElement && activeTab === 'beneficios') {
        return (
            <aside style={{
                width: '270px',
                backgroundColor: '#111114ff',
                borderLeft: 'none',
                padding: '14px 20px',
                color: '#ffffff',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                fontSize: '11px',
                userSelect: 'none',
                height: '100%',
                boxSizing: 'border-box',
                overflowY: 'auto'
            }}>
                <div style={sectionBoxStyle}>
                    <span style={{ fontWeight: 600, color: '#ffffff', fontSize: '13px' }}>
                        Barra de Benefícios
                    </span>
                </div>
                <FigmaBenefitsStylePanel
                    config={benefitsConfig}
                    onChangeConfig={onChangeBenefitsConfig || (() => { })}
                />
            </aside>
        );
    }

    return (
        <aside style={{
            width: '270px',
            backgroundColor: '#111114ff',
            borderLeft: 'none',
            padding: '14px 20px',
            color: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            fontSize: '11px',
            userSelect: 'none',
            height: '100%',
            boxSizing: 'border-box',
            overflowY: 'auto'
        }}>
            {/* TOP COMPONENT HEADER */}
            <div style={sectionBoxStyle}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontWeight: 600, color: '#ffffff', fontSize: '13px' }}>
                        {selectedElement ? getElementTypeName(selectedElement.type) : 'Elemento'}
                    </span>
                </div>
            </div>



            {/* POSITION SECTION */}
            <div style={sectionBoxStyle}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={sectionTitleStyle}>Position</span>
                    <Maximize2 size={13} color="#a1a1aa" style={{ cursor: 'pointer' }} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                    <div style={btnGroupStyle}>
                        <button type="button" onClick={() => handleFieldChange('x', 5)} style={toolBtnStyle} title="Align Left"><AlignLeft size={13} /></button>
                        <button type="button" onClick={() => handleFieldChange('x', 40)} style={toolBtnStyle} title="Align Center"><AlignCenter size={13} /></button>
                        <button type="button" onClick={() => handleFieldChange('x', 75)} style={toolBtnStyle} title="Align Right"><AlignRight size={13} /></button>
                    </div>
                    <div style={btnGroupStyle}>
                        <button type="button" onClick={() => handleFieldChange('y', 5)} style={toolBtnStyle} title="Align Top"><AlignStartVertical size={13} /></button>
                        <button type="button" onClick={() => handleFieldChange('y', 40)} style={toolBtnStyle} title="Align Middle"><AlignCenterVertical size={13} /></button>
                        <button type="button" onClick={() => handleFieldChange('y', 75)} style={toolBtnStyle} title="Align Bottom"><AlignEndVertical size={13} /></button>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                    <SidebarPillInput label="X" value={posX} onChange={(v) => handleNumberFieldChange('x', v)} />
                    <SidebarPillInput label="Y" value={posY} onChange={(v) => handleNumberFieldChange('y', v)} />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                    <SidebarPillInput
                        label="∠"
                        value={angle}
                        unit="°"
                        onChange={(v) => handleNumberFieldChange('rotation', v)}
                    />
                    <div style={btnGroupStyle}>
                        <button
                            type="button"
                            onClick={handleRotate}
                            style={toolBtnStyle}
                            title="Girar 90°"
                        >
                            <RotateCw size={13} />
                        </button>
                        <button
                            type="button"
                            onClick={handleFlipHorizontal}
                            style={{
                                ...toolBtnStyle,
                                backgroundColor: selectedElement?.flipH ? '#007af5' : 'transparent',
                                color: selectedElement?.flipH ? '#ffffff' : '#a1a1aa',
                                borderRadius: '4px'
                            }}
                            title="Espelhar Horizontalmente"
                        >
                            <FlipHorizontal size={13} />
                        </button>
                        <button
                            type="button"
                            onClick={handleFlipVertical}
                            style={{
                                ...toolBtnStyle,
                                backgroundColor: selectedElement?.flipV ? '#007af5' : 'transparent',
                                color: selectedElement?.flipV ? '#ffffff' : '#a1a1aa',
                                borderRadius: '4px'
                            }}
                            title="Espelhar Verticalmente"
                        >
                            <FlipVertical size={13} />
                        </button>
                    </div>
                </div>
            </div>

            {/* SELEÇÃO DO TIPO CUPOM OU TEXTO — PAINÉIS DE ESTILIZAÇÃO DEDICADOS */}
            {selectedElement && selectedElement.type === 'coupon' && onUpdateElement ? (
                <FigmaCouponStylePanel
                    selectedElement={selectedElement}
                    onUpdateElement={onUpdateElement}
                />
            ) : selectedElement && (selectedElement.type === 'text' || selectedElement.text !== undefined) && onUpdateElement ? (
                <FigmaTextStylePanel
                    selectedElement={selectedElement}
                    onUpdateElement={onUpdateElement}
                />
            ) : (
                <>
                    {/* LAYOUT SECTION (W & H) */}
                    <div style={sectionBoxStyle}>
                        <span style={sectionTitleStyle}>Layout</span>
                        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                            <SidebarPillInput label="W" value={width} onChange={(v) => handleNumberFieldChange('width', v)} />
                            <SidebarPillInput label="H" value={height} onChange={(v) => handleNumberFieldChange('height', v)} />
                            <button type="button" style={activeSquareBtnStyle} title="Lock Aspect Ratio">
                                <Lock size={13} color="#ffffff" />
                            </button>
                        </div>
                    </div>

                    {/* APPEARANCE SECTION (Opacity & Radius) */}
                    <div style={sectionBoxStyle}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <span style={sectionTitleStyle}>Appearance</span>
                            <div style={{ display: 'flex', gap: '6px' }}>
                                <Eye size={13} color="#a1a1aa" style={{ cursor: 'pointer' }} />
                                <Droplet size={13} color="#a1a1aa" style={{ cursor: 'pointer' }} />
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                            <SidebarPillInput label="" value={opacity} unit="%" onChange={(v) => handleNumberFieldChange('opacity', v)} flex={1.2} />
                            <SidebarPillInput label="" value={radius} onChange={(v) => handleNumberFieldChange('borderRadius', v)} flex={1} />
                            <button type="button" style={squareBtnStyle} title="Corner Options">
                                <Square size={13} color="#a1a1aa" />
                            </button>
                        </div>
                    </div>

                    {/* FILL SECTION (not applicable to image elements) */}
                    {selectedElement?.type !== 'image' && (
                        <div style={sectionBoxStyle}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <span style={sectionTitleStyle}>Fill</span>
                                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                                    <Grid size={13} color="#a1a1aa" style={{ cursor: 'pointer' }} />
                                    <Plus size={13} color="#a1a1aa" style={{ cursor: 'pointer' }} />
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <input
                                    type="color"
                                    value={fillColor}
                                    onChange={(e) => handleFieldChange('bgColor', e.target.value)}
                                    style={{
                                        width: '28px',
                                        height: '28px',
                                        padding: 0,
                                        border: 'none',
                                        borderRadius: '6px',
                                        cursor: 'pointer',
                                        backgroundColor: 'transparent'
                                    }}
                                />
                                <SidebarPillInput label="#" value={fillColor.replace('#', '')} onChange={(v) => handleFieldChange('bgColor', `#${v}`)} />
                            </div>
                        </div>
                    )}

                    {/* BACKGROUND REMOVAL (image elements only) — live preview while dragging */}
                    {selectedElement?.type === 'image' && (
                        <div style={sectionBoxStyle}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <span style={sectionTitleStyle}>Remover Fundo</span>
                                <Eraser size={13} color="#a1a1aa" />
                            </div>
                            <p style={{ fontSize: '10px', color: '#a1a1aa', margin: 0, lineHeight: 1.4 }}>
                                Torna transparente a cor sólida ao redor da imagem conforme você ajusta (funciona melhor em fotos com fundo uniforme).
                            </p>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '10.5px', color: '#a1a1aa' }}>
                                <span style={{ width: '70px' }}>Sensibilidade</span>
                                <div style={{ flex: 1, margin: '0 8px' }}>
                                    <Slider min={5} max={150} value={bgTolerance} onChange={handleToleranceChange} />
                                </div>
                                <span style={{ color: '#ffffff', width: '28px', textAlign: 'right', fontWeight: 600 }}>{bgTolerance}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <span style={{ fontSize: '10px', color: removingBg ? '#007af5' : 'transparent' }}>
                                    Atualizando pré-visualização...
                                </span>
                                <button
                                    type="button"
                                    onClick={handleRestoreOriginalImage}
                                    disabled={!selectedElement.originalSrc || selectedElement.src === selectedElement.originalSrc}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        color: (!selectedElement.originalSrc || selectedElement.src === selectedElement.originalSrc) ? '#52525b' : '#a1a1aa',
                                        fontSize: '10.5px',
                                        fontWeight: 600,
                                        cursor: (!selectedElement.originalSrc || selectedElement.src === selectedElement.originalSrc) ? 'not-allowed' : 'pointer',
                                        textDecoration: 'underline'
                                    }}
                                >
                                    Restaurar Original
                                </button>
                            </div>
                            {removeBgError && (
                                <span style={{ fontSize: '10px', color: '#ef4444' }}>{removeBgError}</span>
                            )}
                        </div>
                    )}

                    {/* TYPOGRAPHY SECTION (Enabled for Text & Editable Elements) */}
                    {selectedElement && (selectedElement.type === 'text' || selectedElement.text !== undefined) && (
                        <div style={sectionBoxStyle}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <span style={sectionTitleStyle}>Typography</span>
                            </div>

                            {/* Text Input Content */}
                            <textarea
                                value={selectedElement.text || ''}
                                onChange={(e) => handleFieldChange('text', e.target.value)}
                                placeholder="Digite o texto..."
                                rows={2}
                                style={{
                                    width: '100%',
                                    backgroundColor: '#27272a',
                                    border: '1px solid rgba(255, 255, 255, 0.1)',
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

                            {/* Font Family Selector */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <span style={{ color: '#a1a1aa', fontSize: '10px' }}>Fonte</span>
                                <select
                                    value={selectedElement.fontFamily || 'Inter'}
                                    onChange={(e) => handleFieldChange('fontFamily', e.target.value)}
                                    style={{
                                        width: '100%',
                                        height: '30px',
                                        backgroundColor: '#27272a',
                                        border: 'none',
                                        borderRadius: '6px',
                                        padding: '0 8px',
                                        color: '#ffffff',
                                        fontSize: '11px',
                                        outline: 'none',
                                        cursor: 'pointer'
                                    }}
                                >
                                    {['Inter', 'Roboto', 'Poppins', 'Montserrat', 'Playfair Display', 'Oswald', 'Outfit', 'Dancing Script', 'Pacifico', 'Fira Code', 'Raleway', 'Cinzel'].map(font => (
                                        <option key={font} value={font} style={{ backgroundColor: '#1e1e20', color: '#ffffff' }}>
                                            {font}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Size & Weight */}
                            <div style={{ display: 'flex', gap: '6px' }}>
                                <SidebarPillInput
                                    label="Size"
                                    value={selectedElement.fontSize ?? 24}
                                    unit="px"
                                    onChange={(v) => handleNumberFieldChange('fontSize', v)}
                                />
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                    <select
                                        value={selectedElement.fontWeight || 600}
                                        onChange={(e) => handleNumberFieldChange('fontWeight', e.target.value)}
                                        style={{
                                            height: '30px',
                                            backgroundColor: '#27272a',
                                            border: 'none',
                                            borderRadius: '6px',
                                            padding: '0 6px',
                                            color: '#ffffff',
                                            fontSize: '11px',
                                            outline: 'none',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        <option value={300} style={{ backgroundColor: '#1e1e20' }}>300 - Light</option>
                                        <option value={400} style={{ backgroundColor: '#1e1e20' }}>400 - Normal</option>
                                        <option value={500} style={{ backgroundColor: '#1e1e20' }}>500 - Medium</option>
                                        <option value={600} style={{ backgroundColor: '#1e1e20' }}>600 - SemiBold</option>
                                        <option value={700} style={{ backgroundColor: '#1e1e20' }}>700 - Bold</option>
                                        <option value={800} style={{ backgroundColor: '#1e1e20' }}>800 - ExtraBold</option>
                                    </select>
                                </div>
                            </div>

                            {/* Alignment & Format Toggles */}
                            <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                                <div style={btnGroupStyle}>
                                    <button
                                        type="button"
                                        onClick={() => handleFieldChange('textAlign', 'left')}
                                        style={{ ...toolBtnStyle, color: selectedElement.textAlign === 'left' ? '#ffffff' : '#a1a1aa' }}
                                        title="Alinhar à Esquerda"
                                    >
                                        <AlignLeft size={13} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleFieldChange('textAlign', 'center')}
                                        style={{ ...toolBtnStyle, color: (selectedElement.textAlign === 'center' || !selectedElement.textAlign) ? '#ffffff' : '#a1a1aa' }}
                                        title="Centralizar"
                                    >
                                        <AlignCenter size={13} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleFieldChange('textAlign', 'right')}
                                        style={{ ...toolBtnStyle, color: selectedElement.textAlign === 'right' ? '#ffffff' : '#a1a1aa' }}
                                        title="Alinhar à Direita"
                                    >
                                        <AlignRight size={13} />
                                    </button>
                                </div>

                                {/* Format Toggles */}
                                <div style={{ display: 'flex', gap: '2px' }}>
                                    <button
                                        type="button"
                                        onClick={() => handleFieldChange('fontStyle', selectedElement.fontStyle === 'italic' ? 'normal' : 'italic')}
                                        style={{ ...squareBtnStyle, width: '26px', height: '26px', backgroundColor: selectedElement.fontStyle === 'italic' ? '#007af5' : '#27272a' }}
                                        title="Itálico"
                                    >
                                        <span style={{ fontStyle: 'italic', fontWeight: 'bold', fontSize: '11px', color: '#ffffff' }}>I</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleFieldChange('textDecoration', selectedElement.textDecoration === 'underline' ? 'none' : 'underline')}
                                        style={{ ...squareBtnStyle, width: '26px', height: '26px', backgroundColor: selectedElement.textDecoration === 'underline' ? '#007af5' : '#27272a' }}
                                        title="Sublinhado"
                                    >
                                        <span style={{ textDecoration: 'underline', fontWeight: 'bold', fontSize: '11px', color: '#ffffff' }}>U</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleFieldChange('textTransform', selectedElement.textTransform === 'uppercase' ? 'none' : 'uppercase')}
                                        style={{ ...squareBtnStyle, width: '26px', height: '26px', backgroundColor: selectedElement.textTransform === 'uppercase' ? '#007af5' : '#27272a' }}
                                        title="Maiúsculas (TT)"
                                    >
                                        <span style={{ fontSize: '10px', fontWeight: 'bold', color: '#ffffff' }}>TT</span>
                                    </button>
                                </div>
                            </div>

                            {/* Spacing & Line Height */}
                            <div style={{ display: 'flex', gap: '6px' }}>
                                <SidebarPillInput
                                    label="Espaço"
                                    value={selectedElement.letterSpacing ?? 0}
                                    unit="px"
                                    onChange={(v) => handleNumberFieldChange('letterSpacing', v)}
                                />
                                <SidebarPillInput
                                    label="Altura"
                                    value={selectedElement.lineHeight ?? 1.2}
                                    onChange={(v) => handleNumberFieldChange('lineHeight', v)}
                                />
                            </div>

                            {/* Text Color */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <span style={{ color: '#a1a1aa', fontSize: '10px' }}>Cor do Texto</span>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <input
                                        type="color"
                                        value={selectedElement.textColor || '#ffffff'}
                                        onChange={(e) => handleFieldChange('textColor', e.target.value)}
                                        style={{
                                            width: '28px',
                                            height: '28px',
                                            padding: 0,
                                            border: 'none',
                                            borderRadius: '6px',
                                            cursor: 'pointer',
                                            backgroundColor: 'transparent'
                                        }}
                                    />
                                    <SidebarPillInput label="#" value={(selectedElement.textColor || '#ffffff').replace('#', '')} onChange={(v) => handleFieldChange('textColor', `#${v}`)} />
                                </div>
                            </div>

                            {/* Text Outline / Stroke */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <span style={{ color: '#a1a1aa', fontSize: '10px' }}>Contorno do Texto</span>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <input
                                        type="color"
                                        value={selectedElement.textStrokeColor || '#000000'}
                                        onChange={(e) => handleFieldChange('textStrokeColor', e.target.value)}
                                        style={{
                                            width: '28px',
                                            height: '28px',
                                            padding: 0,
                                            border: 'none',
                                            borderRadius: '6px',
                                            cursor: 'pointer',
                                            backgroundColor: 'transparent'
                                        }}
                                    />
                                    <SidebarPillInput label="Espessura" value={selectedElement.textStrokeWidth ?? 0} onChange={(v) => handleNumberFieldChange('textStrokeWidth', v)} />
                                </div>
                            </div>

                            {/* Text Background Badge */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <span style={{ color: '#a1a1aa', fontSize: '10px' }}>Fundo do Texto (Badge)</span>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <input
                                        type="color"
                                        value={selectedElement.textBgColor || '#000000'}
                                        onChange={(e) => handleFieldChange('textBgColor', e.target.value)}
                                        style={{
                                            width: '28px',
                                            height: '28px',
                                            padding: 0,
                                            border: 'none',
                                            borderRadius: '6px',
                                            cursor: 'pointer',
                                            backgroundColor: 'transparent'
                                        }}
                                    />
                                    <SidebarPillInput label="Padding" value={selectedElement.textBgPadding ?? 0} onChange={(v) => handleNumberFieldChange('textBgPadding', v)} />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* STROKE SECTION */}
                    <div style={sectionBoxStyle}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <span style={sectionTitleStyle}>Stroke</span>
                            <Plus size={14} color="#a1a1aa" style={{ cursor: 'pointer' }} />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <input
                                type="color"
                                value={borderColor}
                                onChange={(e) => handleFieldChange('borderColor', e.target.value)}
                                style={{
                                    width: '28px',
                                    height: '28px',
                                    padding: 0,
                                    border: 'none',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    backgroundColor: 'transparent'
                                }}
                            />
                            <SidebarPillInput label="Espessura" value={borderWidth} onChange={(v) => handleNumberFieldChange('borderWidth', v)} />
                        </div>
                    </div>
                </>
            )}
        </aside>
    );
}

const sectionBoxStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
    paddingBottom: '10px'
};

const sectionTitleStyle: React.CSSProperties = { fontWeight: 400, color: '#ffffff', fontSize: '12px' };
const btnGroupStyle: React.CSSProperties = { display: 'flex', height: '30px', backgroundColor: '#27272a', borderRadius: '6px', padding: '2px', flex: 1, boxSizing: 'border-box' };
const toolBtnStyle: React.CSSProperties = { flex: 1, height: '26px', border: 'none', background: 'transparent', color: '#a1a1aa', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' };
const squareBtnStyle: React.CSSProperties = { width: '30px', height: '30px', borderRadius: '6px', border: 'none', backgroundColor: '#27272a', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 };
const activeSquareBtnStyle: React.CSSProperties = { width: '30px', height: '30px', borderRadius: '6px', border: 'none', backgroundColor: '#007af5', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 };

