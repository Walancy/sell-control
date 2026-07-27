'use client';

import React, { useRef, useState } from 'react';
import { Heart, Sparkles, Zap, ShoppingBag } from 'lucide-react';
import { HeroSlideData, BannerElement, BannerConfig } from '@/lib/types/bannerEditor';

interface BannerCanvasPreviewProps {
    slide: HeroSlideData;
    selectedElementId?: string | null;
    onSelectElement?: (id: string | null) => void;
    onUpdateConfig?: (config: BannerConfig) => void;
    onUpdateElement?: (id: string, updated: Partial<BannerElement>) => void;
}

const renderIcon = (name?: string) => {
    const props = { size: 28, style: { marginBottom: '4px' } };
    switch (name) {
        case 'Heart': return <Heart {...props} color="#f472b6" />;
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

export const BannerCanvasPreview: React.FC<BannerCanvasPreviewProps> = ({
    slide,
    selectedElementId,
    onSelectElement,
    onUpdateConfig,
    onUpdateElement
}) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [dragTarget, setDragTarget] = useState<'bg' | string | null>(null);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

    const config = slide.config || { imagePositionX: 50, imagePositionY: 50, imageScale: 100, imageRotation: 0, overlayOpacity: 40 };
    const elements = slide.elements || [];
    const bgGradient = getThemeGradient(slide.theme);

    const handleMouseDown = (target: 'bg' | string, e: React.MouseEvent) => {
        e.stopPropagation();
        setIsDragging(true);
        setDragTarget(target);
        setDragStart({ x: e.clientX, y: e.clientY });

        if (target !== 'bg') {
            onSelectElement?.(target);
        } else {
            onSelectElement?.(null);
        }
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging || !dragTarget || !containerRef.current) return;

        const rect = containerRef.current.getBoundingClientRect();
        const deltaX = e.clientX - dragStart.x;
        const deltaY = e.clientY - dragStart.y;
        const deltaXPercent = (deltaX / rect.width) * 100;
        const deltaYPercent = (deltaY / rect.height) * 100;

        if (dragTarget === 'bg') {
            if (e.shiftKey) {
                // Shift + Drag: Rotate Image
                const currentRot = config.imageRotation || 0;
                let newRot = (currentRot + deltaX * 0.5) % 360;
                if (newRot < 0) newRot += 360;
                onUpdateConfig?.({ ...config, imageRotation: Math.round(newRot) });
            } else if (e.ctrlKey || e.metaKey) {
                // Ctrl + Drag: Scale / Zoom Image
                const newScale = Math.min(500, Math.max(10, config.imageScale - deltaY * 1.2));
                onUpdateConfig?.({ ...config, imageScale: Math.round(newScale) });
            } else {
                // Normal Drag: Position X & Y
                const newX = Math.min(100, Math.max(0, config.imagePositionX - deltaXPercent * 0.5));
                const newY = Math.min(100, Math.max(0, config.imagePositionY - deltaYPercent * 0.5));
                onUpdateConfig?.({ ...config, imagePositionX: Math.round(newX), imagePositionY: Math.round(newY) });
            }
        } else {
            const el = elements.find(item => item.id === dragTarget);
            if (el) {
                if (e.ctrlKey || e.metaKey) {
                    // Ctrl + Drag Element: Resize Width & Height
                    const newW = Math.min(100, Math.max(5, el.width + deltaXPercent));
                    const newH = Math.min(100, Math.max(5, el.height + deltaYPercent));
                    onUpdateElement?.(el.id, { width: Math.round(newW), height: Math.round(newH) });
                } else {
                    // Normal Drag Element: Position X & Y
                    const newX = Math.min(100, Math.max(0, el.x + deltaXPercent));
                    const newY = Math.min(100, Math.max(0, el.y + deltaYPercent));
                    onUpdateElement?.(el.id, { x: Math.round(newX), y: Math.round(newY) });
                }
            }
        }

        setDragStart({ x: e.clientX, y: e.clientY });
    };

    const handleMouseUp = () => {
        setIsDragging(false);
        setDragTarget(null);
    };

    return (
        <div
            ref={containerRef}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onMouseDown={(e) => handleMouseDown('bg', e)}
            style={{
                position: 'relative',
                width: '100%',
                minHeight: '420px',
                borderRadius: '16px',
                overflow: 'hidden',
                background: bgGradient,
                color: slide.theme === 'brand-light' ? '#111827' : '#ffffff',
                boxSizing: 'border-box',
                userSelect: 'none',
                cursor: isDragging ? 'grabbing' : 'grab'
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
                            objectFit: 'cover',
                            objectPosition: `${config.imagePositionX}% ${config.imagePositionY}%`,
                            transform: `scale(${config.imageScale / 100}) rotate(${config.imageRotation || 0}deg)`,
                            transformOrigin: `${config.imagePositionX}% ${config.imagePositionY}%`
                        }}
                    />
                    <div
                        style={{
                            position: 'absolute',
                            inset: 0,
                            backgroundColor: `rgba(0, 0, 0, ${config.overlayOpacity / 100})`
                        }}
                    />
                </div>
            )}

            {/* Gesture Tooltips Indicator */}
            <div style={{ position: 'absolute', top: 12, right: 12, zIndex: 20, background: 'rgba(0, 0, 0, 0.65)', backdropFilter: 'blur(4px)', padding: '6px 12px', borderRadius: '8px', fontSize: '11px', color: 'rgba(255,255,255,0.9)', display: 'flex', gap: '10px', pointerEvents: 'none' }}>
                <span><b>Arrastar:</b> Posicionar</span>
                <span>•</span>
                <span><b>Shift + Arrastar:</b> Girar</span>
                <span>•</span>
                <span><b>Ctrl + Arrastar:</b> Redimensionar</span>
            </div>

            {/* Standard Hero Content */}
            <div
                style={{
                    position: 'relative',
                    zIndex: 1,
                    padding: '1.25rem 1.5rem',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    boxSizing: 'border-box',
                    pointerEvents: 'none'
                }}
            >
                {(slide.icon_name || slide.subtitle || slide.title || slide.description) && (
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            {slide.icon_name ? renderIcon(slide.icon_name) : <div />}
                            {slide.subtitle && (
                                <span style={{ fontSize: '11px', fontWeight: 700, padding: '3px 10px', borderRadius: '12px', backgroundColor: 'rgba(255,107,0,0.2)', color: '#ff6b00', textTransform: 'uppercase' }}>
                                    {slide.subtitle}
                                </span>
                            )}
                        </div>
                        {slide.title && (
                            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '8px 0 4px 0', textTransform: 'uppercase' }}>
                                {slide.title}
                            </h2>
                        )}
                        {slide.description && (
                            <p style={{ fontSize: '0.85rem', opacity: 0.85, maxWidth: '60%' }}>
                                {slide.description}
                            </p>
                        )}
                    </div>
                )}
            </div>

            {/* Render Custom Interactive Elements with Figma Handles */}
            {elements.map((el) => {
                const isSelected = selectedElementId === el.id;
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
                            zIndex: 10,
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
                        {isSelected && (
                            <>
                                <div style={{ position: 'absolute', top: -5, left: -5, width: 8, height: 8, background: '#3b82f6', border: '1px solid #fff', borderRadius: '2px' }} />
                                <div style={{ position: 'absolute', top: -5, right: -5, width: 8, height: 8, background: '#3b82f6', border: '1px solid #fff', borderRadius: '2px' }} />
                                <div style={{ position: 'absolute', bottom: -5, left: -5, width: 8, height: 8, background: '#3b82f6', border: '1px solid #fff', borderRadius: '2px' }} />
                                <div style={{ position: 'absolute', bottom: -5, right: -5, width: 8, height: 8, background: '#3b82f6', border: '1px solid #fff', borderRadius: '2px' }} />
                            </>
                        )}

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
        </div>
    );
};
