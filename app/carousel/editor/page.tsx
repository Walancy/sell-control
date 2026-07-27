'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Image as ImageIcon, MousePointer, EyeOff, SlidersHorizontal } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { supabase } from '@/lib/supabase';
import { HeroSlideData, BannerElement, BannerConfig } from '@/lib/types/bannerEditor';
import { BannerCanvasPreview } from '@/components/carousel/editor/BannerCanvasPreview';
import { FigmaToolbar } from '@/components/carousel/editor/FigmaToolbar';
import { FigmaPropertiesPanel } from '@/components/carousel/editor/FigmaPropertiesPanel';
import { BannerImageTools } from '@/components/carousel/editor/BannerImageTools';
import { BannerButtonTools } from '@/components/carousel/editor/BannerButtonTools';
import { BannerHotspotTools } from '@/components/carousel/editor/BannerHotspotTools';
import { BannerGeneralTools } from '@/components/carousel/editor/BannerGeneralTools';

export default function BannerEditorPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const slideId = searchParams.get('id');

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState<'imagem' | 'botoes' | 'hotspot' | 'geral'>('imagem');
    const [selectedElementId, setSelectedElementId] = useState<string | null>(null);

    const [slide, setSlide] = useState<HeroSlideData>({
        theme: 'brand-dark',
        title: '',
        subtitle: '',
        description: '',
        icon_name: '',
        image_url: '',
        coupons: [],
        is_active: true,
        display_order: 1,
        elements: [],
        config: { imagePositionX: 50, imagePositionY: 50, imageScale: 100, imageRotation: 0, overlayOpacity: 40 }
    });

    useEffect(() => {
        if (!slideId) return;
        const fetchSlide = async () => {
            setLoading(true);
            try {
                const { data, error } = await supabase.from('hero_slides').select('*').eq('id', slideId).single();
                if (!error && data) {
                    setSlide({
                        ...data,
                        elements: data.elements || [],
                        config: data.config || { imagePositionX: 50, imagePositionY: 50, imageScale: 100, imageRotation: 0, overlayOpacity: 40 }
                    });
                }
            } catch (err) {
                console.error('Error loading slide:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchSlide();
    }, [slideId]);

    const handleAddButton = () => {
        const newBtn: BannerElement = {
            id: `btn-${Date.now()}`,
            type: 'button',
            x: 40,
            y: 40,
            width: 25,
            height: 15,
            label: 'COMPRAR AGORA',
            url: '/produtos',
            bgColor: '#ff6b00',
            textColor: '#ffffff'
        };
        setSlide(prev => ({ ...prev, elements: [...(prev.elements || []), newBtn] }));
        setSelectedElementId(newBtn.id);
    };

    const handleAddHotspot = () => {
        const newHotspot: BannerElement = {
            id: `hotspot-${Date.now()}`,
            type: 'hotspot',
            x: 10,
            y: 10,
            width: 30,
            height: 30,
            url: '/ofertas'
        };
        setSlide(prev => ({ ...prev, elements: [...(prev.elements || []), newHotspot] }));
        setSelectedElementId(newHotspot.id);
    };

    const handleUpdateElement = (id: string, updated: Partial<BannerElement>) => {
        setSlide(prev => ({
            ...prev,
            elements: (prev.elements || []).map(el => el.id === id ? { ...el, ...updated } : el)
        }));
    };

    const handleRemoveElement = (id: string) => {
        setSlide(prev => ({
            ...prev,
            elements: (prev.elements || []).filter(el => el.id !== id)
        }));
        if (selectedElementId === id) setSelectedElementId(null);
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            if (slide.id) {
                await supabase.from('hero_slides').update(slide).eq('id', slide.id);
            } else {
                await supabase.from('hero_slides').insert([slide]);
            }
            alert('Banner salvo com sucesso!');
            router.push('/carousel');
        } catch (err) {
            console.error('Error saving slide:', err);
            alert('Erro ao salvar banner.');
        } finally {
            setSaving(false);
        }
    };

    const selectedElement = (slide.elements || []).find(el => el.id === selectedElementId);

    return (
        <AppLayout title="Studio Editor de Banner">
            <div style={{ padding: '1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {/* Figma Top Toolbar */}
                <FigmaToolbar
                    onBack={() => router.push('/carousel')}
                    onAddImage={() => setActiveTab('imagem')}
                    onAddText={() => {
                        setSlide(prev => ({ ...prev, title: prev.title || 'NOVO TEXTO' }));
                        setActiveTab('geral');
                    }}
                    onAddButton={handleAddButton}
                    onAddHotspot={handleAddHotspot}
                    onToggleRotateModal={() => setActiveTab('imagem')}
                    onDeleteSelected={() => selectedElementId && handleRemoveElement(selectedElementId)}
                    onSave={handleSave}
                    hasSelection={!!selectedElementId}
                    saving={saving}
                />

                {/* Top Interactive Canvas Preview */}
                <BannerCanvasPreview
                    slide={slide}
                    selectedElementId={selectedElementId}
                    onSelectElement={setSelectedElementId}
                    onUpdateConfig={(cfg) => setSlide(prev => ({ ...prev, config: cfg }))}
                    onUpdateElement={handleUpdateElement}
                />

                {/* Figma Properties Inspector Panel */}
                <FigmaPropertiesPanel
                    slide={slide}
                    selectedElement={selectedElement}
                    onUpdateConfig={(cfg) => setSlide(prev => ({ ...prev, config: cfg }))}
                    onUpdateElement={handleUpdateElement}
                    onDeleteElement={handleRemoveElement}
                />

                {/* Bottom Tools Tabs */}
                <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
                    {[
                        { id: 'imagem', label: 'Imagem & Upload', icon: <ImageIcon size={15} /> },
                        { id: 'botoes', label: 'Botões Visíveis', icon: <MousePointer size={15} /> },
                        { id: 'hotspot', label: 'Botão Invisível / Região de Clique', icon: <EyeOff size={15} /> },
                        { id: 'geral', label: 'Geral & Tema', icon: <SlidersHorizontal size={15} /> }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id as any)}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                padding: '8px 14px',
                                borderRadius: '8px',
                                border: 'none',
                                backgroundColor: activeTab === tab.id ? 'rgba(249, 115, 22, 0.15)' : 'transparent',
                                color: activeTab === tab.id ? '#f97316' : 'var(--text-muted)',
                                fontWeight: activeTab === tab.id ? 700 : 500,
                                fontSize: '13px',
                                cursor: 'pointer'
                            }}
                        >
                            {tab.icon}
                            <span>{tab.label}</span>
                        </button>
                    ))}
                </div>

                {/* Active Tool Content */}
                {activeTab === 'imagem' && (
                    <BannerImageTools
                        imageUrl={slide.image_url}
                        config={slide.config || { imagePositionX: 50, imagePositionY: 50, imageScale: 100, imageRotation: 0, overlayOpacity: 40 }}
                        onChangeImageUrl={(url) => setSlide(prev => ({ ...prev, image_url: url }))}
                        onChangeConfig={(cfg) => setSlide(prev => ({ ...prev, config: cfg }))}
                    />
                )}

                {activeTab === 'botoes' && (
                    <BannerButtonTools
                        elements={slide.elements || []}
                        selectedId={selectedElementId}
                        onAddButton={handleAddButton}
                        onUpdateElement={handleUpdateElement}
                        onRemoveElement={handleRemoveElement}
                        onSelectElement={setSelectedElementId}
                    />
                )}

                {activeTab === 'hotspot' && (
                    <BannerHotspotTools
                        elements={slide.elements || []}
                        selectedId={selectedElementId}
                        onAddHotspot={handleAddHotspot}
                        onUpdateElement={handleUpdateElement}
                        onRemoveElement={handleRemoveElement}
                        onSelectElement={setSelectedElementId}
                    />
                )}

                {activeTab === 'geral' && (
                    <BannerGeneralTools
                        slide={slide}
                        onChange={(updated) => setSlide(prev => ({ ...prev, ...updated }))}
                    />
                )}
            </div>
        </AppLayout>
    );
}
