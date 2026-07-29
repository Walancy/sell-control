import React from 'react';

interface CustomSliderProps {
    label: string;
    value: number;
    min: number;
    max: number;
    step?: number;
    unit?: string;
    onChange: (val: number) => void;
}

export const CustomSlider: React.FC<CustomSliderProps> = ({
    label,
    value,
    min,
    max,
    step = 1,
    unit = '',
    onChange,
}) => {
    // Calculate percentage position for slider fill and thumb badge placement
    const percentage = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            padding: '12px 14px 16px',
            backgroundColor: '#18181b',
            borderRadius: '12px',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            position: 'relative'
        }}>
            {/* Header Label */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{
                    fontSize: '10.5px',
                    fontWeight: 700,
                    color: 'rgba(255, 255, 255, 0.6)',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase'
                }}>
                    {label}
                </span>
            </div>

            {/* Slider track area with floating current value */}
            <div style={{ position: 'relative', width: '100%', paddingTop: '16px' }}>
                {/* Floating value text centered right above the thumb */}
                <div
                    style={{
                        position: 'absolute',
                        top: '-4px',
                        left: `${percentage}%`,
                        transform: 'translateX(-50%)',
                        fontSize: '12.5px',
                        fontWeight: 700,
                        color: '#ffffff',
                        pointerEvents: 'none',
                        whiteSpace: 'nowrap',
                        transition: 'left 0.05s ease-out'
                    }}
                >
                    {value}{unit}
                </div>

                {/* Range Input Container */}
                <div style={{ position: 'relative', width: '100%', display: 'flex', alignItems: 'center', height: '16px' }}>
                    {/* Track Line Background */}
                    <div style={{
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        height: '2px',
                        borderRadius: '2px',
                        background: `linear-gradient(to right, #ffffff 0%, #ffffff ${percentage}%, rgba(255, 255, 255, 0.15) ${percentage}%, rgba(255, 255, 255, 0.15) 100%)`,
                        pointerEvents: 'none'
                    }} />

                    {/* Input Range */}
                    <input
                        type="range"
                        min={min}
                        max={max}
                        step={step}
                        value={value}
                        onChange={(e) => onChange(Number(e.target.value))}
                        className="custom-visual-slider"
                        style={{
                            position: 'relative',
                            width: '100%',
                            height: '16px',
                            WebkitAppearance: 'none',
                            appearance: 'none',
                            background: 'transparent',
                            outline: 'none',
                            cursor: 'pointer',
                            zIndex: 2,
                            margin: 0
                        }}
                    />
                </div>
            </div>
        </div>
    );
};
