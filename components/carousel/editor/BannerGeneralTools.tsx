'use client';

import React from 'react';
import { CustomDropdown } from '@/components/ui/CustomDropdown';
import { HeroSlideData } from '@/lib/types/bannerEditor';

interface BannerGeneralToolsProps {
    slide: HeroSlideData;
    onChange: (updated: Partial<HeroSlideData>) => void;
}

export const BannerGeneralTools: React.FC<BannerGeneralToolsProps> = ({
    slide,
    onChange
}) => {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1rem', background: 'var(--card-bg)', borderRadius: '12px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                    <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>TÍTULO PRINCIPAL</label>
                    <input
                        type="text"
                        value={slide.title || ''}
                        onChange={(e) => onChange({ title: e.target.value })}
                        placeholder="Ex: ESPECIAL DIA DAS MÃES"
                        className="search-input-field"
                        style={{ height: '38px', margin: 0 }}
                    />
                </div>
                <div>
                    <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>SUBTÍTULO / TAG</label>
                    <input
                        type="text"
                        value={slide.subtitle || ''}
                        onChange={(e) => onChange({ subtitle: e.target.value })}
                        placeholder="Ex: Amor que renova e transforma"
                        className="search-input-field"
                        style={{ height: '38px', margin: 0 }}
                    />
                </div>
            </div>

            <div>
                <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>DESCRIÇÃO</label>
                <textarea
                    value={slide.description || ''}
                    onChange={(e) => onChange({ description: e.target.value })}
                    rows={2}
                    placeholder="Descrição estendida do banner..."
                    className="search-input-field"
                    style={{ height: 'auto', padding: '8px 12px', margin: 0 }}
                />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                    <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '4px', display: 'block' }}>TEMA VISUAL</label>
                    <CustomDropdown
                        value={slide.theme || 'brand-dark'}
                        onChange={(val) => onChange({ theme: val })}
                        options={[
                            { label: 'Escuro (Brand Dark)', value: 'brand-dark' },
                            { label: 'Especial Dia das Mães', value: 'mothers-day' },
                            { label: 'Laranja (Brand Orange)', value: 'brand-orange' },
                            { label: 'Claro (Brand Light)', value: 'brand-light' }
                        ]}
                    />
                </div>
                <div>
                    <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '4px', display: 'block' }}>ÍCONE</label>
                    <CustomDropdown
                        value={slide.icon_name || 'Sparkles'}
                        onChange={(val) => onChange({ icon_name: val })}
                        options={[
                            { label: 'Sparkles ✨', value: 'Sparkles' },
                            { label: 'Coração ❤️', value: 'Heart' },
                            { label: 'Raio ⚡', value: 'Zap' },
                            { label: 'Sacola 🛍️', value: 'ShoppingBag' }
                        ]}
                    />
                </div>
            </div>
        </div>
    );
};
