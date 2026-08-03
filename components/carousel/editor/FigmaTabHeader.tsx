"use client";

import React from 'react';

export type TabId = 'fundo' | 'cupons' | 'beneficios' | 'agendamento';

interface FigmaTabHeaderProps {
    activeTab: TabId;
    onChangeTab: (tab: TabId) => void;
}

export function FigmaTabHeader({ activeTab, onChangeTab }: FigmaTabHeaderProps) {
    const tabs: Array<{ id: TabId; label: string }> = [
        { id: 'fundo', label: 'Fundo' },
        { id: 'cupons', label: 'Cupons' },
        { id: 'beneficios', label: 'Benefícios' },
        { id: 'agendamento', label: 'Agendamento & Geral' }
    ];

    return (
        <div style={{ display: 'flex', gap: '24px', alignItems: 'center', userSelect: 'none' }}>
            {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                    <button
                        key={tab.id}
                        type="button"
                        onClick={() => onChangeTab(tab.id)}
                        style={{
                            background: 'none',
                            border: 'none',
                            color: isActive ? '#ffffff' : '#a1a1aa',
                            fontSize: '13px',
                            fontWeight: 400,
                            cursor: 'pointer',
                            position: 'relative',
                            paddingBottom: '8px',
                            transition: 'color 0.15s ease'
                        }}
                    >
                        {tab.label}
                        {isActive && (
                            <div style={{
                                position: 'absolute',
                                bottom: 0,
                                left: 0,
                                right: 0,
                                height: '2px',
                                backgroundColor: '#ff6b00',
                                borderRadius: '2px'
                            }} />
                        )}
                    </button>
                );
            })}
        </div>
    );
}
