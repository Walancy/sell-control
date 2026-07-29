'use client';

import React, { useState } from 'react';
import {
    Trash2,
    Copy,
    ChevronUp,
    ChevronDown,
    RefreshCw,
    Ticket,
    Type,
    Sliders,
    ImagePlus,
    Image as ImageIcon,
    Square,
    EyeOff,
    Heart,
    Sparkles,
    Zap,
    ShoppingBag,
    AlignLeft,
    AlignCenter,
    AlignRight,
    AlignStartVertical,
    AlignCenterVertical,
    AlignEndVertical,
    Plus,
    Minus,
    FileText
} from 'lucide-react';
import { HeroSlideData, BannerElement, BannerConfig } from '@/lib/types/bannerEditor';

interface BannerSidebarEditorProps {
    slide: HeroSlideData;
    selectedElement?: BannerElement | null;
    onUpdateSlide: (updates: Partial<HeroSlideData>) => void;
    onUpdateConfig: (config: BannerConfig) => void;
    onUpdateElement: (id: string, updated: Partial<BannerElement>) => void;
    onDeleteElement: (id: string) => void;
    onDuplicateElement: (id: string) => void;
    onSelectElement: (id: string | null) => void;
    onReorderElement: (id: string, direction: 'up' | 'down') => void;
    onChangeImageUrl: (url: string) => void;
    onAddElement: (type: 'button' | 'hotspot' | 'text' | 'image') => void;
    onOpenSelectCouponModal?: () => void;
}

const THEMES = [
    { id: 'brand-dark', label: 'Escuro' },
    { id: 'brand-orange', label: 'Laranja' },
    { id: 'brand-light', label: 'Claro' },
    { id: 'mothers-day', label: 'Rosa' }
] as const;

const ICON_OPTIONS = [
    { id: '', label: 'Nenhum', Icon: null },
    { id: 'Sparkles', label: 'Sparkles', Icon: Sparkles },
    { id: 'Heart', label: 'Coração', Icon: Heart },
    { id: 'Zap', label: 'Raio', Icon: Zap },
    { id: 'ShoppingBag', label: 'Sacola', Icon: ShoppingBag }
] as const;

const FONT_FAMILIES = [
    { id: 'inherit', label: 'Padrão' },
    { id: 'Georgia, serif', label: 'Georgia' },
    { id: 'Arial, sans-serif', label: 'Arial' },
    { id: 'Verdana, sans-serif', label: 'Verdana' },
    { id: "'Courier New', monospace", label: 'Courier' }
] as const;

const FONT_WEIGHTS = [400, 500, 600, 700, 800, 900];

const COUPON_CARD_TEMPLATES: { id: string; label: string; patch: Partial<BannerElement> }[] = [
    { id: 'classic', label: 'Clássico', patch: { borderRadius: 16, borderStyle: 'dashed', borderWidth: 1.5, borderColor: '#000000', borderOpacity: 18, bgOpacity: 100, shadowEnabled: true } },
    { id: 'outline', label: 'Contorno', patch: { borderRadius: 12, borderStyle: 'solid', borderWidth: 2, borderColor: '#ff6b00', borderOpacity: 100, bgOpacity: 90, shadowEnabled: false } },
    { id: 'minimal', label: 'Minimalista', patch: { borderRadius: 20, borderStyle: 'none', borderWidth: 0, bgOpacity: 100, shadowEnabled: true } },
    { id: 'sharp', label: 'Reto', patch: { borderRadius: 4, borderStyle: 'solid', borderWidth: 1, borderColor: '#111827', borderOpacity: 100, bgOpacity: 100, shadowEnabled: false } }
];

const elementLabel = (el: BannerElement) => {
    switch (el.type) {
        case 'text': return `${el.text?.slice(0, 20) || 'Texto livre'}`;
        case 'image': return el.src ? 'Imagem' : 'Imagem (sem arquivo)';
        case 'coupon': return `${el.code || 'Cupom'} (${el.val || ''})`;
        case 'hotspot': return `Hotspot (${el.url || 'sem link'})`;
        case 'button': default: return el.label || 'Botão';
    }
};

const elementIcon = (type: BannerElement['type']) => {
    const props = { size: 13 };
    switch (type) {
        case 'text': return <Type {...props} />;
        case 'image': return <ImageIcon {...props} />;
        case 'coupon': return <Ticket {...props} />;
        case 'hotspot': return <EyeOff {...props} />;
        case 'button': default: return <Square {...props} />;
    }
};

