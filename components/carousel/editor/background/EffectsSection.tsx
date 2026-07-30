"use client";

import React from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { Slider } from '@/components/ui/Slider';
import { EffectsConfig } from './types';

interface EffectsSectionProps {
    effects: EffectsConfig;
    onChangeEffects: (effects: EffectsConfig) => void;
}

export function EffectsSection({
    effects,
    onChangeEffects
}: EffectsSectionProps) {
    const updateEffect = (key: keyof EffectsConfig, val: number) => {
        onChangeEffects({ ...effects, [key]: val });
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <SlidersHorizontal size={13} color="#007af5" />
                <span style={{ color: '#ffffff', fontSize: '12px', fontWeight: 500 }}>Efeitos Visuais</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <EffectItem label="Brilho" value={effects.brightness} min={50} max={150} unit="%" onChange={(v) => updateEffect('brightness', v)} />
                <EffectItem label="Contraste" value={effects.contrast} min={50} max={150} unit="%" onChange={(v) => updateEffect('contrast', v)} />
                <EffectItem label="Saturação" value={effects.saturation} min={0} max={200} unit="%" onChange={(v) => updateEffect('saturation', v)} />
                <EffectItem label="Vinheta" value={effects.vignette} min={0} max={100} unit="%" onChange={(v) => updateEffect('vignette', v)} />
                <EffectItem label="Grain / Noise" value={effects.grain} min={0} max={100} unit="%" onChange={(v) => updateEffect('grain', v)} />
            </div>
        </div>
    );
}

function EffectItem({
    label,
    value,
    min,
    max,
    unit,
    onChange
}: {
    label: string;
    value: number;
    min: number;
    max: number;
    unit: string;
    onChange: (v: number) => void;
}) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px', color: '#a1a1aa' }}>
            <span style={{ width: '80px' }}>{label}</span>
            <div style={{ flex: 1, margin: '0 10px' }}>
                <Slider min={min} max={max} value={value} onChange={onChange} />
            </div>
            <span style={{ color: '#ffffff', width: '36px', textAlign: 'right' }}>{value}{unit}</span>
        </div>
    );
}
