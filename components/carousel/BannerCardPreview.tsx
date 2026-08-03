'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Sparkles } from 'lucide-react';
import { BannerElement, BannerConfig } from '@/lib/types/bannerEditor';
import { BenefitIcon } from './editor/BenefitIcon';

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
    config?: BannerConfig;
}

const hexToRgba = (hex: string, alpha: number) => {
    if (!hex || !hex.startsWith('#')) return hex;
    const r = parseInt(hex.slice(1, 3), 16) || 0;
    const g = parseInt(hex.slice(3, 5), 16) || 0;
    const b = parseInt(hex.slice(5, 7), 16) || 0;
    return `rgba(${r}, ${g}, ${b}, ${alpha / 100})`;
};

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

export const BannerCardPreview: React.FC<BannerCardPreviewProps> = ({
    theme, title, subtitle, imageUrl, coupons = [], elements, config
}) => {
    const styles = getThemeStyles(theme);
    const containerRef = useRef<HTMLDivElement>(null);
    const [scaleFactor, setScaleFactor] = useState(0.38);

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

    const hasCustomElements = Boolean(elements && elements.length > 0);
    const nativeHeight = 225; // 16 / 4 proportion (900 / 4 = 225px)

    const renderPatternBackground = () => {
        if (!config || config.type !== 'pattern') return null;
        const hex = hexToRgba(config.patternColor || '#ffffff', (config.patternOpacity ?? 15) * 100);
        const sz = config.patternSize || 20;
        let patternImg = `linear-gradient(to right, ${hex} 1px, transparent 1px), linear-gradient(to bottom, ${hex} 1px, transparent 1px)`;
        if (config.patternType === 'dots') patternImg = `radial-gradient(${hex} 1.5px, transparent 1.5px)`;
        return <div style={{ position: 'absolute', inset: 0, backgroundColor: '#151515', backgroundImage: patternImg, backgroundSize: `${sz}px ${sz}px`, opacity: (config.patternOpacity ?? 15) / 100, pointerEvents: 'none' }} />;
    };

    return (
        <div
            ref={containerRef}
            style={{
                position: 'relative',
                width: '100%',
                aspectRatio: '16 / 4',
                borderRadius: '10px 10px 0 0',
                overflow: 'hidden',
                background: config?.type === 'color' ? (config.color || styles.background) : (config?.type === 'gradient' ? (config.gradient || styles.background) : styles.background),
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
                {/* Background Pattern / Image */}
                {renderPatternBackground()}
                {(config?.type === 'image' && config.imageUrl) || imageUrl ? (
                    <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
                        <img src={(config?.type === 'image' && config.imageUrl) || imageUrl} alt={title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 100%)' }} />
                    </div>
                ) : null}

                {/* Custom Elements Render Engine */}
                {hasCustomElements ? (
                    <div style={{ position: 'absolute', inset: 0, zIndex: 10 }}>
                        {elements?.map((el) => {
                            const isCoupon = el.type === 'coupon';
                            const elW = `${el.width || (isCoupon ? 26 : 15)}%`;
                            const elH = `${el.height || (isCoupon ? 54 : 15)}%`;
                            return (
                                <div key={el.id} style={{ position: 'absolute', left: `${el.x}%`, top: `${el.y}%`, width: elW, height: elH, transform: `rotate(${el.rotation || 0}deg)`, opacity: (el.opacity ?? 100) / 100 }}>
                                    {el.type === 'text' && (
                                        <div style={{ width: '100%', height: '100%', fontFamily: el.fontFamily || 'Inter, sans-serif', fontSize: `${el.fontSize || 22}px`, fontWeight: el.fontWeight || 600, color: el.textColor || '#ffffff', textAlign: el.textAlign || 'left', display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', overflow: 'hidden' }}>
                                            {el.text || 'Texto'}
                                        </div>
                                    )}
                                    {isCoupon && (
                                        <div style={{ width: '100%', height: '100%', backgroundColor: hexToRgba(el.bgColor || '#ffffff', el.bgOpacity ?? 95), color: el.textColor || '#111827', padding: `${el.padding ?? 10}px`, borderRadius: `${el.borderRadius ?? 14}px`, border: `${el.borderWidth ?? 1.5}px solid ${hexToRgba(el.borderColor || '#ff6b00', el.borderOpacity ?? 100)}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', boxSizing: 'border-box' }}>
                                            <div style={{ fontSize: `${el.couponValSize ?? 18}px`, fontWeight: el.fontWeight ?? 700, lineHeight: 1 }}>{el.val || '20% OFF'}</div>
                                            <div style={{ fontSize: `${el.couponMinSize ?? 10}px`, opacity: 0.85, marginTop: '2px' }}>{el.min || 'Regra'}</div>
                                            <div style={{ fontSize: `${el.couponCodeSize ?? 9}px`, fontWeight: 700, fontFamily: 'monospace', padding: '2px 7px', backgroundColor: 'rgba(0,0,0,0.08)', borderRadius: '6px', marginTop: '5px' }}>CUPOM: {el.code || 'CUPOM'}</div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    /* Fallback Legacy Layout */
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
                )}

                {/* Bottom Benefits Bar */}
                {(config?.benefitsBar?.enabled ?? true) && (
                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 20, backgroundColor: hexToRgba(config?.benefitsBar?.bgColor || '#111114', config?.benefitsBar?.bgOpacity ?? 90), borderTop: '1px solid rgba(255, 255, 255, 0.08)', padding: '6px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-around', gap: '8px', color: config?.benefitsBar?.textColor || '#ffffff', fontSize: `${config?.benefitsBar?.fontSize ?? 8}px`, boxSizing: 'border-box' }}>
                        {(config?.benefitsBar?.items && config.benefitsBar.items.length > 0 ? config.benefitsBar.items : [
                            { id: 'b1', text: 'Frete Grátis', icon: 'Truck', enabled: true },
                            { id: 'b2', text: 'Até 6x s/ juros', icon: 'CreditCard', enabled: true },
                            { id: 'b3', text: 'Entrega Rápida', icon: 'Zap', enabled: true }
                        ]).filter(i => i.enabled).map(item => (
                            <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap' }}>
                                <BenefitIcon name={item.icon} size={13} color={config?.benefitsBar?.iconColor || '#ff6b00'} />
                                <span>{item.text}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};
