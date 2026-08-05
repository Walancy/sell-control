'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Sparkles } from 'lucide-react';
import { BannerElement } from '@/lib/types/bannerEditor';
import { BackgroundConfig } from './editor/background/types';
import { BenefitIcon } from './editor/BenefitIcon';
import { DEFAULT_BENEFITS_BAR_CONFIG } from './editor/FigmaBenefitsTable';

export interface CouponItem { val: string; min: string; code: string; }

export interface BannerCardPreviewProps {
    theme: string;
    title: string;
    subtitle?: string;
    description?: string;
    iconName?: string;
    imageUrl?: string;
    coupons?: CouponItem[];
    elements?: BannerElement[];
    config?: Partial<BackgroundConfig>;
}

// Same helper used throughout the editor/live carousel — keep in sync.
export const hexToRgba = (hex: string, alpha: number) => {
    if (!hex || !hex.startsWith('#')) return hex;
    const r = parseInt(hex.slice(1, 3), 16) || 0;
    const g = parseInt(hex.slice(3, 5), 16) || 0;
    const b = parseInt(hex.slice(5, 7), 16) || 0;
    return `rgba(${r}, ${g}, ${b}, ${alpha / 100})`;
};

const NOISE_SVG = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`;
const NOISE_SVG_LIGHT = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.25'/%3E%3C/svg%3E")`;

const getThemeStyles = (theme: string) => {
    switch (theme) {
        case 'mothers-day':
            return { background: 'linear-gradient(135deg, #ec4899 0%, #f43f5e 50%, #f472b6 100%)', color: '#ffffff', badgeBg: 'rgba(255, 255, 255, 0.25)', badgeColor: '#ffffff', couponBg: '#ffffff', couponColor: '#db2777' };
        case 'brand-orange':
            return { background: 'linear-gradient(135deg, #ff6b00 0%, #ea580c 100%)', color: '#ffffff', badgeBg: 'rgba(0, 0, 0, 0.2)', badgeColor: '#ffffff', couponBg: 'rgba(255, 255, 255, 0.15)', couponColor: '#ffffff' };
        case 'brand-light':
            return { background: 'linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)', color: '#111827', badgeBg: '#111827', badgeColor: '#ffffff', couponBg: '#ffffff', couponColor: '#111827' };
        case 'brand-dark':
        default:
            return { background: 'linear-gradient(135deg, #111827 0%, #1f2937 100%)', color: '#ffffff', badgeBg: 'rgba(255, 107, 0, 0.2)', badgeColor: '#ff6b00', couponBg: '#18181b', couponColor: '#ff6b00' };
    }
};

// Mirrors the editor's own getCanvasStyle() background calculation exactly,
// so the list preview shows the same background the admin actually configured.
const getBackgroundStyle = (config: Partial<BackgroundConfig>): React.CSSProperties => {
    const { type, solidColor, solidOpacity, gradientType, gradientAngle, gradientStops, effects } = config;
    let backgroundStyle: React.CSSProperties = {};

    if (type === 'solid') {
        backgroundStyle = { backgroundColor: solidColor, opacity: (solidOpacity ?? 100) / 100 };
    } else if (type === 'gradient' && gradientStops && gradientStops.length > 0) {
        const stopsStr = gradientStops.map(s => `${s.color} ${s.position}%`).join(', ');
        const gType = gradientType || 'linear';
        if (gType === 'radial') {
            backgroundStyle = { background: `radial-gradient(circle at center, ${stopsStr})` };
        } else if (gType === 'conic') {
            backgroundStyle = { background: `conic-gradient(from ${gradientAngle}deg at 50% 50%, ${stopsStr})` };
        } else {
            backgroundStyle = { background: `linear-gradient(${gradientAngle}deg, ${stopsStr})` };
        }
    } else if (type === 'pattern') {
        const sz = config.patternSize || 24;
        const op = (config.patternOpacity ?? 30) / 100;
        const hex = config.patternColor || '#ffffff';

        let patternImg = '';
        if (config.patternType === 'dots') {
            patternImg = `radial-gradient(${hex} 1.5px, transparent 1.5px)`;
        } else if (config.patternType === 'lines') {
            patternImg = `repeating-linear-gradient(45deg, ${hex}, ${hex} 2px, transparent 2px, transparent ${Math.max(6, sz / 2)}px)`;
        } else if (config.patternType === 'checker') {
            patternImg = `repeating-conic-gradient(${hex} 0% 25%, transparent 0% 50%)`;
        } else if (config.patternType === 'geometric') {
            patternImg = `radial-gradient(${hex} 2px, transparent 2px), linear-gradient(to right, ${hex} 1px, transparent 1px)`;
        } else if (config.patternType === 'waves') {
            patternImg = `repeating-radial-gradient(circle at 0 0, transparent 0, ${hex} 4px, transparent 8px)`;
        } else if (config.patternType === 'hexagon') {
            patternImg = `radial-gradient(circle, ${hex} 25%, transparent 26%), radial-gradient(circle, ${hex} 25%, transparent 26%)`;
        } else if (config.patternType === 'noise') {
            patternImg = NOISE_SVG;
        } else {
            patternImg = `linear-gradient(to right, ${hex} 1px, transparent 1px), linear-gradient(to bottom, ${hex} 1px, transparent 1px)`;
        }

        backgroundStyle = { backgroundColor: '#151515', backgroundImage: patternImg, backgroundSize: `${sz}px ${sz}px`, opacity: op };
    } else {
        // 'image' and 'video' render their own layers on top; container just needs a base color.
        backgroundStyle = { backgroundColor: '#131315' };
    }

    const filterStr = effects
        ? `brightness(${effects.brightness}%) contrast(${effects.contrast}%) saturate(${effects.saturation}%) blur(${effects.blur}px)`
        : undefined;

    return { ...backgroundStyle, filter: filterStr };
};

