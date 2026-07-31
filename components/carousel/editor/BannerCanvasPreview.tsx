'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Heart, Sparkles, Zap, ShoppingBag, Truck, Clock, RotateCcw, Monitor, Smartphone, ImageOff, Minus, Plus, RotateCw } from 'lucide-react';
import { HeroSlideData, BannerElement, BannerConfig, BANNER_ASPECT_RATIO } from '@/lib/types/bannerEditor';

interface BannerCanvasPreviewProps {
    slide: HeroSlideData;
    selectedElementId?: string | null;
    onSelectElement?: (id: string | null) => void;
    onUpdateConfig?: (config: BannerConfig) => void;
    onUpdateElement?: (id: string, updated: Partial<BannerElement>) => void;
    onDeleteElement?: (id: string) => void;
}

type Device = 'desktop' | 'mobile';
type Corner = 'nw' | 'ne' | 'sw' | 'se';

const CORNER_STYLE: Record<Corner, React.CSSProperties> = {
    nw: { top: -6, left: -6, cursor: 'nw-resize' },
    ne: { top: -6, right: -6, cursor: 'ne-resize' },
    sw: { bottom: -6, left: -6, cursor: 'sw-resize' },
    se: { bottom: -6, right: -6, cursor: 'se-resize' }
};

const ResizeHandles: React.FC<{ onCornerMouseDown: (corner: Corner, e: React.MouseEvent) => void }> = ({ onCornerMouseDown }) => (
    <>
        {(Object.keys(CORNER_STYLE) as Corner[]).map((corner) => (
            <div
                key={corner}
                data-resize-handle="true"
                onMouseDown={(e) => onCornerMouseDown(corner, e)}
                style={{
                    position: 'absolute',
                    ...CORNER_STYLE[corner],
                    width: 12,
                    height: 12,
                    background: '#3b82f6',
                    border: '1.5px solid #fff',
                    borderRadius: '3px',
                    zIndex: 50,
                    pointerEvents: 'auto'
                }}
            />
        ))}
    </>
);

const renderIcon = (name?: string) => {
    const props = { size: 40, style: { marginBottom: '10px' } };
    switch (name) {
        case 'Heart': return <Heart {...props} color="#fbcfe8" />;
        case 'Zap': return <Zap {...props} color="#ffffff" />;
        case 'ShoppingBag': return <ShoppingBag {...props} color="#1f2937" />;
        case 'Sparkles': default: return <Sparkles {...props} color="#ff6b00" />;
    }
};

const getThemeGradient = (theme: string) => {
    switch (theme) {
        case 'mothers-day': return 'linear-gradient(135deg, #ec4899 0%, #f43f5e 50%, #f472b6 100%)';
        case 'brand-orange': return 'linear-gradient(135deg, #ff6b00 0%, #ea580c 100%)';
        case 'brand-light': return 'linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)';
        case 'brand-dark': default: return 'linear-gradient(135deg, #111827 0%, #1f2937 100%)';
    }
};

export function hexToRgba(hex: string, opacityPercent: number): string {
    let clean = (hex || '').replace('#', '');
    if (clean.length === 3) clean = clean.split('').map(c => c + c).join('');
    const num = parseInt(clean, 16);
    if (clean.length !== 6 || isNaN(num)) return `rgba(0, 0, 0, ${opacityPercent / 100})`;
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    return `rgba(${r}, ${g}, ${b}, ${opacityPercent / 100})`;
}

const SNAP_THRESHOLD = 1.5;

function snapAxis(rawPos: number, size: number): { pos: number; guide: number | null } {
    const candidates = [
        { pos: 0, guide: 0 },
        { pos: 50 - size / 2, guide: 50 },
        { pos: 100 - size, guide: 100 }
    ];
    for (const c of candidates) {
        if (Math.abs(rawPos - c.pos) <= SNAP_THRESHOLD) {
            return { pos: c.pos, guide: c.guide };
        }
    }
    return { pos: rawPos, guide: null };
}

