"use client";

import React from 'react';

interface SliderProps {
    value: number;
    min: number;
    max: number;
    step?: number;
    onChange: (val: number) => void;
    className?: string;
    style?: React.CSSProperties;
}

export function Slider({
    value,
    min,
    max,
    step = 1,
    onChange,
    style
}: SliderProps) {
    const percentage = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));

    return (
        <div style={{
            position: 'relative',
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            height: '24px',
            userSelect: 'none',
            ...style
        }}>
            {/* Track Line Background & Fill */}
            <div style={{
                position: 'absolute',
                left: 0,
                right: 0,
                height: '4px',
                borderRadius: '2px',
                background: `linear-gradient(to right, #007af5 0%, #007af5 ${percentage}%, #27272a ${percentage}%, #27272a 100%)`,
                pointerEvents: 'none'
            }} />

            {/* Thumb Knob Indicator */}
            <div style={{
                position: 'absolute',
                left: `calc(${percentage}% - 6px)`,
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                backgroundColor: '#ffffff',
                border: '2px solid #007af5',
                boxShadow: '0 1px 4px rgba(0, 0, 0, 0.4)',
                pointerEvents: 'none',
                transition: 'left 0.05s linear'
            }} />

            {/* Native Input Range Overlay */}
            <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                onChange={(e) => onChange(Number(e.target.value))}
                style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    opacity: 0,
                    cursor: 'pointer',
                    margin: 0
                }}
            />
        </div>
    );
}