export const BannerCardPreview: React.FC<BannerCardPreviewProps> = ({
    theme, title, subtitle, imageUrl, coupons = [], elements, config
}) => {
    const styles = getThemeStyles(theme);
    const containerRef = useRef<HTMLDivElement>(null);
    const [scaleFactor, setScaleFactor] = useState(0.31);

    useEffect(() => {
        if (!containerRef.current) return;
        const observer = new ResizeObserver((entries) => {
            const entry = entries[0];
            if (entry && entry.contentRect.width > 0) {
                setScaleFactor(entry.contentRect.width / 900);
            }
        });
        observer.observe(containerRef.current);
        return () => observer.disconnect();
    }, []);

    // A slide only carries the rich BackgroundConfig shape once it has been through
    // the Figma-style editor (which sets `config.type`). Slides created via the quick
    // list-page modal have no `config` at all — keep the old themed layout for those.
    const isRichConfig = Boolean(config && config.type);
    const nativeHeight = 225; // 16 / 4 proportion (900 / 4 = 225px), matches the card's aspect ratio

    return (
        <div
            ref={containerRef}
            style={{
                position: 'relative',
                width: '100%',
                aspectRatio: '16 / 4',
                borderRadius: '10px 10px 0 0',
                overflow: 'hidden',
                background: isRichConfig ? undefined : styles.background,
                color: styles.color,
                boxSizing: 'border-box'
            }}
        >
            <div style={{
                width: '900px',
                height: `${nativeHeight}px`,
                transform: `scale(${scaleFactor})`,
                transformOrigin: 'top left',
                position: 'absolute',
                top: 0,
                left: 0,
                pointerEvents: 'none'
            }}>
                {isRichConfig ? (
                    <div style={{ position: 'absolute', inset: 0, ...getBackgroundStyle(config as Partial<BackgroundConfig>) }}>
                        {/* Image background layer */}
                        {config?.type === 'image' && config.imageUrl && (
                            <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', zIndex: 0 }}>
                                <div style={{
                                    position: 'absolute',
                                    inset: 0,
                                    backgroundImage: `url(${config.imageUrl})`,
                                    backgroundSize: config.imageFit === 'repeat' ? 'auto' : (config.imageFit || 'cover'),
                                    backgroundRepeat: config.imageFit === 'repeat' ? 'repeat' : 'no-repeat',
                                    backgroundPosition: 'center',
                                    transform: `scale(${(config.imageScale ?? 100) / 100})`,
                                    filter: config.imageBlur ? `blur(${config.imageBlur}px)` : 'none'
                                }} />
                                {(config.imageOverlay ?? 0) > 0 && (
                                    <div style={{ position: 'absolute', inset: 0, backgroundColor: '#000000', opacity: (config.imageOverlay ?? 0) / 100, zIndex: 1 }} />
                                )}
                            </div>
                        )}

                        {/* Video background layer (always muted here — autoplay policy) */}
                        {config?.type === 'video' && config.videoUrl && (
                            <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', zIndex: 0 }}>
                                <video
                                    src={config.videoUrl}
                                    autoPlay={config.videoAutoplay ?? true}
                                    loop={config.videoLoop ?? true}
                                    muted
                                    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                                {(config.videoOverlay ?? 0) > 0 && (
                                    <div style={{ position: 'absolute', inset: 0, backgroundColor: '#000000', opacity: (config.videoOverlay ?? 0) / 100, zIndex: 1 }} />
                                )}
                            </div>
                        )}

                        {/* Vignette */}
                        {(config?.effects?.vignette ?? 0) > 0 && (
                            <div style={{
                                position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1,
                                background: `radial-gradient(ellipse at center, transparent 30%, rgba(0, 0, 0, ${((config?.effects?.vignette ?? 0) / 100) * 0.95}) 100%)`
                            }} />
                        )}

                        {/* Grain */}
                        {(config?.effects?.grain ?? 0) > 0 && (
                            <div style={{
                                position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1,
                                opacity: ((config?.effects?.grain ?? 0) / 100) * 0.75,
                                backgroundImage: NOISE_SVG,
                                backgroundRepeat: 'repeat',
                                mixBlendMode: 'overlay'
                            }} />
                        )}

                        {/* Free-form elements, sorted by z-index like the editor/live carousel */}
                        {[...(elements || [])].sort((a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0)).map((el) => {
                            const zIndex = 10 + (el.zIndex ?? 0);
                            const opacity = (el.opacity ?? 100) / 100;
                            const baseStyle: React.CSSProperties = {
                                position: 'absolute',
                                left: `${el.x}%`,
                                top: `${el.y}%`,
                                width: `${el.width || (el.type === 'coupon' ? 26 : 15)}%`,
                                height: `${el.height || (el.type === 'coupon' ? 54 : 15)}%`,
                                transform: `rotate(${el.rotation || 0}deg) scaleX(${el.flipH ? -1 : 1}) scaleY(${el.flipV ? -1 : 1})`,
                                opacity,
                                zIndex,
                                boxSizing: 'border-box',
                                borderRadius: `${el.borderRadius ?? 0}px`
                            };

                            return (
                                <div key={el.id} style={baseStyle}>
                                    {el.type === 'rectangle' && (
                                        <div style={{ width: '100%', height: '100%', backgroundColor: el.bgColor || '#ff6b00', border: `${el.borderWidth ?? 2}px solid ${el.borderColor || '#ffffff'}`, borderRadius: `${el.borderRadius ?? 0}px` }} />
                                    )}
                                    {el.type === 'ellipse' && (
                                        <div style={{ width: '100%', height: '100%', backgroundColor: el.bgColor || '#007af5', border: `${el.borderWidth ?? 2}px solid ${el.borderColor || '#ffffff'}`, borderRadius: '50%' }} />
                                    )}
                                    {el.type === 'line' && (
                                        <svg width="100%" height="100%" style={{ overflow: 'visible' }}>
                                            <line x1="0" y1="50%" x2="100%" y2="50%" stroke={el.borderColor || '#ffffff'} strokeWidth={el.borderWidth ?? 3} />
                                        </svg>
                                    )}
                                    {el.type === 'arrow' && (
                                        <svg width="100%" height="100%" style={{ overflow: 'visible' }}>
                                            <defs>
                                                <marker id={`preview_arr_${el.id}`} markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                                                    <polygon points="0 0, 10 3.5, 0 7" fill={el.borderColor || '#ffffff'} />
                                                </marker>
                                            </defs>
                                            <line x1="0" y1="50%" x2="90%" y2="50%" stroke={el.borderColor || '#ffffff'} strokeWidth={el.borderWidth ?? 3} markerEnd={`url(#preview_arr_${el.id})`} />
                                        </svg>
                                    )}
                                    {el.type === 'polygon' && (
                                        <svg viewBox="0 0 100 100" width="100%" height="100%">
                                            <polygon points="50,5 95,95 5,95" fill={el.bgColor || '#10b981'} stroke={el.borderColor || '#ffffff'} strokeWidth={el.borderWidth ?? 2} />
                                        </svg>
                                    )}
                                    {el.type === 'star' && (
                                        <svg viewBox="0 0 24 24" width="100%" height="100%">
                                            <polygon points="12,2 15,9 22,9 16,14 18,21 12,17 6,21 8,14 2,9 9,9" fill={el.bgColor || '#eab308'} stroke={el.borderColor || '#ffffff'} strokeWidth={el.borderWidth ?? 1} />
                                        </svg>
                                    )}
                                    {el.type === 'pen' && (
                                        <svg viewBox="0 0 100 100" width="100%" height="100%">
                                            <path d={el.text || 'M 10 80 Q 50 10 90 80'} fill="none" stroke={el.textColor || '#3b82f6'} strokeWidth={el.borderWidth ?? 3} strokeLinecap="round" />
                                        </svg>
                                    )}
                                    {el.type === 'image' && el.src && (
                                        <div style={{ width: '100%', height: '100%', borderRadius: `${el.borderRadius ?? 0}px`, overflow: 'hidden' }}>
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img src={el.src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        </div>
                                    )}
                                    {(el.type === 'button') && (
                                        <div style={{
                                            width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            borderRadius: `${el.borderRadius ?? 8}px`, backgroundColor: el.bgColor || '#ff6b00', color: el.textColor || '#ffffff',
                                            fontWeight: 700, fontSize: `${Math.max(1, Math.round((el.fontSize || 12) * scaleFactor))}px`, textAlign: 'center'
                                        }}>
                                            {el.label || 'Botão'}
                                        </div>
                                    )}
                                    {el.type === 'text' && (
                                        <div style={{
                                            width: '100%',
                                            height: '100%',
                                            fontFamily: el.fontFamily || 'Inter, sans-serif',
                                            fontSize: `${Math.max(1, Math.round((el.fontSize || 24) * scaleFactor))}px`,
                                            fontWeight: el.fontWeight || 600,
                                            fontStyle: el.fontStyle || 'normal',
                                            textDecoration: el.textDecoration || 'none',
                                            textTransform: el.textTransform || 'none',
                                            textAlign: el.textAlign || 'left',
                                            color: el.textColor || '#ffffff',
                                            letterSpacing: el.letterSpacing ? `${el.letterSpacing}px` : 'normal',
                                            lineHeight: el.lineHeight || 1.2,
                                            backgroundColor: el.textBgColor || 'transparent',
                                            padding: el.textBgPadding ? `${el.textBgPadding}px` : '0px',
                                            borderRadius: `${el.borderRadius ?? 0}px`,
                                            WebkitTextStroke: el.textStrokeWidth ? `${el.textStrokeWidth}px ${el.textStrokeColor || '#000000'}` : 'none',
                                            boxSizing: 'border-box',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: el.textAlign === 'center' ? 'center' : (el.textAlign === 'right' ? 'flex-end' : 'flex-start'),
                                            wordBreak: 'break-word',
                                            whiteSpace: 'pre-wrap',
                                            overflow: 'hidden'
                                        }}>
                                            {el.text || 'Novo Texto'}
                                        </div>
                                    )}
                                    {el.type === 'coupon' && (
                                        <div style={{
                                            width: '100%',
                                            height: '100%',
                                            backgroundColor: hexToRgba(el.bgColor || '#ffffff', el.bgOpacity !== undefined ? el.bgOpacity : 95),
                                            backdropFilter: (el.backdropBlur ?? 8) > 0 ? `blur(${el.backdropBlur ?? 8}px)` : 'none',
                                            color: el.textColor || '#111827',
                                            padding: `${Math.max(1, Math.round((el.padding ?? 10) * scaleFactor))}px`,
                                            borderRadius: `${el.borderRadius ?? 14}px`,
                                            border: (el.borderStyle ?? 'solid') === 'dashed'
                                                ? `${el.borderWidth ?? 1.5}px dashed ${hexToRgba(el.borderColor || '#ff6b00', el.borderOpacity ?? 100)}`
                                                : ((el.borderStyle ?? 'solid') === 'glow'
                                                    ? `${el.borderWidth ?? 2}px solid ${el.borderColor || '#ff6b00'}`
                                                    : ((el.borderStyle ?? 'solid') === 'none' ? 'none' : `${el.borderWidth ?? 1.5}px solid ${hexToRgba(el.borderColor || '#ff6b00', el.borderOpacity ?? 100)}`)),
                                            boxShadow: (el.borderStyle ?? 'solid') === 'glow' ? `0 0 20px ${hexToRgba(el.borderColor || '#ff6b00', 85)}, 0 8px 24px rgba(0, 0, 0, 0.2)` : '0 8px 24px rgba(0, 0, 0, 0.15)',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            textAlign: 'center',
                                            position: 'relative',
                                            fontFamily: el.fontFamily ? `${el.fontFamily}, sans-serif` : 'inherit',
                                            textTransform: (el.textTransform || 'none') as React.CSSProperties['textTransform'],
                                            boxSizing: 'border-box'
                                        }}>
                                            {(el.grainIntensity ?? 0) > 0 && (
                                                <div style={{ position: 'absolute', inset: 0, borderRadius: 'inherit', opacity: (el.grainIntensity ?? 0) / 100, pointerEvents: 'none', backgroundImage: NOISE_SVG_LIGHT }} />
                                            )}
                                            <div style={{ fontFamily: el.fontFamily ? `${el.fontFamily}, sans-serif` : 'inherit', fontSize: `${Math.max(1, Math.round((el.couponValSize ?? 18) * scaleFactor))}px`, fontWeight: el.fontWeight ?? 700, letterSpacing: '-0.03em', lineHeight: 1, whiteSpace: 'nowrap' }}>
                                                {el.val || '20% OFF'}
                                            </div>
                                            <div style={{ fontFamily: el.fontFamily ? `${el.fontFamily}, sans-serif` : 'inherit', fontSize: `${Math.max(1, Math.round((el.couponMinSize ?? 10) * scaleFactor))}px`, fontWeight: 500, opacity: 0.85, marginTop: '2px', whiteSpace: 'nowrap' }}>
                                                {el.min || 'Kits Presente'}
                                            </div>
                                            <div style={{
                                                fontSize: `${Math.max(1, Math.round((el.couponCodeSize ?? 9) * scaleFactor))}px`,
                                                fontWeight: 700,
                                                fontFamily: 'monospace',
                                                padding: `${Math.max(1, Math.round(2.5 * scaleFactor))}px ${Math.max(1, Math.round(7 * scaleFactor))}px`,
                                                backgroundColor: 'rgba(0, 0, 0, 0.08)',
                                                borderRadius: '6px',
                                                marginTop: '5px',
                                                letterSpacing: '0.08em',
                                                whiteSpace: 'nowrap',
                                                border: '1px solid rgba(0, 0, 0, 0.1)'
                                            }}>
                                                CUPOM: {el.code || 'CUPOM'}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    /* Legacy layout — used only for slides created via the quick list-page
                       modal, which never set a rich `config` (theme-driven, no free-form canvas). */
                    <>
                        {imageUrl && (
                            <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={imageUrl} alt={title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 100%)' }} />
                            </div>
                        )}
                        <div style={{ position: 'relative', zIndex: 1, padding: '16px 20px', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxSizing: 'border-box' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Sparkles size={20} color="#ff6b00" />
                                    <h4 style={{ fontSize: '18px', fontWeight: 700, margin: 0, textTransform: 'uppercase' }}>{title}</h4>
                                </div>
                                {subtitle && <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', padding: '4px 10px', borderRadius: '12px', backgroundColor: styles.badgeBg, color: styles.badgeColor }}>{subtitle}</span>}
                            </div>
                            {coupons.length > 0 && (
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    {coupons.map((c, i) => <span key={i} style={{ fontSize: '11px', fontWeight: 700, padding: '4px 10px', borderRadius: '6px', backgroundColor: styles.couponBg, color: styles.couponColor }}>{c.code}: {c.val}</span>)}
                                </div>
                            )}
                        </div>
                    </>
                )}

                {/* Bottom Benefits Bar — same default fallback the editor itself uses */}
                {(config?.benefitsBar?.enabled ?? true) && (
                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 20, backgroundColor: hexToRgba(config?.benefitsBar?.bgColor || '#111114', config?.benefitsBar?.bgOpacity ?? 90), borderTop: '1px solid rgba(255, 255, 255, 0.08)', padding: '6px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-around', gap: '8px', color: config?.benefitsBar?.textColor || '#ffffff', fontSize: `${Math.max(1, Math.round((config?.benefitsBar?.fontSize ?? 8) * scaleFactor))}px`, boxSizing: 'border-box' }}>
                        {((config?.benefitsBar?.items && config.benefitsBar.items.length > 0) ? config.benefitsBar.items : DEFAULT_BENEFITS_BAR_CONFIG.items)
                            .filter(item => item.enabled)
                            .map(item => (
                                <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap' }}>
                                    <BenefitIcon name={item.icon} size={Math.max(1, Math.round(14 * scaleFactor))} color={config?.benefitsBar?.iconColor || '#ff6b00'} />
                                    <span>{item.text}</span>
                                </div>
                            ))}
                    </div>
                )}
            </div>
        </div>
    );
};
