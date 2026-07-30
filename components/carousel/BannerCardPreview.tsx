'use client';

import React from 'react';
import { Heart, Sparkles, Zap, ShoppingBag } from 'lucide-react';

export interface CouponItem {
    val: string;
    min: string;
    code: string;
}

export interface BannerCardPreviewProps {
    theme: string;
    title: string;
    subtitle?: string;
    description?: string;
    iconName?: string;
    imageUrl?: string;
    coupons?: CouponItem[];
}

const getIcon = (iconName?: string) => {
    const props = { size: 24, style: { marginBottom: '4px' } };
    switch (iconName) {
        case 'Heart':
            return <Heart {...props} color="#f472b6" />;
        case 'Zap':
            return <Zap {...props} color="#ffffff" />;
        case 'ShoppingBag':
            return <ShoppingBag {...props} color="#1f2937" />;
        case 'Sparkles':
        default:
            return <Sparkles {...props} color="#ff6b00" />;
    }
};

const getThemeStyles = (theme: string) => {
    switch (theme) {
        case 'mothers-day':
            return {
                background: 'linear-gradient(135deg, #ec4899 0%, #f43f5e 50%, #f472b6 100%)',
                color: '#ffffff',
                badgeBg: 'rgba(255, 255, 255, 0.25)',
                badgeColor: '#ffffff',
                couponBg: '#ffffff',
                couponColor: '#db2777'
            };
        case 'brand-orange':
            return {
                background: 'linear-gradient(135deg, #ff6b00 0%, #ea580c 100%)',
                color: '#ffffff',
                badgeBg: 'rgba(0, 0, 0, 0.2)',
                badgeColor: '#ffffff',
                couponBg: 'rgba(255, 255, 255, 0.15)',
                couponColor: '#ffffff'
            };
        case 'brand-light':
            return {
                background: 'linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)',
                color: '#111827',
                badgeBg: '#111827',
                badgeColor: '#ffffff',
                couponBg: '#ffffff',
                couponColor: '#111827'
            };
        case 'brand-dark':
        default:
            return {
                background: 'linear-gradient(135deg, #111827 0%, #1f2937 100%)',
                color: '#ffffff',
                badgeBg: 'rgba(255, 107, 0, 0.2)',
                badgeColor: '#ff6b00',
                couponBg: '#18181b',
                couponColor: '#ff6b00'
            };
    }
};

export const BannerCardPreview: React.FC<BannerCardPreviewProps> = ({
    theme,
    title,
    subtitle,
    iconName,
    imageUrl,
    coupons = []
}) => {
    const styles = getThemeStyles(theme);

    return (
        <div
            style={{
                position: 'relative',
                width: '100%',
                aspectRatio: '21 / 9',
                borderRadius: '12px 12px 0 0',
                overflow: 'hidden',
                background: styles.background,
                color: styles.color,
                padding: '1.25rem 1.25rem 1rem 1.25rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxSizing: 'border-box'
            }}
        >
            {imageUrl && (
                <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
                    <img
                        src={imageUrl}
                        alt={title}
                        style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            objectPosition: 'center'
                        }}
                    />
                    <div
                        style={{
                            position: 'absolute',
                            inset: 0,
                            background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.3) 100%)'
                        }}
                    />
                </div>
            )}

            <div style={{ position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    {getIcon(iconName)}
                    {subtitle && (
                        <span
                            style={{
                                fontSize: '10px',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                padding: '2px 8px',
                                borderRadius: '12px',
                                backgroundColor: styles.badgeBg,
                                color: styles.badgeColor,
                                letterSpacing: '0.05em'
                            }}
                        >
                            {subtitle}
                        </span>
                    )}
                </div>

                <h4
                    style={{
                        fontSize: '1.05rem',
                        fontWeight: 800,
                        margin: '6px 0 2px 0',
                        lineHeight: 1.2,
                        textTransform: 'uppercase',
                        letterSpacing: '-0.01em',
                        color: imageUrl ? '#ffffff' : styles.color
                    }}
                >
                    {title}
                </h4>
            </div>

            {coupons.length > 0 && (
                <div
                    style={{
                        position: 'relative',
                        zIndex: 1,
                        display: 'flex',
                        gap: '6px',
                        overflowX: 'auto',
                        paddingBottom: '2px'
                    }}
                >
                    {coupons.map((coupon, idx) => (
                        <span
                            key={idx}
                            style={{
                                fontSize: '9.5px',
                                fontWeight: 700,
                                padding: '3px 7px',
                                borderRadius: '6px',
                                backgroundColor: styles.couponBg,
                                color: styles.couponColor,
                                whiteSpace: 'nowrap'
                            }}
                        >
                            {coupon.code}: {coupon.val}
                        </span>
                    ))}
                </div>
            )}

        </div>
    );
};
