'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { createPortal } from 'react-dom';
import { useRouter, useSearchParams } from 'next/navigation';
import {
    ArrowLeft,
    Save,
    Type,
    Square,
    EyeOff,
    ImagePlus,
    Ticket,
    Undo2,
    Redo2
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { supabase } from '@/lib/supabase';
import { HeroSlideData, BannerElement } from '@/lib/types/bannerEditor';
import { BannerCanvasPreview } from '@/components/carousel/editor/BannerCanvasPreview';
import { BannerSidebarEditor } from '@/components/carousel/editor/BannerSidebarEditor';
import { SelectCouponModal } from '@/components/carousel/editor/SelectCouponModal';

const DEFAULT_CONFIG = { imagePositionX: 50, imagePositionY: 50, imageScale: 100, imageRotation: 0, overlayOpacity: 40 };

export default function BannerEditorPage() {
    return (
        <Suspense fallback={null}>
            <BannerEditorPageContent />
        </Suspense>
    );
}

function BannerEditorPageContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const slideId = searchParams.get('id');

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
    const [isCouponModalOpen, setIsCouponModalOpen] = useState(false);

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
        config: DEFAULT_CONFIG
    });

    // Undo/Redo history. Rapid-fire updates (drag/scrub) within COMMIT_MERGE_WINDOW_MS
    // collapse into a single undo step instead of one step per pixel moved.
    const [past, setPast] = useState<HeroSlideData[]>([]);
    const [future, setFuture] = useState<HeroSlideData[]>([]);
    const lastCommitTimeRef = useRef(0);
    const COMMIT_MERGE_WINDOW_MS = 500;

    const commitSlide = (updater: (prev: HeroSlideData) => HeroSlideData) => {
        const now = Date.now();
        const shouldPush = now - lastCommitTimeRef.current > COMMIT_MERGE_WINDOW_MS;
        lastCommitTimeRef.current = now;
        setSlide(prev => {
            if (shouldPush) {
                setPast(p => [...p.slice(-49), prev]);
                setFuture([]);
            }
            return updater(prev);
        });
    };

    const handleUndo = () => {
        setPast(p => {
            if (p.length === 0) return p;
            const last = p[p.length - 1];
            setFuture(f => [slide, ...f]);
            setSlide(last);
            return p.slice(0, -1);
        });
    };

    const handleRedo = () => {
        setFuture(f => {
            if (f.length === 0) return f;
            const next = f[0];
            setPast(p => [...p, slide]);
            setSlide(next);
            return f.slice(1);
        });
    };

    useEffect(() => {
        setMounted(true);
    }, []);

    // Global Ctrl/Cmd+Z (undo) and Ctrl/Cmd+Shift+Z or Ctrl+Y (redo) shortcuts.
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            const target = e.target as HTMLElement | null;
            if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
            if (!(e.ctrlKey || e.metaKey)) return;

            if (e.key.toLowerCase() === 'z') {
                e.preventDefault();
                if (e.shiftKey) handleRedo(); else handleUndo();
            } else if (e.key.toLowerCase() === 'y') {
                e.preventDefault();
                handleRedo();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [slide, past, future]);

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
                        config: data.config || DEFAULT_CONFIG
                    });
                    setPast([]);
                    setFuture([]);
                }
            } catch (err) {
                console.error('Error loading slide:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchSlide();
    }, [slideId]);

    const handleUpdateSlide = (updates: Partial<HeroSlideData>) => {
        commitSlide(prev => ({ ...prev, ...updates }));
    };

    const handleAddElement = (type: 'button' | 'hotspot' | 'text' | 'image') => {
        const currentElements = slide.elements || [];
        const offset = currentElements.filter(el => el.type === type).length * 4;
        const maxZ = currentElements.reduce((max, el) => Math.max(max, el.zIndex ?? 0), 0);

        const base = {
            id: `${type}-${Date.now()}`,
            x: 10 + offset,
            y: 10 + offset,
            zIndex: maxZ + 1
        };

        let newEl: BannerElement;
        switch (type) {
            case 'button':
                newEl = { ...base, type, width: 25, height: 15, label: 'COMPRAR AGORA', url: '/produtos', bgColor: '#ff6b00', textColor: '#ffffff' };
                break;
            case 'hotspot':
                newEl = { ...base, type, width: 30, height: 30, url: '/ofertas' };
                break;
            case 'text':
                newEl = { ...base, type, width: 40, height: 12, text: 'Texto livre', fontSize: 20, fontWeight: 800, textColor: '#ffffff', textAlign: 'left' };
                break;
            case 'image':
            default:
                newEl = { ...base, type: 'image', width: 25, height: 25 };
                break;
        }

        commitSlide(prev => ({ ...prev, elements: [...(prev.elements || []), newEl] }));
        setSelectedElementId(newEl.id);
    };

    const handleUpdateElement = (id: string, updated: Partial<BannerElement>) => {
        commitSlide(prev => ({
            ...prev,
            elements: (prev.elements || []).map(el => el.id === id ? { ...el, ...updated } : el)
        }));
    };

    const handleRemoveElement = (id: string) => {
        commitSlide(prev => ({
            ...prev,
            elements: (prev.elements || []).filter(el => el.id !== id)
        }));
        if (selectedElementId === id) setSelectedElementId(null);
    };

    const handleDuplicateElement = (id: string) => {
        const el = (slide.elements || []).find(item => item.id === id);
        if (!el) return;
        const newId = `${el.type}-${Date.now()}`;
        const maxZ = (slide.elements || []).reduce((max, item) => Math.max(max, item.zIndex ?? 0), 0);
        const newEl: BannerElement = {
            ...el,
            id: newId,
            x: Math.min(100, (el.x ?? 0) + 4),
            y: Math.min(100, (el.y ?? 0) + 4),
            zIndex: maxZ + 1
        };
        commitSlide(prev => ({ ...prev, elements: [...(prev.elements || []), newEl] }));
        setSelectedElementId(newId);
    };

    const handleReorderElement = (id: string, direction: 'up' | 'down') => {
        commitSlide(prev => {
            const arr = [...(prev.elements || [])].sort((a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0));
            const idx = arr.findIndex(el => el.id === id);
            if (idx === -1) return prev;
            const swapIdx = direction === 'up' ? idx + 1 : idx - 1;
            if (swapIdx < 0 || swapIdx >= arr.length) return prev;
            [arr[idx], arr[swapIdx]] = [arr[swapIdx], arr[idx]];
            return { ...prev, elements: arr.map((el, i) => ({ ...el, zIndex: i })) };
        });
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
            <div style={{ padding: '1.25rem 1.5rem', paddingBottom: '5rem' }}>
                {/* 2-Column Studio Grid Layout */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 320px',
                    gap: '1.5rem',
                    alignItems: 'start'
                }}>
                    {/* Main Left Column (Clean Interactive Canvas Area) */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        <BannerCanvasPreview
                            slide={slide}
                            selectedElementId={selectedElementId}
                            onSelectElement={setSelectedElementId}
                            onUpdateConfig={(cfg) => commitSlide(prev => ({ ...prev, config: cfg }))}
                            onUpdateElement={handleUpdateElement}
                            onDeleteElement={handleRemoveElement}
                        />
                    </div>

                    {/* Right Column: Pro Sidebar Editing Panel */}
                    <div style={{ position: 'sticky', top: '1rem' }}>
                        <BannerSidebarEditor
                            slide={slide}
                            selectedElement={selectedElement}
                            onUpdateSlide={handleUpdateSlide}
                            onUpdateConfig={(cfg) => commitSlide(prev => ({ ...prev, config: cfg }))}
                            onUpdateElement={handleUpdateElement}
                            onDeleteElement={handleRemoveElement}
                            onDuplicateElement={handleDuplicateElement}
                            onSelectElement={setSelectedElementId}
                            onReorderElement={handleReorderElement}
                            onChangeImageUrl={(url) => commitSlide(prev => ({ ...prev, image_url: url }))}
                            onAddElement={handleAddElement}
                            onOpenSelectCouponModal={() => setIsCouponModalOpen(true)}
                        />
                    </div>
                </div>
            </div>

            {/* Modal for selecting active coupons to add as draggable cards */}
            <SelectCouponModal
                isOpen={isCouponModalOpen}
                onClose={() => setIsCouponModalOpen(false)}
                onSelectCoupon={(coupon) => {
                    const maxZ = (slide.elements || []).reduce((max, el) => Math.max(max, el.zIndex ?? 0), 0);
                    const newCouponEl: BannerElement = {
                        id: `coupon-${Date.now()}`,
                        type: 'coupon',
                        x: 68,
                        y: 25,
                        width: 22,
                        height: 35,
                        zIndex: maxZ + 1,
                        code: coupon.code,
                        val: coupon.val,
                        min: coupon.min
                    };
                    commitSlide(prev => ({
                        ...prev,
                        elements: [...(prev.elements || []), newCouponEl]
                    }));
                    setSelectedElementId(newCouponEl.id);
                }}
            />

            {/* Portal Fixed Bottom Footer */}
            {mounted && typeof document !== 'undefined' && document.getElementById('app-footer-container') ? createPortal(
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    width: '100%',
                    gap: '1rem'
                }}>
                    {/* Left: Voltar + Undo/Redo */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button
                            type="button"
                            onClick={() => router.push('/carousel')}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '8px',
                                height: '38px',
                                padding: '0 16px',
                                borderRadius: '8px',
                                border: '1px solid rgba(255, 255, 255, 0.12)',
                                backgroundColor: 'rgba(255, 255, 255, 0.06)',
                                color: '#ffffff',
                                fontSize: '13px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                transition: 'all 0.2s ease'
                            }}
                        >
                            <ArrowLeft size={16} />
                            <span>Voltar</span>
                        </button>

                        <div style={{ display: 'flex', gap: '4px' }}>
                            <button
                                type="button"
                                title="Desfazer (Ctrl+Z)"
                                onClick={handleUndo}
                                disabled={past.length === 0}
                                style={{
                                    width: '38px',
                                    height: '38px',
                                    borderRadius: '8px',
                                    border: '1px solid rgba(255, 255, 255, 0.12)',
                                    backgroundColor: 'rgba(255, 255, 255, 0.06)',
                                    color: past.length === 0 ? 'rgba(255,255,255,0.25)' : '#ffffff',
                                    cursor: past.length === 0 ? 'not-allowed' : 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}
                            >
                                <Undo2 size={16} />
                            </button>
                            <button
                                type="button"
                                title="Refazer (Ctrl+Shift+Z)"
                                onClick={handleRedo}
                                disabled={future.length === 0}
                                style={{
                                    width: '38px',
                                    height: '38px',
                                    borderRadius: '8px',
                                    border: '1px solid rgba(255, 255, 255, 0.12)',
                                    backgroundColor: 'rgba(255, 255, 255, 0.06)',
                                    color: future.length === 0 ? 'rgba(255,255,255,0.25)' : '#ffffff',
                                    cursor: future.length === 0 ? 'not-allowed' : 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}
                            >
                                <Redo2 size={16} />
                            </button>
                        </div>
                    </div>

                    {/* Center: Quick-add tools */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '4px',
                        backgroundColor: 'rgba(0, 0, 0, 0.4)',
                        borderRadius: '10px',
                        border: '1px solid rgba(255, 255, 255, 0.08)'
                    }}>
                        {([
                            { type: 'text' as const, label: 'Texto', Icon: Type, color: '#3b82f6', onClick: () => handleAddElement('text') },
                            { type: 'button' as const, label: 'Botão', Icon: Square, color: '#10b981', onClick: () => handleAddElement('button') },
                            { type: 'hotspot' as const, label: 'Hotspot', Icon: EyeOff, color: '#f59e0b', onClick: () => handleAddElement('hotspot') },
                            { type: 'image' as const, label: 'Imagem', Icon: ImagePlus, color: '#a855f7', onClick: () => handleAddElement('image') },
                            { type: 'coupon' as const, label: 'Cupom', Icon: Ticket, color: '#f97316', onClick: () => setIsCouponModalOpen(true) }
                        ]).map(tool => (
                            <button
                                key={tool.type}
                                type="button"
                                onClick={tool.onClick}
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    height: '34px',
                                    padding: '0 14px',
                                    borderRadius: '8px',
                                    border: 'none',
                                    backgroundColor: 'transparent',
                                    color: '#ffffff',
                                    fontSize: '13px',
                                    fontWeight: 600,
                                    cursor: 'pointer'
                                }}
                            >
                                <tool.Icon size={15} color={tool.color} />
                                <span>{tool.label}</span>
                            </button>
                        ))}
                    </div>

                    {/* Right: Salvar Banner button */}
                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={saving}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            height: '38px',
                            padding: '0 20px',
                            borderRadius: '8px',
                            border: 'none',
                            backgroundColor: '#f97316',
                            color: '#ffffff',
                            fontSize: '13.5px',
                            fontWeight: 700,
                            cursor: saving ? 'not-allowed' : 'pointer',
                            opacity: saving ? 0.6 : 1,
                            boxShadow: '0 2px 10px rgba(249, 115, 22, 0.35)',
                            transition: 'all 0.2s ease'
                        }}
                    >
                        <Save size={16} />
                        <span>{saving ? 'Salvando...' : 'Salvar Banner'}</span>
                    </button>
                </div>,
                document.getElementById('app-footer-container')!
            ) : null}
        </AppLayout>
    );
}