export const BannerSidebarEditor: React.FC<BannerSidebarEditorProps> = ({
    slide,
    selectedElement,
    onUpdateSlide,
    onUpdateConfig,
    onUpdateElement,
    onDeleteElement,
    onDuplicateElement,
    onSelectElement,
    onReorderElement,
    onChangeImageUrl,
    onAddElement,
    onOpenSelectCouponModal
}) => {
    const [targetTab, setTargetTab] = useState<'conteudo' | 'fundo' | 'elementos' | 'beneficios'>('conteudo');
    const [alignH, setAlignH] = useState<'left' | 'center' | 'right'>('center');
    const [alignV, setAlignV] = useState<'top' | 'middle' | 'bottom'>('middle');

    const config = slide.config || {
        imagePositionX: 50,
        imagePositionY: 50,
        imageScale: 100,
        imageRotation: 0,
        overlayOpacity: 40
    };

    const elements = [...(slide.elements || [])].sort((a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0));

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
            if (event.target?.result) {
                onChangeImageUrl(event.target.result as string);
            }
        };
        reader.readAsDataURL(file);
    };

    const handleElementImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !selectedElement) return;
        const reader = new FileReader();
        reader.onload = (event) => {
            if (event.target?.result) {
                onUpdateElement(selectedElement.id, { src: event.target.result as string });
            }
        };
        reader.readAsDataURL(file);
    };

    const handleResetTransform = () => {
        if (targetTab === 'fundo') {
            onUpdateConfig({
                ...config,
                imagePositionX: 50,
                imagePositionY: 50,
                imageScale: 100,
                imageRotation: 0
            });
        } else if (selectedElement) {
            onUpdateElement(selectedElement.id, {
                x: 50,
                y: 50,
                width: 22,
                height: 35,
                rotation: 0
            });
        }
    };

    const handleAlignHChange = (mode: 'left' | 'center' | 'right') => {
        setAlignH(mode);
        const posX = mode === 'left' ? 10 : mode === 'center' ? 50 : 80;
        if (targetTab === 'fundo') {
            onUpdateConfig({ ...config, imagePositionX: posX });
        } else if (selectedElement) {
            onUpdateElement(selectedElement.id, { x: posX });
        }
    };

    const handleAlignVChange = (mode: 'top' | 'middle' | 'bottom') => {
        setAlignV(mode);
        const posY = mode === 'top' ? 10 : mode === 'middle' ? 50 : 80;
        if (targetTab === 'fundo') {
            onUpdateConfig({ ...config, imagePositionY: posY });
        } else if (selectedElement) {
            onUpdateElement(selectedElement.id, { y: posY });
        }
    };

    return (
        <div style={{
            width: '300px',
            borderLeft: '1px solid rgba(255, 255, 255, 0.08)',
            paddingLeft: '1.25rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            color: '#ffffff',
            userSelect: 'none'
        }}>
            {/* Target Tab Selector */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr 1fr',
                gap: '4px',
                backgroundColor: '#141416',
                padding: '3px',
                borderRadius: '8px',
                border: '1px solid rgba(255, 255, 255, 0.08)'
            }}>
                {([
                    { id: 'conteudo' as const, label: 'Conteúdo', Icon: FileText },
                    { id: 'fundo' as const, label: 'Fundo', Icon: ImageIcon },
                    { id: 'elementos' as const, label: 'Elementos', Icon: Sliders },
                    { id: 'beneficios' as const, label: 'Benefícios', Icon: Ticket }
                ]).map(tab => (
                    <button
                        key={tab.id}
                        type="button"
                        onClick={() => setTargetTab(tab.id)}
                        style={{
                            height: '30px',
                            borderRadius: '6px',
                            border: 'none',
                            backgroundColor: targetTab === tab.id ? '#007af5' : 'transparent',
                            color: targetTab === tab.id ? '#ffffff' : 'rgba(255, 255, 255, 0.6)',
                            fontSize: '10px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '2px'
                        }}
                    >
                        <tab.Icon size={13} />
                        <span>{tab.label}</span>
                    </button>
                ))}
            </div>

            {/* TAB: CONTEÚDO */}
            {targetTab === 'conteudo' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <Field label="Título">
                        <input
                            type="text"
                            value={slide.title}
                            onChange={(e) => onUpdateSlide({ title: e.target.value })}
                            placeholder="ESPECIAL DIA DAS MÃES"
                            style={inputStyle}
                        />
                    </Field>

                    <Field label="Subtítulo (badge)">
                        <input
                            type="text"
                            value={slide.subtitle || ''}
                            onChange={(e) => onUpdateSlide({ subtitle: e.target.value })}
                            placeholder="Amor que renova e transforma"
                            style={inputStyle}
                        />
                    </Field>

                    <Field label="Descrição">
                        <textarea
                            value={slide.description || ''}
                            onChange={(e) => onUpdateSlide({ description: e.target.value })}
                            placeholder="Presenteie com os melhores produtos..."
                            rows={3}
                            style={{ ...inputStyle, height: 'auto', paddingTop: '6px', paddingBottom: '6px', resize: 'vertical' }}
                        />
                    </Field>

                    <Field label="Tema de Cor">
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
                            {THEMES.map(theme => (
                                <button
                                    key={theme.id}
                                    type="button"
                                    onClick={() => onUpdateSlide({ theme: theme.id })}
                                    style={{
                                        height: '28px',
                                        borderRadius: '6px',
                                        border: slide.theme === theme.id ? '1.5px solid #007af5' : '1px solid rgba(255,255,255,0.08)',
                                        backgroundColor: slide.theme === theme.id ? 'rgba(0, 122, 245, 0.15)' : '#141416',
                                        color: '#ffffff',
                                        fontSize: '11px',
                                        fontWeight: 600,
                                        cursor: 'pointer'
                                    }}
                                >
                                    {theme.label}
                                </button>
                            ))}
                        </div>
                    </Field>

                    <Field label="Ícone">
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '4px' }}>
                            {ICON_OPTIONS.map(opt => {
                                const isActive = (slide.icon_name || '') === opt.id;
                                return (
                                    <button
                                        key={opt.id || 'none'}
                                        type="button"
                                        title={opt.label}
                                        onClick={() => onUpdateSlide({ icon_name: opt.id })}
                                        style={{
                                            height: '30px',
                                            borderRadius: '6px',
                                            border: isActive ? '1.5px solid #007af5' : '1px solid rgba(255,255,255,0.08)',
                                            backgroundColor: isActive ? 'rgba(0, 122, 245, 0.15)' : '#141416',
                                            color: '#ffffff',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        {opt.Icon ? <opt.Icon size={14} /> : <span style={{ fontSize: '9px', opacity: 0.6 }}>—</span>}
                                    </button>
                                );
                            })}
                        </div>
                    </Field>
                </div>
            )}

            {/* TAB: FUNDO */}
            {targetTab === 'fundo' && (
                <>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <SectionLabel>Mídia de Fundo</SectionLabel>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '6px 8px',
                            backgroundColor: '#161618',
                            borderRadius: '8px',
                            border: '1.5px solid #007af5'
                        }}>
                            <div style={{
                                width: '34px',
                                height: '34px',
                                borderRadius: '6px',
                                overflow: 'hidden',
                                backgroundColor: '#27272a',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0
                            }}>
                                {slide.image_url ? (
                                    <img src={slide.image_url} alt="Slot" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : (
                                    <ImageIcon size={16} color="rgba(255,255,255,0.4)" />
                                )}
                            </div>

                            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1px', overflow: 'hidden' }}>
                                <label style={{
                                    fontSize: '12px',
                                    fontWeight: 600,
                                    color: '#007af5',
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px'
                                }}>
                                    <span>{slide.image_url ? 'Alterar mídia →' : 'Inserir mídia →'}</span>
                                    <input type="file" accept="image/*" onChange={handleFileUpload} style={{ display: 'none' }} />
                                </label>
                                <span style={{ fontSize: '10.5px', color: 'rgba(255, 255, 255, 0.4)' }}>
                                    1920 × 600px recomendado
                                </span>
                            </div>

                            {slide.image_url && (
                                <button
                                    type="button"
                                    onClick={() => onChangeImageUrl('')}
                                    style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', padding: '2px' }}
                                    title="Remover Imagem"
                                >
                                    <Trash2 size={14} />
                                </button>
                            )}
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <SectionLabel>Enquadramento da Imagem</SectionLabel>
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr 1fr 28px',
                            gap: '3px',
                            backgroundColor: '#141416',
                            padding: '2px',
                            borderRadius: '8px',
                            border: '1px solid rgba(255,255,255,0.05)'
                        }}>
                            {([
                                { id: 'cover' as const, label: 'Cobrir' },
                                { id: 'contain' as const, label: 'Ajustar' },
                                { id: 'fill' as const, label: 'Esticar' }
                            ]).map(mode => (
                                <button
                                    key={mode.id}
                                    type="button"
                                    onClick={() => onUpdateConfig({ ...config, imageFit: mode.id })}
                                    style={{
                                        height: '24px',
                                        borderRadius: '5px',
                                        border: 'none',
                                        backgroundColor: (config.imageFit || 'cover') === mode.id ? '#007af5' : 'transparent',
                                        color: (config.imageFit || 'cover') === mode.id ? '#ffffff' : 'rgba(255, 255, 255, 0.6)',
                                        fontSize: '11px',
                                        fontWeight: 600,
                                        cursor: 'pointer'
                                    }}
                                >
                                    {mode.label}
                                </button>
                            ))}
                            <button
                                type="button"
                                onClick={handleResetTransform}
                                title="Redefinir posição/escala"
                                style={{
                                    height: '24px',
                                    borderRadius: '5px',
                                    border: 'none',
                                    backgroundColor: '#1f1f22',
                                    color: 'rgba(255, 255, 255, 0.6)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer'
                                }}
                            >
                                <RefreshCw size={12} />
                            </button>
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <SectionLabel>Cor Fundo Banner</SectionLabel>
                        <ColorField
                            value={config.bgColor || '#ff6b00'}
                            onChange={(val) => onUpdateConfig({ ...config, bgColor: val })}
                        />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <SectionLabel>Posição da Imagem</SectionLabel>
                        <AlignRow alignH={alignH} alignV={alignV} onAlignH={handleAlignHChange} onAlignV={handleAlignVChange} />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <SectionLabel>Ajustes Fundo</SectionLabel>
                        <ScrubbableTransformRow label="Scale" numValue={config.imageScale || 100} min={10} max={500} unit="%" onChange={(val) => onUpdateConfig({ ...config, imageScale: val })} />
                        <ScrubbableTransformRow label="Top (Y)" numValue={config.imagePositionY ?? 50} min={0} max={100} unit="%" onChange={(val) => onUpdateConfig({ ...config, imagePositionY: val })} />
                        <ScrubbableTransformRow label="Left (X)" numValue={config.imagePositionX ?? 50} min={0} max={100} unit="%" onChange={(val) => onUpdateConfig({ ...config, imagePositionX: val })} />
                        <ScrubbableTransformRow label="Rotate" numValue={config.imageRotation || 0} min={0} max={360} unit="°" onChange={(val) => onUpdateConfig({ ...config, imageRotation: val })} />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <SectionLabel>Overlay Escuro</SectionLabel>
                        <ScrubbableTransformRow label="Opacidade" numValue={config.overlayOpacity ?? 40} min={0} max={100} unit="%" onChange={(val) => onUpdateConfig({ ...config, overlayOpacity: val })} />
                        <ColorField value={config.overlayColor || '#000000'} onChange={(val) => onUpdateConfig({ ...config, overlayColor: val })} compact />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <SectionLabel>Filtros de Imagem</SectionLabel>
                        <ScrubbableTransformRow label="Brilho" numValue={config.imageBrightness ?? 100} min={0} max={200} unit="%" onChange={(val) => onUpdateConfig({ ...config, imageBrightness: val })} />
                        <ScrubbableTransformRow label="Contraste" numValue={config.imageContrast ?? 100} min={0} max={200} unit="%" onChange={(val) => onUpdateConfig({ ...config, imageContrast: val })} />
                        <ScrubbableTransformRow label="Saturação" numValue={config.imageSaturation ?? 100} min={0} max={200} unit="%" onChange={(val) => onUpdateConfig({ ...config, imageSaturation: val })} />
                        <ScrubbableTransformRow label="Preto e Branco" numValue={config.imageGrayscale ?? 0} min={0} max={100} unit="%" onChange={(val) => onUpdateConfig({ ...config, imageGrayscale: val })} />
                        {(config.imageBrightness !== undefined || config.imageContrast !== undefined || config.imageSaturation !== undefined || config.imageGrayscale) && (
                            <button
                                type="button"
                                onClick={() => onUpdateConfig({ ...config, imageBrightness: 100, imageContrast: 100, imageSaturation: 100, imageGrayscale: 0 })}
                                style={{ height: '24px', borderRadius: '5px', border: 'none', backgroundColor: '#1f1f22', color: 'rgba(255,255,255,0.6)', fontSize: '10.5px', fontWeight: 600, cursor: 'pointer' }}
                            >
                                Redefinir filtros
                            </button>
                        )}
                    </div>
                </>
            )}

            {/* TAB: ELEMENTOS (texto livre, imagem, botão, hotspot, cupom) */}
            {targetTab === 'elementos' && (
                <>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <SectionLabel>Adicionar Elemento</SectionLabel>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                            <AddButton icon={<Type size={13} />} label="Texto" onClick={() => onAddElement('text')} />
                            <AddButton icon={<ImagePlus size={13} />} label="Imagem" onClick={() => onAddElement('image')} />
                            <AddButton icon={<Square size={13} />} label="Botão" onClick={() => onAddElement('button')} />
                            <AddButton icon={<EyeOff size={13} />} label="Hotspot" onClick={() => onAddElement('hotspot')} />
                        </div>
                        <button
                            type="button"
                            onClick={onOpenSelectCouponModal}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px',
                                width: '100%',
                                height: '32px',
                                borderRadius: '8px',
                                border: '1.5px dashed #f97316',
                                backgroundColor: 'rgba(249, 115, 22, 0.1)',
                                color: '#f97316',
                                fontSize: '12px',
                                fontWeight: 700,
                                cursor: 'pointer'
                            }}
                        >
                            <Ticket size={14} />
                            <span>+ Cupom</span>
                        </button>
                    </div>

                    {elements.length > 0 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <SectionLabel>Camadas ({elements.length})</SectionLabel>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxHeight: '160px', overflowY: 'auto' }}>
                                {[...elements].reverse().map((el) => {
                                    const isSelected = selectedElement?.id === el.id;
                                    return (
                                        <div
                                            key={el.id}
                                            onClick={() => onSelectElement(el.id)}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '6px',
                                                padding: '5px 6px',
                                                borderRadius: '6px',
                                                backgroundColor: isSelected ? 'rgba(0, 122, 245, 0.2)' : '#141416',
                                                border: isSelected ? '1px solid #007af5' : '1px solid rgba(255,255,255,0.05)',
                                                fontSize: '11px',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            <span style={{ color: isSelected ? '#007af5' : 'rgba(255,255,255,0.7)', display: 'flex' }}>{elementIcon(el.type)}</span>
                                            <span style={{
                                                flex: 1,
                                                fontWeight: 600,
                                                color: isSelected ? '#ffffff' : 'rgba(255,255,255,0.85)',
                                                whiteSpace: 'nowrap',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis'
                                            }}>
                                                {elementLabel(el)}
                                            </span>
                                            <IconButton title="Trazer para frente" onClick={(e) => { e.stopPropagation(); onReorderElement(el.id, 'up'); }}>
                                                <ChevronUp size={12} />
                                            </IconButton>
                                            <IconButton title="Enviar para trás" onClick={(e) => { e.stopPropagation(); onReorderElement(el.id, 'down'); }}>
                                                <ChevronDown size={12} />
                                            </IconButton>
                                            <IconButton title="Duplicar" onClick={(e) => { e.stopPropagation(); onDuplicateElement(el.id); }}>
                                                <Copy size={12} />
                                            </IconButton>
                                            <IconButton title="Excluir" onClick={(e) => { e.stopPropagation(); onDeleteElement(el.id); }}>
                                                <Trash2 size={12} />
                                            </IconButton>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {selectedElement ? (
                        <>
                            {selectedElement.type === 'text' && (
                                <Field label="Texto">
                                    <textarea
                                        value={selectedElement.text || ''}
                                        onChange={(e) => onUpdateElement(selectedElement.id, { text: e.target.value })}
                                        rows={2}
                                        style={{ ...inputStyle, height: 'auto', paddingTop: '6px', paddingBottom: '6px', resize: 'vertical' }}
                                    />
                                </Field>
                            )}

                            {selectedElement.type === 'button' && (
                                <>
                                    <Field label="Texto do Botão">
                                        <input type="text" value={selectedElement.label || ''} onChange={(e) => onUpdateElement(selectedElement.id, { label: e.target.value })} style={inputStyle} />
                                    </Field>
                                    <Field label="Link (URL)">
                                        <input type="text" value={selectedElement.url || ''} onChange={(e) => onUpdateElement(selectedElement.id, { url: e.target.value })} style={inputStyle} />
                                    </Field>
                                </>
                            )}

                            {selectedElement.type === 'hotspot' && (
                                <Field label="Link (URL)">
                                    <input type="text" value={selectedElement.url || ''} onChange={(e) => onUpdateElement(selectedElement.id, { url: e.target.value })} style={inputStyle} />
                                </Field>
                            )}

                            {selectedElement.type === 'image' && (
                                <Field label="Imagem">
                                    <label style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '6px',
                                        height: '32px',
                                        borderRadius: '8px',
                                        border: '1.5px dashed #007af5',
                                        backgroundColor: 'rgba(0, 122, 245, 0.1)',
                                        color: '#007af5',
                                        fontSize: '12px',
                                        fontWeight: 700,
                                        cursor: 'pointer'
                                    }}>
                                        <ImagePlus size={14} />
                                        <span>{selectedElement.src ? 'Trocar imagem' : 'Carregar imagem'}</span>
                                        <input type="file" accept="image/*" onChange={handleElementImageUpload} style={{ display: 'none' }} />
                                    </label>
                                </Field>
                            )}

                            {selectedElement.type === 'text' && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                    <SectionLabel>Tipografia</SectionLabel>
                                    <select
                                        value={selectedElement.fontFamily || 'inherit'}
                                        onChange={(e) => onUpdateElement(selectedElement.id, { fontFamily: e.target.value })}
                                        style={selectStyle}
                                    >
                                        {FONT_FAMILIES.map(f => <option key={f.id} value={f.id}>{f.label}</option>)}
                                    </select>
                                    <select
                                        value={selectedElement.fontWeight || 700}
                                        onChange={(e) => onUpdateElement(selectedElement.id, { fontWeight: Number(e.target.value) })}
                                        style={selectStyle}
                                    >
                                        {FONT_WEIGHTS.map(w => <option key={w} value={w}>Peso {w}</option>)}
                                    </select>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '4px' }}>
                                        {([
                                            { id: 'left' as const, Icon: AlignLeft },
                                            { id: 'center' as const, Icon: AlignCenter },
                                            { id: 'right' as const, Icon: AlignRight }
                                        ]).map(opt => (
                                            <button
                                                key={opt.id}
                                                type="button"
                                                onClick={() => onUpdateElement(selectedElement.id, { textAlign: opt.id })}
                                                style={{
                                                    height: '28px',
                                                    borderRadius: '6px',
                                                    border: 'none',
                                                    backgroundColor: (selectedElement.textAlign || 'left') === opt.id ? '#007af5' : '#141416',
                                                    color: '#ffffff',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                <opt.Icon size={13} />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                <SectionLabel>Cores do Item</SectionLabel>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                                        <span style={{ fontSize: '10.5px', color: 'rgba(255,255,255,0.5)' }}>Cor Fundo</span>
                                        <ColorField value={selectedElement.bgColor || '#ffffff'} onChange={(val) => onUpdateElement(selectedElement.id, { bgColor: val })} compact />
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                                        <span style={{ fontSize: '10.5px', color: 'rgba(255,255,255,0.5)' }}>Cor Texto</span>
                                        <ColorField value={selectedElement.textColor || '#be185d'} onChange={(val) => onUpdateElement(selectedElement.id, { textColor: val })} compact />
                                    </div>
                                </div>
                            </div>

                            {(selectedElement.type === 'button' || selectedElement.type === 'text') && (
                                <ScrubbableTransformRow
                                    label="Tamanho da Fonte"
                                    numValue={selectedElement.fontSize || 14}
                                    min={10}
                                    max={64}
                                    unit="px"
                                    onChange={(val) => onUpdateElement(selectedElement.id, { fontSize: val })}
                                />
                            )}

                            {selectedElement.type === 'coupon' && (
                                <>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                        <SectionLabel>Modelo do Card</SectionLabel>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                                            {COUPON_CARD_TEMPLATES.map(tpl => (
                                                <button
                                                    key={tpl.id}
                                                    type="button"
                                                    onClick={() => onUpdateElement(selectedElement.id, tpl.patch)}
                                                    style={{
                                                        height: '28px',
                                                        borderRadius: '6px',
                                                        border: '1px solid rgba(255,255,255,0.1)',
                                                        backgroundColor: '#141416',
                                                        color: '#ffffff',
                                                        fontSize: '11px',
                                                        fontWeight: 600,
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    {tpl.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                        <SectionLabel>Borda do Card</SectionLabel>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '4px' }}>
                                            {([
                                                { id: 'dashed' as const, label: 'Tracejado' },
                                                { id: 'solid' as const, label: 'Sólido' },
                                                { id: 'none' as const, label: 'Nenhum' }
                                            ]).map(opt => (
                                                <button
                                                    key={opt.id}
                                                    type="button"
                                                    onClick={() => onUpdateElement(selectedElement.id, { borderStyle: opt.id })}
                                                    style={{
                                                        height: '26px',
                                                        borderRadius: '6px',
                                                        border: 'none',
                                                        backgroundColor: (selectedElement.borderStyle ?? 'dashed') === opt.id ? '#007af5' : '#141416',
                                                        color: '#ffffff',
                                                        fontSize: '10.5px',
                                                        fontWeight: 600,
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    {opt.label}
                                                </button>
                                            ))}
                                        </div>
                                        <ColorField value={selectedElement.borderColor || '#000000'} onChange={(val) => onUpdateElement(selectedElement.id, { borderColor: val })} compact />
                                        <ScrubbableTransformRow label="Opacidade" numValue={selectedElement.borderOpacity ?? 18} min={0} max={100} unit="%" onChange={(val) => onUpdateElement(selectedElement.id, { borderOpacity: val })} />
                                        <ScrubbableTransformRow label="Espessura" numValue={selectedElement.borderWidth ?? 1.5} min={0} max={8} step={0.5} unit="px" onChange={(val) => onUpdateElement(selectedElement.id, { borderWidth: val })} />
                                        <ScrubbableTransformRow label="Arredondamento" numValue={selectedElement.borderRadius ?? 16} min={0} max={40} unit="px" onChange={(val) => onUpdateElement(selectedElement.id, { borderRadius: val })} />
                                    </div>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                        <SectionLabel>Fundo do Card</SectionLabel>
                                        <ScrubbableTransformRow label="Opacidade" numValue={selectedElement.bgOpacity ?? 100} min={0} max={100} unit="%" onChange={(val) => onUpdateElement(selectedElement.id, { bgOpacity: val })} />
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#141416', padding: '6px 10px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.08)' }}>
                                            <span style={{ fontSize: '11px', fontWeight: 600, color: '#ffffff' }}>Sombra</span>
                                            <div
                                                onClick={() => onUpdateElement(selectedElement.id, { shadowEnabled: !(selectedElement.shadowEnabled ?? true) })}
                                                style={{
                                                    width: '30px',
                                                    height: '16px',
                                                    borderRadius: '9px',
                                                    backgroundColor: (selectedElement.shadowEnabled ?? true) ? '#007af5' : 'rgba(255,255,255,0.2)',
                                                    position: 'relative',
                                                    cursor: 'pointer',
                                                    transition: 'background-color 0.2s ease'
                                                }}
                                            >
                                                <div style={{
                                                    width: '12px',
                                                    height: '12px',
                                                    borderRadius: '50%',
                                                    backgroundColor: '#ffffff',
                                                    position: 'absolute',
                                                    top: '2px',
                                                    left: (selectedElement.shadowEnabled ?? true) ? '16px' : '2px',
                                                    transition: 'left 0.2s ease'
                                                }} />
                                            </div>
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                        <SectionLabel>Tamanho dos Textos</SectionLabel>
                                        <ScrubbableTransformRow label="Valor" numValue={selectedElement.couponValSize ?? 24} min={12} max={48} unit="px" onChange={(val) => onUpdateElement(selectedElement.id, { couponValSize: val })} />
                                        <ScrubbableTransformRow label="Condição" numValue={selectedElement.couponMinSize ?? 11} min={8} max={24} unit="px" onChange={(val) => onUpdateElement(selectedElement.id, { couponMinSize: val })} />
                                        <ScrubbableTransformRow label="Código" numValue={selectedElement.couponCodeSize ?? 10} min={8} max={24} unit="px" onChange={(val) => onUpdateElement(selectedElement.id, { couponCodeSize: val })} />
                                    </div>
                                </>
                            )}

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <SectionLabel>Posição & Tamanho</SectionLabel>
                                <AlignRow alignH={alignH} alignV={alignV} onAlignH={handleAlignHChange} onAlignV={handleAlignVChange} />
                                <ScrubbableTransformRow label="Top (Y)" numValue={selectedElement.y ?? 25} min={-10} max={110} unit="%" onChange={(val) => onUpdateElement(selectedElement.id, { y: val })} />
                                <ScrubbableTransformRow label="Left (X)" numValue={selectedElement.x ?? 68} min={-10} max={110} unit="%" onChange={(val) => onUpdateElement(selectedElement.id, { x: val })} />
                                {selectedElement.type !== 'coupon' && (
                                    <>
                                        <ScrubbableTransformRow label="Largura" numValue={selectedElement.width ?? 22} min={5} max={100} unit="%" onChange={(val) => onUpdateElement(selectedElement.id, { width: val })} />
                                        <ScrubbableTransformRow label="Altura" numValue={selectedElement.height ?? 15} min={5} max={100} unit="%" onChange={(val) => onUpdateElement(selectedElement.id, { height: val })} />
                                    </>
                                )}
                                <ScrubbableTransformRow label="Rotate" numValue={selectedElement.rotation ?? 0} min={-180} max={180} unit="°" onChange={(val) => onUpdateElement(selectedElement.id, { rotation: val })} />
                                <ScrubbableTransformRow label="Opacidade" numValue={selectedElement.opacity ?? 100} min={0} max={100} unit="%" onChange={(val) => onUpdateElement(selectedElement.id, { opacity: val })} />
                            </div>
                        </>
                    ) : (
                        <div style={{
                            padding: '12px',
                            backgroundColor: '#141416',
                            borderRadius: '8px',
                            border: '1px dashed rgba(255, 255, 255, 0.1)',
                            textAlign: 'center',
                            fontSize: '11px',
                            color: 'rgba(255, 255, 255, 0.5)'
                        }}>
                            Clique em um elemento no canvas (ou na lista de camadas acima) para editar.
                        </div>
                    )}
                </>
            )}

            {/* TAB: BENEFÍCIOS */}
            {targetTab === 'beneficios' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        backgroundColor: '#141416',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        border: '1px solid rgba(255,255,255,0.08)'
                    }}>
                        <span style={{ fontSize: '12px', fontWeight: 700, color: '#ffffff' }}>Exibir Barra no Rodapé</span>
                        <div
                            onClick={() => {
                                const isShown = config.showBenefitsBar !== false;
                                onUpdateConfig({ ...config, showBenefitsBar: !isShown });
                            }}
                            style={{
                                width: '34px',
                                height: '18px',
                                borderRadius: '10px',
                                backgroundColor: config.showBenefitsBar !== false ? '#007af5' : 'rgba(255,255,255,0.2)',
                                position: 'relative',
                                cursor: 'pointer',
                                transition: 'background-color 0.2s ease'
                            }}
                        >
                            <div style={{
                                width: '14px',
                                height: '14px',
                                borderRadius: '50%',
                                backgroundColor: '#ffffff',
                                position: 'absolute',
                                top: '2px',
                                left: config.showBenefitsBar !== false ? '18px' : '2px',
                                transition: 'left 0.2s ease'
                            }} />
                        </div>
                    </div>

                    {config.showBenefitsBar !== false && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '4px' }}>
                            <span style={{ fontSize: '11px', fontWeight: 600, color: 'rgba(255,255,255,0.6)' }}>Textos dos Benefícios:</span>

                            <Field label="Item 1 (Frete)">
                                <input type="text" value={config.benefit1 ?? 'Frete grátis acima de R$99'} onChange={(e) => onUpdateConfig({ ...config, benefit1: e.target.value })} style={inputStyle} />
                            </Field>
                            <Field label="Item 2 (Entrega)">
                                <input type="text" value={config.benefit2 ?? 'Entrega rápida'} onChange={(e) => onUpdateConfig({ ...config, benefit2: e.target.value })} style={inputStyle} />
                            </Field>
                            <Field label="Item 3 (Devoluções)">
                                <input type="text" value={config.benefit3 ?? 'Devoluções grátis'} onChange={(e) => onUpdateConfig({ ...config, benefit3: e.target.value })} style={inputStyle} />
                            </Field>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

const inputStyle: React.CSSProperties = {
    height: '30px',
    backgroundColor: '#141416',
    borderRadius: '6px',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    color: '#ffffff',
    fontSize: '11.5px',
    padding: '0 8px',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
    fontFamily: 'inherit'
};

const selectStyle: React.CSSProperties = {
    ...inputStyle,
    cursor: 'pointer'
};

function SectionLabel({ children }: { children: React.ReactNode }) {
    return (
        <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#ffffff', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {children}
        </span>
    );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '10.5px', color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>{label}</label>
            {children}
        </div>
    );
}

function AddButton({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
    return (
        <button
            type="button"
            onClick={onClick}
            style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                height: '32px',
                borderRadius: '8px',
                border: '1px solid rgba(255,255,255,0.1)',
                backgroundColor: '#141416',
                color: '#ffffff',
                fontSize: '11.5px',
                fontWeight: 600,
                cursor: 'pointer'
            }}
        >
            {icon}
            <span>{label}</span>
        </button>
    );
}

function IconButton({ children, onClick, title }: { children: React.ReactNode; onClick: (e: React.MouseEvent) => void; title?: string }) {
    return (
        <button
            type="button"
            title={title}
            onClick={onClick}
            style={{
                background: 'transparent',
                border: 'none',
                color: 'rgba(255,255,255,0.45)',
                cursor: 'pointer',
                padding: '2px',
                display: 'flex'
            }}
        >
            {children}
        </button>
    );
}

function ColorField({ value, onChange, compact }: { value: string; onChange: (val: string) => void; compact?: boolean }) {
    const height = compact ? 20 : 26;
    return (
        <div style={{
            display: 'grid',
            gridTemplateColumns: `${compact ? 26 : 36}px 1fr`,
            gap: compact ? '4px' : '6px',
            backgroundColor: '#141416',
            padding: '3px',
            borderRadius: '6px',
            border: '1px solid rgba(255,255,255,0.08)',
            alignItems: 'center'
        }}>
            <label style={{
                position: 'relative',
                width: compact ? 26 : 36,
                height,
                backgroundColor: value,
                borderRadius: '4px',
                cursor: 'pointer',
                border: '1px solid rgba(255,255,255,0.2)',
                overflow: 'hidden'
            }}>
                <input
                    type="color"
                    value={value.startsWith('#') ? value : '#ffffff'}
                    onChange={(e) => onChange(e.target.value)}
                    style={{ position: 'absolute', inset: -8, width: '200%', height: '200%', opacity: 0, cursor: 'pointer' }}
                />
            </label>
            <input
                type="text"
                value={value.toUpperCase()}
                onChange={(e) => {
                    let val = e.target.value;
                    if (!val.startsWith('#') && val.length > 0) val = '#' + val;
                    onChange(val);
                }}
                style={{ height, background: 'transparent', border: 'none', color: '#ffffff', fontSize: compact ? '10px' : '11.5px', fontWeight: 600, outline: 'none', paddingLeft: '6px' }}
            />
        </div>
    );
}

function AlignRow({
    alignH,
    alignV,
    onAlignH,
    onAlignV
}: {
    alignH: 'left' | 'center' | 'right';
    alignV: 'top' | 'middle' | 'bottom';
    onAlignH: (mode: 'left' | 'center' | 'right') => void;
    onAlignV: (mode: 'top' | 'middle' | 'bottom') => void;
}) {
    const btnStyle = (active: boolean): React.CSSProperties => ({
        height: '26px',
        borderRadius: '6px',
        border: 'none',
        backgroundColor: active ? '#007af5' : '#141416',
        color: '#ffffff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer'
    });

    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '4px' }}>
            <button type="button" title="Alinhar à esquerda" onClick={() => onAlignH('left')} style={btnStyle(alignH === 'left')}><AlignLeft size={13} /></button>
            <button type="button" title="Centralizar horizontal" onClick={() => onAlignH('center')} style={btnStyle(alignH === 'center')}><AlignCenter size={13} /></button>
            <button type="button" title="Alinhar à direita" onClick={() => onAlignH('right')} style={btnStyle(alignH === 'right')}><AlignRight size={13} /></button>
            <button type="button" title="Alinhar ao topo" onClick={() => onAlignV('top')} style={btnStyle(alignV === 'top')}><AlignStartVertical size={13} /></button>
            <button type="button" title="Centralizar vertical" onClick={() => onAlignV('middle')} style={btnStyle(alignV === 'middle')}><AlignCenterVertical size={13} /></button>
            <button type="button" title="Alinhar à base" onClick={() => onAlignV('bottom')} style={btnStyle(alignV === 'bottom')}><AlignEndVertical size={13} /></button>
        </div>
    );
}

// Interactive Scrubbable Row (Click & Drag horizontally to scrub numbers, double-click to type, plus +/- step buttons)
function ScrubbableTransformRow({
    label,
    numValue,
    min = 0,
    max = 500,
    unit = '%',
    step = 1,
    onChange
}: {
    label: string;
    numValue: number;
    min?: number;
    max?: number;
    unit?: string;
    step?: number;
    onChange: (val: number) => void;
}) {
    const [isDragging, setIsDragging] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editVal, setEditVal] = useState(String(numValue));

    const fillPct = Math.min(100, Math.max(0, ((numValue - min) / (max - min)) * 100));

    const handleMouseDown = (e: React.MouseEvent) => {
        if (isEditing) return;
        e.preventDefault();
        setIsDragging(true);
        const startX = e.clientX;
        const startVal = numValue;

        const handleMouseMove = (moveEvent: MouseEvent) => {
            const dx = moveEvent.clientX - startX;
            const deltaVal = Math.round(dx / 2) * step;
            const updated = Math.min(max, Math.max(min, startVal + deltaVal));
            onChange(updated);
        };

        const handleMouseUp = () => {
            setIsDragging(false);
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
    };

    return (
        <div style={{
            display: 'grid',
            gridTemplateColumns: '68px 1fr 24px 24px',
            gap: '4px',
            alignItems: 'center',
            userSelect: 'none'
        }}>
            <span
                onMouseDown={handleMouseDown}
                style={{
                    fontSize: '11px',
                    color: isDragging ? '#007af5' : 'rgba(255, 255, 255, 0.6)',
                    cursor: 'ew-resize',
                    fontWeight: 500,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                }}
                title="Clique e arraste para ajustar"
            >
                {label}
            </span>

            <div
                onMouseDown={handleMouseDown}
                onDoubleClick={() => {
                    setIsEditing(true);
                    setEditVal(String(numValue));
                }}
                style={{
                    position: 'relative',
                    height: '24px',
                    backgroundColor: '#141416',
                    borderRadius: '5px',
                    border: isDragging ? '1px solid #007af5' : '1px solid rgba(255, 255, 255, 0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'ew-resize',
                    overflow: 'hidden',
                    transition: 'border-color 0.15s ease'
                }}
                title="Clique e arraste para o lado para alterar o valor | Dê duplo clique para digitar"
            >
                <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    bottom: 0,
                    width: `${fillPct}%`,
                    backgroundColor: isDragging ? 'rgba(0, 122, 245, 0.3)' : 'rgba(255, 255, 255, 0.12)',
                    transition: isDragging ? 'none' : 'width 0.1s ease',
                    pointerEvents: 'none'
                }} />

                {isEditing ? (
                    <input
                        type="number"
                        value={editVal}
                        autoFocus
                        onChange={(e) => setEditVal(e.target.value)}
                        onBlur={() => {
                            setIsEditing(false);
                            const parsed = parseFloat(editVal);
                            if (!isNaN(parsed)) {
                                onChange(Math.min(max, Math.max(min, parsed)));
                            }
                        }}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                setIsEditing(false);
                                const parsed = parseFloat(editVal);
                                if (!isNaN(parsed)) {
                                    onChange(Math.min(max, Math.max(min, parsed)));
                                }
                            }
                        }}
                        style={{
                            width: '100%',
                            height: '100%',
                            background: 'transparent',
                            border: 'none',
                            outline: 'none',
                            color: '#ffffff',
                            textAlign: 'center',
                            fontSize: '11.5px',
                            fontWeight: 600,
                            zIndex: 3
                        }}
                    />
                ) : (
                    <span style={{
                        position: 'relative',
                        zIndex: 2,
                        fontSize: '11.5px',
                        fontWeight: 600,
                        color: isDragging ? '#ffffff' : 'rgba(255, 255, 255, 0.9)'
                    }}>
                        {numValue}{unit}
                    </span>
                )}
            </div>

            <button
                type="button"
                onClick={() => onChange(Math.max(min, numValue - step))}
                style={{ height: '24px', backgroundColor: '#141416', borderRadius: '5px', border: '1px solid rgba(255, 255, 255, 0.05)', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
                <Minus size={11} />
            </button>

            <button
                type="button"
                onClick={() => onChange(Math.min(max, numValue + step))}
                style={{ height: '24px', backgroundColor: '#141416', borderRadius: '5px', border: '1px solid rgba(255, 255, 255, 0.05)', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
                <Plus size={11} />
            </button>
        </div>
    );
}
