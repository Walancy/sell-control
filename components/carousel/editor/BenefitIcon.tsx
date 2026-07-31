"use client";

import React from 'react';
import {
    Truck,
    CreditCard,
    Zap,
    ShieldCheck,
    Gift,
    Tag,
    Percent,
    Package,
    Award,
    Heart,
    Star,
    Clock,
    Sparkles,
    CheckCircle2
} from 'lucide-react';

export const BENEFIT_ICONS = [
    { value: 'Truck', label: 'Caminhão / Frete' },
    { value: 'CreditCard', label: 'Cartão / Parcelamento' },
    { value: 'Zap', label: 'Raio / Entrega Rápida' },
    { value: 'ShieldCheck', label: 'Escudo / Garantia' },
    { value: 'Gift', label: 'Presente / Brinde' },
    { value: 'Tag', label: 'Etiqueta / Desconto' },
    { value: 'Percent', label: 'Porcentagem / Promoção' },
    { value: 'Package', label: 'Pacote / Embalagem' },
    { value: 'Award', label: 'Medalha / Qualidade' },
    { value: 'Heart', label: 'Coração / Favorito' },
    { value: 'Star', label: 'Estrela / Destaque' },
    { value: 'Clock', label: 'Relógio / Tempo' },
    { value: 'Sparkles', label: 'Brilho / Especial' }
];

interface BenefitIconProps {
    name: string;
    size?: number;
    color?: string;
    className?: string;
}

export function BenefitIcon({ name, size = 15, color = 'currentColor', className }: BenefitIconProps) {
    switch (name) {
        case 'Truck': return <Truck size={size} color={color} className={className} />;
        case 'CreditCard': return <CreditCard size={size} color={color} className={className} />;
        case 'Zap': return <Zap size={size} color={color} className={className} />;
        case 'ShieldCheck': return <ShieldCheck size={size} color={color} className={className} />;
        case 'Gift': return <Gift size={size} color={color} className={className} />;
        case 'Tag': return <Tag size={size} color={color} className={className} />;
        case 'Percent': return <Percent size={size} color={color} className={className} />;
        case 'Package': return <Package size={size} color={color} className={className} />;
        case 'Award': return <Award size={size} color={color} className={className} />;
        case 'Heart': return <Heart size={size} color={color} className={className} />;
        case 'Star': return <Star size={size} color={color} className={className} />;
        case 'Clock': return <Clock size={size} color={color} className={className} />;
        case 'Sparkles': return <Sparkles size={size} color={color} className={className} />;
        default: return <CheckCircle2 size={size} color={color} className={className} />;
    }
}