export const BannerCanvasPreview: React.FC<BannerCanvasPreviewProps> = ({
    slide,
    selectedElementId,
    onSelectElement,
    onUpdateConfig,
    onUpdateElement,
    onDeleteElement
}) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [device, setDevice] = useState<Device>('desktop');
    const [zoom, setZoom] = useState(100);
    const [guides, setGuides] = useState<{ v: number | null; h: number | null }>({ v: null, h: null });
    const isMobile = device === 'mobile';

    const config = slide.config || { imagePositionX: 50, imagePositionY: 50, imageScale: 100, imageRotation: 0, overlayOpacity: 40 };
    const elements = [...(slide.elements || [])].sort((a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0));
    const bgGradient = getThemeGradient(slide.theme);

    const effects = (config as any).effects || {};

    // Keyboard shortcuts: Delete/Backspace removes the selected element, arrow keys nudge its position.
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!selectedElementId) return;
            const target = e.target as HTMLElement | null;
            if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;

            if (e.key === 'Delete' || e.key === 'Backspace') {
                e.preventDefault();
                onDeleteElement?.(selectedElementId);
                return;
            }

            const el = elements.find(item => item.id === selectedElementId);
            if (!el) return;
            const step = e.shiftKey ? 0.25 : 1;
            let dx = 0, dy = 0;
            if (e.key === 'ArrowLeft') dx = -step;
            else if (e.key === 'ArrowRight') dx = step;
            else if (e.key === 'ArrowUp') dy = -step;
            else if (e.key === 'ArrowDown') dy = step;
            else return;

            e.preventDefault();
            onUpdateElement?.(el.id, {
                x: Math.round(((el.x ?? 0) + dx) * 100) / 100,
                y: Math.round(((el.y ?? 0) + dy) * 100) / 100
            });
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedElementId, elements, onUpdateElement, onDeleteElement]);

    const handleMouseDown = (target: 'bg' | string, e: React.MouseEvent) => {
        if ((e.target as HTMLElement).closest('[data-resize-handle]')) {
            return;
        }
        e.stopPropagation();
        e.preventDefault();
        setIsDragging(true);

        if (target !== 'bg') {
            onSelectElement?.(target);
        } else {
            onSelectElement?.(null);
        }

        const startX = e.clientX;
        const startY = e.clientY;
        const targetElement = elements.find(item => item.id === target);
        const startElX = targetElement?.x ?? 0;
        const startElY = targetElement?.y ?? 0;
        const startBgX = config.imagePositionX;
        const startBgY = config.imagePositionY;
        const startRot = config.imageRotation || 0;
        const startScale = config.imageScale || 100;
        const startW = targetElement?.width || 20;
        const startH = targetElement?.height || 10;

        const handleMouseMoveWindow = (moveEvent: MouseEvent) => {
            if (!containerRef.current) return;
            const rect = containerRef.current.getBoundingClientRect();
            const deltaX = moveEvent.clientX - startX;
            const deltaY = moveEvent.clientY - startY;
            const deltaXPercent = (deltaX / rect.width) * 100;
            const deltaYPercent = (deltaY / rect.height) * 100;

            if (target === 'bg') {
                if (moveEvent.shiftKey) {
                    let newRot = (startRot + deltaX * 0.5) % 360;
                    if (newRot < 0) newRot += 360;
                    onUpdateConfig?.({ ...config, imageRotation: Math.round(newRot) });
                } else if (moveEvent.ctrlKey || moveEvent.metaKey) {
                    const newScale = Math.min(500, Math.max(10, startScale - deltaY * 1.2));
                    onUpdateConfig?.({ ...config, imageScale: Math.round(newScale) });
                } else {
                    const newX = Math.min(120, Math.max(-20, startBgX - deltaXPercent * 0.4));
                    const newY = Math.min(120, Math.max(-20, startBgY - deltaYPercent * 0.4));
                    onUpdateConfig?.({ ...config, imagePositionX: Math.round(newX), imagePositionY: Math.round(newY) });
                }
            } else {
                if (targetElement) {
                    if (moveEvent.ctrlKey || moveEvent.metaKey) {
                        const newW = Math.min(100, Math.max(5, startW + deltaXPercent));
                        const newH = Math.min(100, Math.max(5, startH + deltaYPercent));
                        onUpdateElement?.(targetElement.id, { width: Math.round(newW), height: Math.round(newH) });
                        setGuides({ v: null, h: null });
                    } else {
                        const rawX = Math.min(110, Math.max(-10, startElX + deltaXPercent));
                        const rawY = Math.min(110, Math.max(-10, startElY + deltaYPercent));
                        const snappedX = snapAxis(rawX, targetElement.width || 20);
                        const snappedY = snapAxis(rawY, targetElement.height || 10);
                        setGuides({ v: snappedX.guide, h: snappedY.guide });
                        onUpdateElement?.(targetElement.id, { x: Math.round(snappedX.pos), y: Math.round(snappedY.pos) });
                    }
                }
            }
        };

        const handleMouseUpWindow = () => {
            setIsDragging(false);
            setGuides({ v: null, h: null });
            window.removeEventListener('mousemove', handleMouseMoveWindow);
            window.removeEventListener('mouseup', handleMouseUpWindow);
        };

        window.addEventListener('mousemove', handleMouseMoveWindow);
        window.addEventListener('mouseup', handleMouseUpWindow);
    };

    const handleResizeMouseDown = (el: BannerElement, corner: Corner, e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        onSelectElement?.(el.id);

        const startX = e.clientX;
        const startY = e.clientY;
        const startElX = el.x ?? 0;
        const startElY = el.y ?? 0;
        const startWidth = el.width || 22;
        const startHeight = el.height || 35;

        const handleMouseMoveResize = (moveEvent: MouseEvent) => {
            if (!containerRef.current) return;
            const rect = containerRef.current.getBoundingClientRect();
            const deltaXPercent = ((moveEvent.clientX - startX) / rect.width) * 100;
            const deltaYPercent = ((moveEvent.clientY - startY) / rect.height) * 100;

            let updatedX = startElX;
            let updatedY = startElY;
            let updatedWidth = startWidth;
            let updatedHeight = startHeight;

            if (corner === 'se') {
                updatedWidth = Math.max(10, Math.min(80, startWidth + deltaXPercent));
                updatedHeight = Math.max(10, Math.min(80, startHeight + deltaYPercent));
            } else if (corner === 'sw') {
                const calculatedW = Math.max(10, Math.min(80, startWidth - deltaXPercent));
                updatedX = startElX + (startWidth - calculatedW);
                updatedWidth = calculatedW;
                updatedHeight = Math.max(10, Math.min(80, startHeight + deltaYPercent));
            } else if (corner === 'ne') {
                const calculatedH = Math.max(10, Math.min(80, startHeight - deltaYPercent));
                updatedY = startElY + (startHeight - calculatedH);
                updatedWidth = Math.max(10, Math.min(80, startWidth + deltaXPercent));
                updatedHeight = calculatedH;
            } else if (corner === 'nw') {
                const calculatedW = Math.max(10, Math.min(80, startWidth - deltaXPercent));
                const calculatedH = Math.max(10, Math.min(80, startHeight - deltaYPercent));
                updatedX = startElX + (startWidth - calculatedW);
                updatedY = startElY + (startHeight - calculatedH);
                updatedWidth = calculatedW;
                updatedHeight = calculatedH;
            }

            onUpdateElement?.(el.id, {
                x: Math.round(updatedX),
                y: Math.round(updatedY),
                width: Math.round(updatedWidth),
                height: Math.round(updatedHeight)
            });
        };

        const handleMouseUpResize = () => {
            window.removeEventListener('mousemove', handleMouseMoveResize);
            window.removeEventListener('mouseup', handleMouseUpResize);
        };

        window.addEventListener('mousemove', handleMouseMoveResize);
        window.addEventListener('mouseup', handleMouseUpResize);
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {/* Device Toggle + Zoom */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                <div style={{ width: '124px' }} />

                <div style={{
                    display: 'flex',
                    gap: '4px',
                    padding: '4px',
                    backgroundColor: '#141416',
                    borderRadius: '10px',
                    border: '1px solid rgba(255, 255, 255, 0.08)'
                }}>
                    {(['desktop', 'mobile'] as const).map((d) => (
                        <button
                            key={d}
                            type="button"
                            onClick={() => setDevice(d)}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                height: '30px',
                                padding: '0 14px',
                                borderRadius: '7px',
                                border: 'none',
                                backgroundColor: device === d ? '#007af5' : 'transparent',
                                color: device === d ? '#ffffff' : 'rgba(255,255,255,0.6)',
                                fontSize: '12px',
                                fontWeight: 700,
                                cursor: 'pointer',
                                transition: 'all 0.15s ease'
                            }}
                        >
                            {d === 'desktop' ? <Monitor size={14} /> : <Smartphone size={14} />}
                            <span>{d === 'desktop' ? 'Desktop' : 'Mobile'}</span>
                        </button>
                    ))}
                </div>

                <div style={{
                    width: '124px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    gap: '2px'
                }}>
                    <button type="button" title="Diminuir zoom" onClick={() => setZoom(z => Math.max(50, z - 10))} style={zoomBtnStyle}>
                        <Minus size={12} />
                    </button>
                    <span style={{ fontSize: '11px', fontWeight: 600, color: 'rgba(255,255,255,0.7)', width: '38px', textAlign: 'center' }}>{zoom}%</span>
                    <button type="button" title="Aumentar zoom" onClick={() => setZoom(z => Math.min(150, z + 10))} style={zoomBtnStyle}>
                        <Plus size={12} />
                    </button>
                    <button type="button" title="Redefinir zoom" onClick={() => setZoom(100)} style={zoomBtnStyle}>
                        <RotateCw size={11} />
                    </button>
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', overflow: zoom > 100 ? 'auto' : 'visible', paddingBottom: zoom !== 100 ? '1rem' : 0 }}>
            <div
                ref={containerRef}
                onMouseDown={(e) => handleMouseDown('bg', e)}
                style={{
                    position: 'relative',
                    width: isMobile ? '390px' : '100%',
                    maxWidth: '100%',
                    margin: isMobile ? '0 auto' : undefined,
                    aspectRatio: isMobile ? BANNER_ASPECT_RATIO.mobile : BANNER_ASPECT_RATIO.desktop,
                    height: 'auto',
                    maxHeight: 'calc(100vh - 220px)',
                    borderRadius: '16px',
                    overflow: 'hidden',
                    background: config.bgColor || bgGradient,
                    color: slide.theme === 'brand-light' ? '#111827' : '#ffffff',
                    boxSizing: 'border-box',
                    userSelect: 'none',
                    cursor: isDragging ? 'grabbing' : 'grab',
                    transform: `scale(${zoom / 100})`,
                    transformOrigin: 'top center',
                    flexShrink: 0,
                    transition: 'width 0.2s ease, aspect-ratio 0.2s ease, transform 0.15s ease'
                }}
            >
                {/* Background Image Layer with Scale & Rotation */}
                {slide.image_url && (
                    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', zIndex: 0 }}>
                        <img
                            src={slide.image_url}
                            alt={slide.title}
                            style={{
                                width: '100%',
                                height: '100%',
                                objectFit: config.imageFit || 'cover',
                                objectPosition: `${config.imagePositionX}% ${config.imagePositionY}%`,
                                transform: `scale(${config.imageScale / 100}) rotate(${config.imageRotation || 0}deg)`,
                                transformOrigin: `${config.imagePositionX}% ${config.imagePositionY}%`,
                                filter: `brightness(${(config.imageBrightness ?? 100) / 100}) contrast(${(config.imageContrast ?? 100) / 100}) saturate(${(config.imageSaturation ?? 100) / 100}) grayscale(${(config.imageGrayscale ?? 0) / 100})`
                            }}
                        />
                        <div
                            style={{
                                position: 'absolute',
                                inset: 0,
                                backgroundColor: hexToRgba(config.overlayColor || '#000000', config.overlayOpacity)
                            }}
                        />
                    </div>
                )}

                {/* Vignette Overlay Layer */}
                {effects.vignette > 0 && (
                    <div style={{
                        position: 'absolute',
                        inset: 0,
                        pointerEvents: 'none',
                        zIndex: 1,
                        background: `radial-gradient(ellipse at center, transparent 30%, rgba(0, 0, 0, ${(effects.vignette / 100) * 0.95}) 100%)`
                    }} />
                )}

                {/* Grain / Noise Overlay Layer */}
                {effects.grain > 0 && (
                    <div style={{
                        position: 'absolute',
                        inset: 0,
                        pointerEvents: 'none',
                        zIndex: 1,
                        opacity: (effects.grain / 100) * 0.75,
                        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
                        backgroundRepeat: 'repeat',
                        mixBlendMode: 'overlay'
                    }} />
                )}

                {/* Main Content Layout Container */}
                <div
                    style={{
                        position: 'relative',
                        zIndex: 2,
                        padding: isMobile ? '1.5rem 1.25rem' : '2rem 2.5rem',
                        paddingBottom: isMobile ? '6rem' : '3.5rem',
                        height: '100%',
                        display: 'flex',
                        flexDirection: isMobile ? 'column' : 'row',
                        alignItems: 'center',
                        justifyContent: isMobile ? 'center' : 'space-between',
                        gap: isMobile ? '1rem' : '2rem',
                        boxSizing: 'border-box',
                        pointerEvents: 'none'
                    }}
                >
                    {/* Text Column */}
                    <div style={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: isMobile ? 'center' : 'flex-start',
                        textAlign: isMobile ? 'center' : 'left',
                        maxWidth: isMobile ? '100%' : '60%'
                    }}>
                        {slide.icon_name && renderIcon(slide.icon_name)}

                        {slide.subtitle && (
                            <div style={{
                                fontSize: '11px',
                                fontWeight: 700,
                                padding: '4px 14px',
                                borderRadius: '20px',
                                backgroundColor: slide.theme === 'brand-light' ? 'rgba(0, 0, 0, 0.85)' : 'rgba(0, 0, 0, 0.25)',
                                color: '#ffffff',
                                textTransform: 'uppercase',
                                letterSpacing: '0.08em',
                                marginBottom: '10px',
                                backdropFilter: 'blur(4px)'
                            }}>
                                {slide.subtitle}
                            </div>
                        )}

                        {slide.title && (
                            <h2 style={{
                                fontSize: isMobile ? '1.7rem' : '2.4rem',
                                fontWeight: 900,
                                margin: '0 0 8px 0',
                                textTransform: 'uppercase',
                                letterSpacing: '-0.02em',
                                lineHeight: 1.1,
                                color: slide.theme === 'brand-light' ? '#111827' : '#ffffff'
                            }}>
                                {slide.title}
                            </h2>
                        )}

                        {slide.description && (
                            <p style={{
                                fontSize: '0.95rem',
                                opacity: 0.9,
                                lineHeight: 1.4,
                                margin: 0,
                                color: slide.theme === 'brand-light' ? '#374151' : 'rgba(255, 255, 255, 0.9)'
                            }}>
                                {slide.description}
                            </p>
                        )}
                    </div>

                    {/* Coupons Grid */}
                    {slide.coupons && slide.coupons.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', justifyContent: isMobile ? 'center' : 'flex-end' }}>
                            {slide.coupons.map((coupon, idx) => (
                                <div
                                    key={idx}
                                    style={{
                                        backgroundColor: '#ffffff',
                                        color: slide.theme === 'mothers-day' ? '#be185d' : '#111827',
                                        padding: '16px 20px',
                                        borderRadius: '16px',
                                        border: '1.5px dashed rgba(0, 0, 0, 0.15)',
                                        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        minWidth: '135px',
                                        textAlign: 'center',
                                        transform: 'rotate(-1deg)',
                                        pointerEvents: 'auto'
                                    }}
                                >
                                    <div style={{ fontSize: '1.6rem', fontWeight: 900, letterSpacing: '-0.03em', lineHeight: 1 }}>
                                        {coupon.val}
                                    </div>
                                    <div style={{ fontSize: '11px', fontWeight: 600, opacity: 0.75, marginTop: '4px' }}>
                                        {coupon.min}
                                    </div>
                                    <div style={{
                                        fontSize: '10px',
                                        fontWeight: 700,
                                        fontFamily: 'monospace',
                                        padding: '4px 10px',
                                        backgroundColor: 'rgba(0, 0, 0, 0.06)',
                                        borderRadius: '4px',
                                        marginTop: '10px',
                                        letterSpacing: '0.08em',
                                        color: '#475569'
                                    }}>
                                        USE: {coupon.code}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Persistent Bottom Benefits Bar (Toggleable & Customizable) */}
                {config.showBenefitsBar !== false && (
                    <div style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        padding: isMobile ? '8px 16px' : '10px 24px',
                        backgroundColor: slide.theme === 'brand-light' ? 'rgba(255, 255, 255, 0.9)' : 'rgba(0, 0, 0, 0.3)',
                        backdropFilter: 'blur(8px)',
                        display: 'flex',
                        flexDirection: isMobile ? 'column' : 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: isMobile ? '4px' : '20px',
                        fontSize: '11.5px',
                        fontWeight: 600,
                        color: slide.theme === 'brand-light' ? '#374151' : 'rgba(255, 255, 255, 0.95)',
                        borderTop: '1px solid rgba(255, 255, 255, 0.12)',
                        zIndex: 3,
                        pointerEvents: 'none'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Truck size={14} /> {config.benefit1 || 'Frete grátis acima de R$99'}
                        </div>
                        {!isMobile && <div style={{ opacity: 0.3 }}>|</div>}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Clock size={14} /> {config.benefit2 || 'Entrega rápida'}
                        </div>
                        {!isMobile && <div style={{ opacity: 0.3 }}>|</div>}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <RotateCcw size={14} /> {config.benefit3 || 'Devoluções grátis'}
                        </div>
                    </div>
                )}

                {/* Render Custom Interactive Elements with Figma-style Handles */}
                {elements.map((el) => {
                    const isSelected = selectedElementId === el.id;
                    const zIndex = 10 + (el.zIndex ?? 0);
                    const onCornerMouseDown = (corner: Corner, e: React.MouseEvent) => handleResizeMouseDown(el, corner, e);

                    if (['rectangle', 'ellipse', 'line', 'arrow', 'polygon', 'star', 'pen'].includes(el.type)) {
                        return (
                            <div
                                key={el.id}
                                onMouseDown={(e) => handleMouseDown(el.id, e)}
                                style={{
                                    position: 'absolute',
                                    left: `${el.x}%`,
                                    top: `${el.y}%`,
                                    width: `${el.width || 15}%`,
                                    height: `${el.height || 15}%`,
                                    zIndex,
                                    cursor: 'move',
                                    userSelect: 'none',
                                    boxSizing: 'border-box',
                                    transform: `rotate(${el.rotation ?? 0}deg)`,
                                    border: isSelected ? '2px solid #3b82f6' : '1px dashed transparent',
                                    borderRadius: '4px'
                                }}
                            >
                                {isSelected && <ResizeHandles onCornerMouseDown={onCornerMouseDown} />}

                                {el.type === 'rectangle' && (
                                    <div style={{
                                        width: '100%',
                                        height: '100%',
                                        backgroundColor: el.bgColor || '#ff6b00',
                                        border: `${el.borderWidth ?? 2}px solid ${el.borderColor || '#ffffff'}`,
                                        borderRadius: `${el.borderRadius ?? 8}px`
                                    }} />
                                )}

                                {el.type === 'ellipse' && (
                                    <div style={{
                                        width: '100%',
                                        height: '100%',
                                        backgroundColor: el.bgColor || '#007af5',
                                        border: `${el.borderWidth ?? 2}px solid ${el.borderColor || '#ffffff'}`,
                                        borderRadius: '50%'
                                    }} />
                                )}

                                {el.type === 'line' && (
                                    <svg width="100%" height="100%" style={{ overflow: 'visible' }}>
                                        <line
                                            x1="0"
                                            y1="50%"
                                            x2="100%"
                                            y2="50%"
                                            stroke={el.borderColor || '#ffffff'}
                                            strokeWidth={el.borderWidth ?? 3}
                                            strokeDasharray={el.borderStyle === 'dashed' ? '6 4' : 'none'}
                                        />
                                    </svg>
                                )}

                                {el.type === 'arrow' && (
                                    <svg width="100%" height="100%" style={{ overflow: 'visible' }}>
                                        <defs>
                                            <marker id={`arrow_${el.id}`} markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                                                <polygon points="0 0, 10 3.5, 0 7" fill={el.borderColor || '#ffffff'} />
                                            </marker>
                                        </defs>
                                        <line
                                            x1="0"
                                            y1="50%"
                                            x2="90%"
                                            y2="50%"
                                            stroke={el.borderColor || '#ffffff'}
                                            strokeWidth={el.borderWidth ?? 3}
                                            markerEnd={`url(#arrow_${el.id})`}
                                        />
                                    </svg>
                                )}

                                {el.type === 'polygon' && (
                                    <svg viewBox="0 0 100 100" width="100%" height="100%">
                                        <polygon
                                            points="50,5 95,95 5,95"
                                            fill={el.bgColor || '#10b981'}
                                            stroke={el.borderColor || '#ffffff'}
                                            strokeWidth={el.borderWidth ?? 2}
                                        />
                                    </svg>
                                )}

                                {el.type === 'star' && (
                                    <svg viewBox="0 0 24 24" width="100%" height="100%">
                                        <polygon
                                            points="12,2 15,9 22,9 16,14 18,21 12,17 6,21 8,14 2,9 9,9"
                                            fill={el.bgColor || '#eab308'}
                                            stroke={el.borderColor || '#ffffff'}
                                            strokeWidth={el.borderWidth ?? 1}
                                        />
                                    </svg>
                                )}

                                {el.type === 'pen' && (
                                    <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ overflow: 'visible' }}>
                                        <path
                                            d={el.text || "M 10 80 Q 50 10 90 80"}
                                            fill="none"
                                            stroke={el.textColor || '#3b82f6'}
                                            strokeWidth={el.borderWidth ?? 3}
                                            strokeLinecap="round"
                                        />
                                    </svg>
                                )}
                            </div>
                        );
                    }

                    if (el.type === 'coupon') {
                        const borderStyle = el.borderStyle ?? 'solid';
                        let cardBorder = 'none';
                        let cardGlow = (el.shadowEnabled ?? true) ? '0 8px 24px rgba(0, 0, 0, 0.15)' : 'none';

                        if (borderStyle === 'solid') {
                            cardBorder = `${el.borderWidth ?? 1.5}px solid ${hexToRgba(el.borderColor || '#ff6b00', el.borderOpacity ?? 100)}`;
                        } else if (borderStyle === 'dashed') {
                            cardBorder = `${el.borderWidth ?? 1.5}px dashed ${hexToRgba(el.borderColor || '#ff6b00', el.borderOpacity ?? 100)}`;
                        } else if (borderStyle === 'glow') {
                            cardBorder = `${el.borderWidth ?? 2}px solid ${el.borderColor || '#ff6b00'}`;
                            cardGlow = `0 0 20px ${hexToRgba(el.borderColor || '#ff6b00', 85)}, 0 8px 24px rgba(0, 0, 0, 0.2)`;
                        } else if (borderStyle === 'gradient') {
                            cardBorder = `${el.borderWidth ?? 2}px solid ${el.borderColor || '#ff6b00'}`;
                        }

                        const backdropBlur = (el.backdropBlur ?? 8) > 0 ? `blur(${el.backdropBlur ?? 8}px)` : 'none';
                        const paddingVal = el.padding ? `${el.padding}px` : '12px 16px';
                        const fontFamilyVal = el.fontFamily ? `${el.fontFamily}, sans-serif` : 'inherit';
                        const fontWeightVal = el.fontWeight ?? 700;
                        const textTransformVal = el.textTransform || 'none';
                        const bgOpacityVal = el.bgOpacity !== undefined && el.bgOpacity !== null ? el.bgOpacity : 95;
                        const bgColorHex = el.bgColor || '#ffffff';
                        const textColorHex = el.textColor || '#111827';

                        return (
                            <div
                                key={el.id}
                                onMouseDown={(e) => handleMouseDown(el.id, e)}
                                style={{
                                    position: 'absolute',
                                    left: `${el.x}%`,
                                    top: `${el.y}%`,
                                    width: el.width ? `${el.width}%` : 'auto',
                                    height: el.height ? `${el.height}%` : 'auto',
                                    minWidth: '160px',
                                    minHeight: '80px',
                                    zIndex,
                                    cursor: 'move',
                                    userSelect: 'none',
                                    boxSizing: 'border-box',
                                    transform: `rotate(${el.rotation ?? 0}deg) scaleX(${el.flipH ? -1 : 1}) scaleY(${el.flipV ? -1 : 1}) scale(${isSelected ? 1.04 : 1})`,
                                    transition: 'transform 0.15s ease'
                                }}
                            >
                                <div style={{
                                    backgroundColor: hexToRgba(bgColorHex, bgOpacityVal),
                                    backdropFilter: backdropBlur,
                                    WebkitBackdropFilter: backdropBlur,
                                    color: textColorHex,
                                    padding: paddingVal,
                                    borderRadius: `${el.borderRadius ?? 16}px`,
                                    border: isSelected ? '2.5px solid #3b82f6' : cardBorder,
                                    boxShadow: isSelected ? '0 0 0 3px rgba(59, 130, 246, 0.35), 0 10px 28px rgba(0, 0, 0, 0.2)' : cardGlow,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    textAlign: 'center',
                                    position: 'relative',
                                    fontFamily: fontFamilyVal,
                                    textTransform: textTransformVal as any,
                                    width: '100%',
                                    height: '100%',
                                    boxSizing: 'border-box'
                                }}>
                                    {isSelected && <ResizeHandles onCornerMouseDown={onCornerMouseDown} />}

                                    {/* Optional Grain overlay texture */}
                                    {(el.grainIntensity ?? 0) > 0 && (
                                        <div style={{
                                            position: 'absolute',
                                            inset: 0,
                                            borderRadius: 'inherit',
                                            opacity: (el.grainIntensity ?? 0) / 100,
                                            pointerEvents: 'none',
                                            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.25'/%3E%3C/svg%3E")`
                                        }} />
                                    )}

                                    <div style={{ fontSize: `${el.couponValSize ?? 22}px`, fontWeight: fontWeightVal, letterSpacing: '-0.03em', lineHeight: 1, whiteSpace: 'nowrap' }}>
                                        {el.val || '20% OFF'}
                                    </div>
                                    <div style={{ fontSize: `${el.couponMinSize ?? 11}px`, fontWeight: 500, opacity: 0.85, marginTop: '3px', whiteSpace: 'nowrap' }}>
                                        {el.min || 'Kits Presente'}
                                    </div>
                                    <div style={{
                                        fontSize: `${el.couponCodeSize ?? 10}px`,
                                        fontWeight: 700,
                                        fontFamily: 'monospace',
                                        padding: '3px 8px',
                                        backgroundColor: 'rgba(0, 0, 0, 0.08)',
                                        borderRadius: '6px',
                                        marginTop: '8px',
                                        letterSpacing: '0.08em',
                                        whiteSpace: 'nowrap',
                                        border: '1px solid rgba(0, 0, 0, 0.1)'
                                    }}>
                                        CUPOM: {el.code || 'CUPOM'}
                                    </div>
                                </div>
                            </div>
                        );
                    }

                    if (el.type === 'text') {
                        return (
                            <div
                                key={el.id}
                                onMouseDown={(e) => handleMouseDown(el.id, e)}
                                style={{
                                    position: 'absolute',
                                    left: `${el.x}%`,
                                    top: `${el.y}%`,
                                    width: `${el.width}%`,
                                    height: `${el.height}%`,
                                    zIndex,
                                    cursor: 'move',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: el.textAlign === 'center' ? 'center' : el.textAlign === 'right' ? 'flex-end' : 'flex-start',
                                    boxSizing: 'border-box',
                                    border: isSelected ? '2px solid #3b82f6' : '1px dashed transparent',
                                    borderRadius: '4px',
                                    boxShadow: isSelected ? '0 0 0 3px rgba(59, 130, 246, 0.3)' : 'none',
                                    opacity: (el.opacity ?? 100) / 100
                                }}
                                onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.border = '1px dashed rgba(59, 130, 246, 0.5)'; }}
                                onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.border = '1px dashed transparent'; }}
                            >
                                <span style={{
                                    width: '100%',
                                    textAlign: el.textAlign || 'left',
                                    fontFamily: el.fontFamily || 'inherit',
                                    fontWeight: el.fontWeight || 700,
                                    fontSize: el.fontSize ? `${el.fontSize}px` : '20px',
                                    color: el.textColor || '#ffffff',
                                    lineHeight: 1.2,
                                    whiteSpace: 'pre-wrap',
                                    wordBreak: 'break-word'
                                }}>
                                    {el.text || 'Texto livre'}
                                </span>

                                {isSelected && <ResizeHandles onCornerMouseDown={onCornerMouseDown} />}
                            </div>
                        );
                    }

                    if (el.type === 'image') {
                        return (
                            <div
                                key={el.id}
                                onMouseDown={(e) => handleMouseDown(el.id, e)}
                                style={{
                                    position: 'absolute',
                                    left: `${el.x}%`,
                                    top: `${el.y}%`,
                                    width: `${el.width}%`,
                                    height: `${el.height}%`,
                                    zIndex,
                                    cursor: 'move',
                                    boxSizing: 'border-box',
                                    borderRadius: '8px',
                                    overflow: 'hidden',
                                    border: isSelected ? '2px solid #3b82f6' : '1px solid transparent',
                                    boxShadow: isSelected ? '0 0 0 3px rgba(59, 130, 246, 0.3)' : 'none',
                                    transform: `rotate(${el.rotation ?? 0}deg)`,
                                    backgroundColor: el.src ? 'transparent' : 'rgba(255,255,255,0.06)'
                                }}
                            >
                                {el.src ? (
                                    <img
                                        src={el.src}
                                        alt=""
                                        style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: (el.opacity ?? 100) / 100, pointerEvents: 'none' }}
                                    />
                                ) : (
                                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <ImageOff size={20} color="rgba(255,255,255,0.4)" />
                                    </div>
                                )}

                                {isSelected && <ResizeHandles onCornerMouseDown={onCornerMouseDown} />}
                            </div>
                        );
                    }

                    // button / hotspot
                    const isHotspot = el.type === 'hotspot';
                    return (
                        <div
                            key={el.id}
                            onMouseDown={(e) => handleMouseDown(el.id, e)}
                            style={{
                                position: 'absolute',
                                left: `${el.x}%`,
                                top: `${el.y}%`,
                                width: `${el.width}%`,
                                height: `${el.height}%`,
                                zIndex,
                                cursor: 'move',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                borderRadius: isHotspot ? '4px' : '8px',
                                border: isSelected
                                    ? '2px solid #3b82f6'
                                    : isHotspot
                                        ? '1.5px dashed rgba(249, 115, 22, 0.8)'
                                        : '1px solid transparent',
                                backgroundColor: isHotspot
                                    ? isSelected ? 'rgba(59, 130, 246, 0.25)' : 'rgba(249, 115, 22, 0.12)'
                                    : el.bgColor || '#ff6b00',
                                color: el.textColor || '#ffffff',
                                fontWeight: 700,
                                fontSize: el.fontSize ? `${el.fontSize}px` : '12px',
                                boxSizing: 'border-box',
                                boxShadow: isSelected ? '0 0 0 3px rgba(59, 130, 246, 0.3)' : 'none'
                            }}
                        >
                            {isSelected && <ResizeHandles onCornerMouseDown={onCornerMouseDown} />}

                            {isHotspot ? (
                                <span style={{ fontSize: '10px', color: '#f97316', background: 'rgba(0,0,0,0.65)', padding: '2px 6px', borderRadius: '4px' }}>
                                    🔗 Clique ({el.url || 'Sem link'})
                                </span>
                            ) : (
                                <span>{el.label || 'Botão'}</span>
                            )}
                        </div>
                    );
                })}

                {/* Alignment guides shown while dragging near center/edges */}
                {guides.v !== null && (
                    <div style={{ position: 'absolute', left: `${guides.v}%`, top: 0, bottom: 0, width: '1px', backgroundColor: '#22d3ee', zIndex: 60, pointerEvents: 'none', boxShadow: '0 0 4px rgba(34,211,238,0.8)' }} />
                )}
                {guides.h !== null && (
                    <div style={{ position: 'absolute', top: `${guides.h}%`, left: 0, right: 0, height: '1px', backgroundColor: '#22d3ee', zIndex: 60, pointerEvents: 'none', boxShadow: '0 0 4px rgba(34,211,238,0.8)' }} />
                )}
            </div>
            </div>
        </div>
    );
};

const zoomBtnStyle: React.CSSProperties = {
    width: '22px',
    height: '22px',
    borderRadius: '50%',
    border: 'none',
    backgroundColor: '#141416',
    color: 'rgba(255,255,255,0.7)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer'
};
