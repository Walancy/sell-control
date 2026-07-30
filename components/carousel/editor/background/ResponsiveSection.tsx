"use client";

import React from 'react';
import { Monitor, Tablet, Smartphone } from 'lucide-react';
import { DeviceBreakpoint } from './types';

interface ResponsiveSectionProps {
    activeBreakpoint: DeviceBreakpoint;
    onChangeBreakpoint: (b: DeviceBreakpoint) => void;
}

export function ResponsiveSection({
    activeBreakpoint,
    onChangeBreakpoint
}: ResponsiveSectionProps) {
    const devices: Array<{ id: DeviceBreakpoint; label: string; icon: React.ReactNode }> = [
        { id: 'desktop', label: 'Desktop', icon: <Monitor size={13} /> },
        { id: 'tablet', label: 'Tablet', icon: <Tablet size={13} /> },
        { id: 'mobile', label: 'Mobile', icon: <Smartphone size={13} /> }
    ];

    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '3px',
            backgroundColor: '#232328',
            padding: '3px',
            borderRadius: '8px'
        }}>
            {devices.map((d) => (
                <button
                    key={d.id}
                    type="button"
                    onClick={() => onChangeBreakpoint(d.id)}
                    style={{
                        height: '28px',
                        padding: '0 10px',
                        borderRadius: '6px',
                        border: 'none',
                        backgroundColor: activeBreakpoint === d.id ? '#007af5' : 'transparent',
                        color: activeBreakpoint === d.id ? '#ffffff' : '#a1a1aa',
                        fontSize: '11px',
                        fontWeight: 400,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                    }}
                >
                    {d.icon}
                    <span>{d.label}</span>
                </button>
            ))}
        </div>
    );
}
