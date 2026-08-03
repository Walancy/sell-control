"use client";

import React from 'react';
import { Calendar, Clock, Hash, Tag, Layers, CheckCircle2, AlertCircle } from 'lucide-react';
import { HeroSlideData } from '@/lib/types/bannerEditor';

interface FigmaScheduleTabProps {
    slide: HeroSlideData;
    onChangeSlide: (updated: Partial<HeroSlideData>) => void;
}

const fieldBoxStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: '6px' };
const labelStyle: React.CSSProperties = { fontSize: '11px', fontWeight: 500, color: '#a1a1aa', display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap' };
const inputStyle: React.CSSProperties = { width: '100%', height: '34px', backgroundColor: '#27272a', border: 'none', borderRadius: '6px', padding: '0 10px', color: '#ffffff', fontSize: '12px', outline: 'none', boxSizing: 'border-box' };
const dividerStyle: React.CSSProperties = { width: '100%', height: '1px', backgroundColor: 'rgba(255, 255, 255, 0.08)', margin: '4px 0' };
const sectionTitleStyle: React.CSSProperties = { fontSize: '11px', fontWeight: 600, color: '#a1a1aa', textTransform: 'uppercase', letterSpacing: '0.05em' };

export function FigmaScheduleTab({ slide, onChangeSlide }: FigmaScheduleTabProps) {
    const handleNum = (field: keyof HeroSlideData, val: string) => {
        let parsed = parseInt(val, 10);
        if (isNaN(parsed)) parsed = 1;
        onChangeSlide({ [field]: parsed });
    };

    return (
        <div style={{ width: '100%', margin: '0.5rem 0', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 4px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Calendar size={16} color="#ff6b00" />
                    <span style={{ fontSize: '13px', fontWeight: 600, color: '#ffffff' }}>Agendamento & Configurações do Carrossel</span>
                </div>
                <span style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.4)' }}>Configure a visibilidade e o período de publicação deste slide</span>
            </div>

            {/* Section 1: Informações Gerais */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={sectionTitleStyle}>Informações do Banner / Slide</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
                    <div style={{ ...fieldBoxStyle, width: '320px', maxWidth: '100%' }}>
                        <label style={labelStyle}><Tag size={13} color="#a1a1aa" /> Nome / Título da Campanha</label>
                        <input type="text" value={slide.title || ''} onChange={(e) => onChangeSlide({ title: e.target.value })} placeholder="Ex: Ofertas de Verão 2026" style={inputStyle} />
                    </div>
                    <div style={{ ...fieldBoxStyle, width: '360px', maxWidth: '100%' }}>
                        <label style={labelStyle}><Layers size={13} color="#a1a1aa" /> Subtítulo / Descrição Curta</label>
                        <input type="text" value={slide.subtitle || ''} onChange={(e) => onChangeSlide({ subtitle: e.target.value })} placeholder="Ex: Até 50% OFF em produtos selecionados" style={inputStyle} />
                    </div>
                </div>
            </div>

            <div style={dividerStyle} />

            {/* Section 2: Agendamento */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={sectionTitleStyle}>Período de Exibição & Agendamento</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
                    <div style={{ ...fieldBoxStyle, width: '220px', maxWidth: '100%' }}>
                        <label style={labelStyle}><Clock size={13} color="#a1a1aa" /> Data & Hora de Início</label>
                        <input type="datetime-local" value={slide.start_date || ''} onChange={(e) => onChangeSlide({ start_date: e.target.value })} style={{ ...inputStyle, colorScheme: 'dark' }} />
                    </div>
                    <div style={{ ...fieldBoxStyle, width: '220px', maxWidth: '100%' }}>
                        <label style={labelStyle}><Clock size={13} color="#a1a1aa" /> Data & Hora de Término (Expiração)</label>
                        <input type="datetime-local" value={slide.end_date || ''} onChange={(e) => onChangeSlide({ end_date: e.target.value })} style={{ ...inputStyle, colorScheme: 'dark' }} />
                    </div>
                </div>
            </div>

            <div style={dividerStyle} />

            {/* Section 3: Status & Ordem */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={sectionTitleStyle}>Publicação & Ordem no Carrossel</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
                    <div style={{ ...fieldBoxStyle, width: '140px', maxWidth: '100%' }}>
                        <label style={labelStyle}><Hash size={13} color="#a1a1aa" /> Ordem de Exibição</label>
                        <input type="number" min={1} value={slide.display_order ?? 1} onChange={(e) => handleNum('display_order', e.target.value)} style={inputStyle} />
                    </div>
                    <div style={{ ...fieldBoxStyle, width: '180px', maxWidth: '100%' }}>
                        <label style={labelStyle}>
                            {slide.is_active ? <CheckCircle2 size={13} color="#a1a1aa" /> : <AlertCircle size={13} color="#a1a1aa" />} Status de Publicação
                        </label>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '34px', backgroundColor: '#27272a', borderRadius: '6px', padding: '0 12px' }}>
                            <span style={{ fontSize: '11px', color: slide.is_active ? '#22c55e' : '#a1a1aa', fontWeight: 600 }}>
                                {slide.is_active ? 'Publicado / Ativo' : 'Rascunho / Inativo'}
                            </span>
                            <button type="button" onClick={() => onChangeSlide({ is_active: !slide.is_active })} style={{ width: '36px', height: '20px', borderRadius: '10px', backgroundColor: slide.is_active ? '#22c55e' : '#3f3f46', border: 'none', cursor: 'pointer', padding: '2px' }}>
                                <div style={{ width: '16px', height: '16px', borderRadius: '50%', backgroundColor: '#ffffff', transform: slide.is_active ? 'translateX(16px)' : 'translateX(0px)', transition: 'transform 0.2s ease' }} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
