'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { createPortal } from 'react-dom';
import { useSearchParams, useRouter } from 'next/navigation';
import { AppLayout } from '@/components/layout/AppLayout';
import { ToastContainer, ToastMessage } from '@/components/ui/Toast';
import { supabase } from '@/lib/supabase';
import { BannerCanvasPreview, hexToRgba } from '@/components/carousel/editor/BannerCanvasPreview';
import { HeroSlideData, BannerElement } from '@/lib/types/bannerEditor';
import { FigmaTabHeader, TabId } from '@/components/carousel/editor/FigmaTabHeader';
import { FigmaBackgroundTab } from '@/components/carousel/editor/FigmaBackgroundTab';
import { FigmaCouponsTable } from '@/components/carousel/editor/FigmaCouponsTable';
import { FigmaBenefitsTable, DEFAULT_BENEFITS_BAR_CONFIG } from '@/components/carousel/editor/FigmaBenefitsTable';
import { FigmaScheduleTab } from '@/components/carousel/editor/FigmaScheduleTab';
import { BenefitIcon } from '@/components/carousel/editor/BenefitIcon';
import { FigmaFloatingToolbar } from '@/components/carousel/editor/FigmaFloatingToolbar';
import { FigmaSidebarPanel } from '@/components/carousel/editor/FigmaSidebarPanel';
import { FigmaEditorFooter } from '@/components/carousel/editor/FigmaEditorFooter';
import { BackgroundConfig } from '@/components/carousel/editor/background/types';
import { Scale } from 'lucide-react';

const DEFAULT_CONFIG = {
    imagePositionX: 50,
    imagePositionY: 50,
    imageScale: 100,
    imageRotation: 0,
    overlayOpacity: 40
};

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

    const canvasRef = useRef<HTMLDivElement>(null);

    const [saving, setSaving] = useState(false);
    const [toasts, setToasts] = useState<ToastMessage[]>([]);
    const [mounted, setMounted] = useState(false);
    const [activeTab, setActiveTab] = useState<TabId>('fundo');
    const [activeTool, setActiveTool] = useState<string>('select');
    const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
    const [editingTextId, setEditingTextId] = useState<string | null>(null);

    useEffect(() => {
        if (typeof document === 'undefined') return;
        const link = document.createElement('link');
        link.href = 'https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700&family=Dancing+Script:wght@700&family=Fira+Code:wght@400;600&family=Inter:wght@300;400;600;700;800&family=Montserrat:wght@400;600;800&family=Oswald:wght@500;700&family=Outfit:wght@400;600;700&family=Pacifico&family=Playfair+Display:ital,wght@0,600;1,600&family=Poppins:wght@400;600;700&family=Raleway:wght@400;700&family=Roboto:wght@400;500;700&display=swap';
        link.rel = 'stylesheet';
        document.head.appendChild(link);
    }, []);

    // Master Background Configuration State
    const [bgConfig, setBgConfig] = useState<BackgroundConfig>({
        type: 'solid',
        solidColor: '#ff6b00',
        solidOpacity: 100,
        gradientType: 'linear',
        gradientAngle: 90,
        gradientStops: [
            { id: '1', color: '#ff6b00', position: 0 },
            { id: '2', color: '#007af5', position: 100 }
        ],
        imageUrl: '',
        imageFit: 'cover',
        imageScale: 100,
        imageBlur: 0,
        imageOverlay: 0,
        videoUrl: '',
        videoLoop: true,
        videoAutoplay: true,
        videoMute: true,
        videoSpeed: 1.0,
        videoOverlay: 30,
        videoBlur: 0,
        patternType: 'grid',
        patternColor: '#ffffff',
        patternSize: 16,
        patternSpacing: 10,
        patternRotation: 0,
        patternOpacity: 20,
        effects: { blur: 0, brightness: 100, contrast: 100, saturation: 100, vignette: 0, grain: 0 },
        activeBreakpoint: 'desktop',
        benefitsBar: DEFAULT_BENEFITS_BAR_CONFIG
    });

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

    const [past, setPast] = useState<HeroSlideData[]>([]);
    const [future, setFuture] = useState<HeroSlideData[]>([]);
    const [canvasWidth, setCanvasWidth] = useState<number>(900);
    const [isScaleMode, setIsScaleMode] = useState<boolean>(false);
    const justSelectedTimeRef = useRef<number>(0);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            const activeEl = document.activeElement;
            const isEditing = activeEl && (
                activeEl.tagName === 'INPUT' ||
                activeEl.tagName === 'TEXTAREA' ||
                (activeEl as HTMLElement).isContentEditable
            );
            if (isEditing) return;

            if (e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setIsScaleMode(prev => !prev);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    useEffect(() => {
        if (!canvasRef.current) return;
        const observer = new ResizeObserver((entries) => {
            for (const entry of entries) {
                if (entry.contentRect.width > 0) {
                    setCanvasWidth(entry.contentRect.width);
                }
            }
        });
        observer.observe(canvasRef.current);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!slideId) return;
        const fetchSlide = async () => {
            try {
                const { data, error } = await supabase.from('hero_slides').select('*').eq('id', slideId).single();
                if (!error && data) {
                    setSlide({ ...data, elements: data.elements || [], config: data.config || DEFAULT_CONFIG });
                    if (data.config && Object.keys(data.config).length > 0) {
                        setBgConfig(prev => ({ ...prev, ...data.config }));
                    }
                }
            } catch (err) {
                console.error('Error loading slide:', err);
            }
        };
        fetchSlide();
    }, [slideId]);

    const handleUndo = () => {
        if (past.length === 0) return;
        const last = past[past.length - 1];
        setFuture(f => [slide, ...f]);
        setSlide(last);
        setPast(p => p.slice(0, -1));
    };

    const handleRedo = () => {
        if (future.length === 0) return;
        const next = future[0];
        setPast(p => [...p, slide]);
        setSlide(next);
        setFuture(f => f.slice(1));
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const { id, created_at, ...cleanSlideData } = slide;
            const payload = {
                ...cleanSlideData,
                config: bgConfig
            };
            if (id) {
                const { error } = await supabase.from('hero_slides').update(payload).eq('id', id);
                if (error) throw error;
            } else {
                const { data, error } = await supabase.from('hero_slides').insert([payload]).select().single();
                if (error) throw error;
                if (data) {
                    setSlide(prev => ({ ...prev, id: data.id }));
                }
            }
            setToasts(prev => [...prev, {
                id: Date.now().toString(),
                message: 'Banner salvo com sucesso!',
                type: 'success'
            }]);
            setTimeout(() => {
                router.push('/carousel');
            }, 500);
        } catch (err) {
            console.error('Error saving slide:', err);
            setToasts(prev => [...prev, {
                id: Date.now().toString(),
                message: 'Erro ao salvar o banner no banco de dados.',
                type: 'error'
            }]);
        } finally {
            setSaving(false);
        }
    };

    const handleSelectTool = (toolId: string) => {
        setActiveTool(toolId);
        if (toolId === 'select') return;

        const newId = `el_${Date.now()}`;
        let newElement: BannerElement;

        const baseProps = {
            id: newId,
            x: 35 + (((slide.elements?.length || 0) * 4) % 30),
            y: 30 + (((slide.elements?.length || 0) * 4) % 30),
            zIndex: (slide.elements?.length || 0) + 1,
            opacity: 100
        };

        switch (toolId) {
            case 'rectangle':
                newElement = {
                    ...baseProps,
                    type: 'rectangle',
                    width: 25,
                    height: 35,
                    bgColor: '#ff6b00',
                    borderColor: '#ffffff',
                    borderWidth: 2,
                    borderRadius: 8
                };
                break;
            case 'ellipse':
                newElement = {
                    ...baseProps,
                    type: 'ellipse',
                    width: 20,
                    height: 35,
                    bgColor: '#007af5',
                    borderColor: '#ffffff',
                    borderWidth: 2
                };
                break;
            case 'line':
                newElement = {
                    ...baseProps,
                    type: 'line',
                    width: 30,
                    height: 10,
                    borderColor: '#ffffff',
                    borderWidth: 3
                };
                break;
            case 'arrow':
                newElement = {
                    ...baseProps,
                    type: 'arrow',
                    width: 30,
                    height: 15,
                    borderColor: '#ffffff',
                    borderWidth: 3
                };
                break;
            case 'polygon':
                newElement = {
                    ...baseProps,
                    type: 'polygon',
                    width: 20,
                    height: 35,
                    bgColor: '#10b981',
                    borderColor: '#ffffff',
                    borderWidth: 2
                };
                break;
            case 'star':
                newElement = {
                    ...baseProps,
                    type: 'star',
                    width: 20,
                    height: 35,
                    bgColor: '#eab308',
                    borderColor: '#ffffff',
                    borderWidth: 2
                };
                break;
            case 'pen':
                newElement = {
                    ...baseProps,
                    type: 'pen',
                    width: 25,
                    height: 30,
                    textColor: '#3b82f6',
                    borderWidth: 3,
                    text: 'M 10 80 Q 50 10 90 80'
                };
                break;
            case 'text':
            default:
                newElement = {
                    ...baseProps,
                    type: 'text',
                    width: 35,
                    height: 20,
                    text: 'Novo Texto',
                    fontSize: 22,
                    textColor: '#ffffff',
                    fontWeight: 700
                };
                break;
        }

        setPast(p => [...p, slide]);
        setFuture([]);

        setSlide(prev => ({
            ...prev,
            elements: [...(prev.elements || []), newElement]
        }));

        justSelectedTimeRef.current = Date.now();
        setSelectedElementId(newId);
        setActiveTool('select');
    };

    const handleInsertImage = (dataUrl: string) => {
        setPast(p => [...p, slide]);
        setFuture([]);
        const newId = `img_${Date.now()}`;
        const newElement: BannerElement = {
            id: newId,
            type: 'image',
            x: 35 + (((slide.elements?.length || 0) * 4) % 30),
            y: 30 + (((slide.elements?.length || 0) * 4) % 30),
            width: 25,
            height: 35,
            zIndex: (slide.elements?.length || 0) + 1,
            opacity: 100,
            src: dataUrl,
            originalSrc: dataUrl
        };
        setSlide(prev => ({
            ...prev,
            elements: [...(prev.elements || []), newElement]
        }));
        justSelectedTimeRef.current = Date.now();
        setSelectedElementId(newId);
    };

    const handleAddCouponFromTable = (couponElementPartial: Partial<BannerElement>) => {
        setPast(p => [...p, slide]);
        setFuture([]);
        const newId = `coupon_${Date.now()}`;
        const newElement: BannerElement = {
            id: newId,
            type: 'coupon',
            x: 35 + (((slide.elements?.length || 0) * 4) % 30),
            y: 30 + (((slide.elements?.length || 0) * 4) % 30),
            zIndex: (slide.elements?.length || 0) + 1,
            opacity: 100,
            ...couponElementPartial
        };
        setSlide(prev => ({
            ...prev,
            elements: [...(prev.elements || []), newElement]
        }));
        justSelectedTimeRef.current = Date.now();
        setSelectedElementId(newId);
    };

    const handleUpdateElement = (id: string, updated: Partial<BannerElement>) => {
        setSlide(prev => ({
            ...prev,
            elements: (prev.elements || []).map(el => el.id === id ? { ...el, ...updated } : el)
        }));
    };

    const handleDeleteElement = (id: string) => {
        setPast(p => [...p, slide]);
        setFuture([]);
        setSlide(prev => ({
            ...prev,
            elements: (prev.elements || []).filter(el => el.id !== id)
        }));
        if (selectedElementId === id) {
            setSelectedElementId(null);
        }
    };

    // Keyboard Delete Listener
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!selectedElementId) return;
            const target = e.target as HTMLElement | null;
            if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;

            if (e.key === 'Delete' || e.key === 'Backspace') {
                e.preventDefault();
                handleDeleteElement(selectedElementId);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selectedElementId]);

    // Mouse Drag to Move Element
    const handleElementMouseDown = (id: string, e: React.MouseEvent) => {
        if ((e.target as HTMLElement).closest('[data-resize-handle]')) return;
        e.stopPropagation();
        e.preventDefault();
        setSelectedElementId(id);

        const targetEl = (slide.elements || []).find(item => item.id === id);
        if (!targetEl || !canvasRef.current) return;

        const startX = e.clientX;
        const startY = e.clientY;
        const startElX = targetEl.x ?? 0;
        const startElY = targetEl.y ?? 0;
        const rect = canvasRef.current.getBoundingClientRect();
        // A plain click always has a pixel or two of natural hand jitter between
        // mousedown and mouseup. Without a threshold, that jitter alone was enough
        // to nudge the element's position mid-click, which could shift it out from
        // under the pointer and make the trailing click land on empty canvas —
        // instantly deselecting the element the user had just clicked.
        const DRAG_THRESHOLD_PX = 4;
        let dragStarted = false;

        const handleMouseMove = (moveEvent: MouseEvent) => {
            if (moveEvent.buttons === 0) {
                handleMouseUp();
                return;
            }
            if (!canvasRef.current) return;
            const deltaX = moveEvent.clientX - startX;
            const deltaY = moveEvent.clientY - startY;

            if (!dragStarted) {
                if (Math.abs(deltaX) < DRAG_THRESHOLD_PX && Math.abs(deltaY) < DRAG_THRESHOLD_PX) {
                    return;
                }
                dragStarted = true;
            }

            const deltaXPercent = (deltaX / rect.width) * 100;
            const deltaYPercent = (deltaY / rect.height) * 100;

            const newX = Math.round(Math.min(95, Math.max(-10, startElX + deltaXPercent)));
            const newY = Math.round(Math.min(95, Math.max(-10, startElY + deltaYPercent)));

            handleUpdateElement(id, { x: newX, y: newY });
        };

        const handleMouseUp = () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
    };

    // Mouse Drag on Corner Handles to Resize Element
    const handleCornerResizeMouseDown = (id: string, corner: 'nw' | 'ne' | 'sw' | 'se', e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();

        const targetEl = (slide.elements || []).find(item => item.id === id);
        if (!targetEl || !canvasRef.current) return;

        const startX = e.clientX;
        const startY = e.clientY;
        const startW = targetEl.width || (targetEl.type === 'coupon' ? 22 : 15);
        const startH = targetEl.height || (targetEl.type === 'coupon' ? 18 : 15);
        const startElX = targetEl.x ?? 0;
        const startElY = targetEl.y ?? 0;
        const startFontSize = targetEl.fontSize || 24;
        const startValSize = targetEl.couponValSize ?? 22;
        const startMinSize = targetEl.couponMinSize ?? 11;
        const startCodeSize = targetEl.couponCodeSize ?? 10;
        const startBorderWidth = targetEl.borderWidth ?? 1.5;
        const startPadding = targetEl.padding ?? 12;
        const startBorderRadius = targetEl.borderRadius ?? 16;
        const rect = canvasRef.current.getBoundingClientRect();

        const handleMouseUp = () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };

        const handleMouseMove = (moveEvent: MouseEvent) => {
            if (moveEvent.buttons === 0) {
                handleMouseUp();
                return;
            }
            if (!canvasRef.current) return;
            const deltaXPercent = ((moveEvent.clientX - startX) / rect.width) * 100;
            const deltaYPercent = ((moveEvent.clientY - startY) / rect.height) * 100;

            let newW = startW;
            let newH = startH;
            let newX = startElX;
            let newY = startElY;

            if (corner.includes('e')) {
                newW = Math.max(3, startW + deltaXPercent);
            }
            if (corner.includes('w')) {
                newW = Math.max(3, startW - deltaXPercent);
                newX = startElX + (startW - newW);
            }
            if (corner.includes('s')) {
                newH = Math.max(3, startH + deltaYPercent);
            }
            if (corner.includes('n')) {
                newH = Math.max(3, startH - deltaYPercent);
                newY = startElY + (startH - newH);
            }

            const updated: Partial<BannerElement> = {
                width: Math.round(newW),
                height: Math.round(newH),
                x: Math.round(newX),
                y: Math.round(newY)
            };

            if (isScaleMode) {
                const scaleRatio = newW / startW;
                if (targetEl.type === 'text') {
                    updated.fontSize = Math.max(8, Math.round(startFontSize * scaleRatio));
                } else if (targetEl.type === 'coupon') {
                    updated.couponValSize = Math.max(10, Math.round(startValSize * scaleRatio));
                    updated.couponMinSize = Math.max(8, Math.round(startMinSize * scaleRatio));
                    updated.couponCodeSize = Math.max(7, Math.round(startCodeSize * scaleRatio));
                    updated.borderWidth = Math.max(1, Math.round(startBorderWidth * scaleRatio * 10) / 10);
                    updated.padding = Math.max(4, Math.round(startPadding * scaleRatio));
                    updated.borderRadius = Math.max(0, Math.round(startBorderRadius * scaleRatio));
                }
            }

            handleUpdateElement(id, updated);
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
    };

    // Mouse Drag on Rotation Handle to Rotate Element
    const handleRotateMouseDown = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();

        const targetEl = (slide.elements || []).find(item => item.id === id);
        if (!targetEl || !canvasRef.current) return;

        const rect = canvasRef.current.getBoundingClientRect();
        const elCenterX = rect.left + ((targetEl.x + (targetEl.width || 15) / 2) / 100) * rect.width;
        const elCenterY = rect.top + ((targetEl.y + (targetEl.height || 15) / 2) / 100) * rect.height;

        const handleMouseUp = () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };

        const handleMouseMove = (moveEvent: MouseEvent) => {
            if (moveEvent.buttons === 0) {
                handleMouseUp();
                return;
            }
            const radians = Math.atan2(moveEvent.clientX - elCenterX, -(moveEvent.clientY - elCenterY));
            let degrees = Math.round(radians * (180 / Math.PI));
            if (degrees < 0) degrees += 360;

            handleUpdateElement(id, { rotation: degrees });
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
    };

    // Calculate Dynamic Canvas Style & Background
    const getCanvasStyle = (): React.CSSProperties => {
        const { type, solidColor, solidOpacity, gradientType, gradientAngle, gradientStops, effects } = bgConfig;

        let backgroundStyle: React.CSSProperties = {};

        if (type === 'solid') {
            backgroundStyle = {
                backgroundColor: solidColor,
                opacity: solidOpacity / 100
            };
        } else if (type === 'gradient') {
            const stopsStr = gradientStops.map(s => `${s.color} ${s.position}%`).join(', ');
            const gType = gradientType || 'linear';
            if (gType === 'radial') {
                backgroundStyle = { background: `radial-gradient(circle at center, ${stopsStr})` };
            } else if (gType === 'conic') {
                backgroundStyle = { background: `conic-gradient(from ${gradientAngle}deg at 50% 50%, ${stopsStr})` };
            } else {
                backgroundStyle = { background: `linear-gradient(${gradientAngle}deg, ${stopsStr})` };
            }
        } else if (type === 'pattern') {
            const sz = bgConfig.patternSize || 24;
            const op = (bgConfig.patternOpacity || 30) / 100;
            const hex = bgConfig.patternColor || '#ffffff';

            let patternImg = '';
            if (bgConfig.patternType === 'dots') {
                patternImg = `radial-gradient(${hex} 1.5px, transparent 1.5px)`;
            } else if (bgConfig.patternType === 'lines') {
                patternImg = `repeating-linear-gradient(45deg, ${hex}, ${hex} 2px, transparent 2px, transparent ${Math.max(6, sz / 2)}px)`;
            } else if (bgConfig.patternType === 'checker') {
                patternImg = `repeating-conic-gradient(${hex} 0% 25%, transparent 0% 50%)`;
            } else if (bgConfig.patternType === 'geometric') {
                patternImg = `radial-gradient(${hex} 2px, transparent 2px), linear-gradient(to right, ${hex} 1px, transparent 1px)`;
            } else if (bgConfig.patternType === 'waves') {
                patternImg = `repeating-radial-gradient(circle at 0 0, transparent 0, ${hex} 4px, transparent 8px)`;
            } else if (bgConfig.patternType === 'hexagon') {
                patternImg = `radial-gradient(circle, ${hex} 25%, transparent 26%), radial-gradient(circle, ${hex} 25%, transparent 26%)`;
            } else if (bgConfig.patternType === 'noise') {
                patternImg = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`;
            } else {
                // grid default
                patternImg = `linear-gradient(to right, ${hex} 1px, transparent 1px), linear-gradient(to bottom, ${hex} 1px, transparent 1px)`;
            }

            backgroundStyle = {
                backgroundColor: '#151515',
                backgroundImage: patternImg,
                backgroundSize: `${sz}px ${sz}px`,
                opacity: op
            };
        } else {
            backgroundStyle = { backgroundColor: '#131315' };
        }

        const filterStr = `brightness(${effects.brightness}%) contrast(${effects.contrast}%) saturate(${effects.saturation}%) blur(${effects.blur}px)`;

        return {
            ...backgroundStyle,
            filter: filterStr,
            transition: 'all 0.2s ease-out'
        };
    };

    // Calculate Viewport Container Width
    const getCanvasWidth = () => {
        if (bgConfig.activeBreakpoint === 'tablet') return '768px';
        if (bgConfig.activeBreakpoint === 'mobile') return '375px';
        return '100%';
    };

    const isElementSelected = Boolean(selectedElementId && (slide.elements || []).some(el => el.id === selectedElementId));
    const isSidebarOpen = isElementSelected || activeTab === 'beneficios';

    const baseWidth = bgConfig.activeBreakpoint === 'mobile' ? 375 : 900;
    const scaleFactor = Math.max(0.35, canvasWidth / baseWidth);

    const getCanvasHeight = () => {
        if (bgConfig.activeBreakpoint === 'tablet') return '260px';
        if (bgConfig.activeBreakpoint === 'mobile') return '468px';
        return 'auto';
    };

    return (
        <AppLayout noScroll title="Carrossel Inicial & Agendamento">
            <div style={{
                display: 'grid',
                gridTemplateColumns: isSidebarOpen ? '1fr 270px' : '1fr 0px',
                transition: 'grid-template-columns 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                height: '100%',
                overflow: 'hidden',
                boxSizing: 'border-box',
                gap: 0
            }}>
                {/* Main Workspace Left Column */}
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    padding: '12px 16px',
                    gap: '12px',
                    overflowY: 'auto',
                    position: 'relative'
                }}>
                    {/* Top Canvas Preview Container */}
                    <div style={{
                        width: '100%',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        flexShrink: 0
                    }}>
                        <div
                            ref={canvasRef}
                            onClick={(e) => {
                                if (Date.now() - justSelectedTimeRef.current < 500) {
                                    return;
                                }
                                const target = e.target as HTMLElement;
                                if (!target.closest('[data-canvas-element="true"]') && !target.closest('[data-resize-handle="true"]')) {
                                    setSelectedElementId(null);
                                }
                            }}
                            style={{
                                width: getCanvasWidth(),
                                maxWidth: '100%',
                                aspectRatio: bgConfig.activeBreakpoint === 'mobile' ? '4 / 5' : (bgConfig.activeBreakpoint === 'tablet' ? '16 / 4.5' : '16 / 3.5'),
                                borderRadius: '12px',
                                border: 'none',
                                position: 'relative',
                                overflow: 'hidden',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.4)',
                                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                ...getCanvasStyle()
                            }}
                        >
                            {/* Floating Scale Mode Badge (K key) */}
                            {isScaleMode && (
                                <div style={{
                                    position: 'absolute',
                                    top: 12,
                                    left: 12,
                                    zIndex: 90,
                                    backgroundColor: '#007af5',
                                    color: '#ffffff',
                                    fontSize: '11px',
                                    fontWeight: 600,
                                    padding: '5px 12px',
                                    borderRadius: '20px',
                                    boxShadow: '0 4px 16px rgba(0, 122, 245, 0.45)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    pointerEvents: 'none'
                                }}>
                                    <Scale size={13} /> Modo Escala Ativo (Fonte & Conteúdo) — Pressione K para desativar
                                </div>
                            )}

                            {/* Image background if image type */}
                            {bgConfig.type === 'image' && bgConfig.imageUrl && (
                                <div style={{
                                    position: 'absolute',
                                    inset: 0,
                                    overflow: 'hidden',
                                    zIndex: 0
                                }}>
                                    <div style={{
                                        position: 'absolute',
                                        inset: 0,
                                        backgroundImage: `url(${bgConfig.imageUrl})`,
                                        backgroundSize: bgConfig.imageFit === 'repeat' ? 'auto' : (bgConfig.imageFit || 'cover'),
                                        backgroundRepeat: bgConfig.imageFit === 'repeat' ? 'repeat' : 'no-repeat',
                                        backgroundPosition: 'center',
                                        transform: `scale(${(bgConfig.imageScale || 100) / 100})`,
                                        filter: bgConfig.imageBlur ? `blur(${bgConfig.imageBlur}px)` : 'none',
                                        transition: 'transform 0.15s ease, filter 0.15s ease'
                                    }} />

                                    {/* Dark Overlay Layer */}
                                    {bgConfig.imageOverlay > 0 && (
                                        <div style={{
                                            position: 'absolute',
                                            inset: 0,
                                            backgroundColor: '#000000',
                                            opacity: (bgConfig.imageOverlay || 0) / 100,
                                            pointerEvents: 'none',
                                            zIndex: 1
                                        }} />
                                    )}
                                </div>
                            )}

                            {/* Video background if video type */}
                            {bgConfig.type === 'video' && bgConfig.videoUrl && (
                                <div style={{
                                    position: 'absolute',
                                    inset: 0,
                                    overflow: 'hidden',
                                    zIndex: 0
                                }}>
                                    <video
                                        src={bgConfig.videoUrl}
                                        autoPlay={bgConfig.videoAutoplay}
                                        loop={bgConfig.videoLoop}
                                        muted={bgConfig.videoMute}
                                        style={{
                                            position: 'absolute',
                                            inset: 0,
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'cover'
                                        }}
                                    />
                                    {/* Video Dark Overlay Layer */}
                                    {bgConfig.videoOverlay > 0 && (
                                        <div style={{
                                            position: 'absolute',
                                            inset: 0,
                                            backgroundColor: '#000000',
                                            opacity: (bgConfig.videoOverlay || 0) / 100,
                                            pointerEvents: 'none',
                                            zIndex: 1
                                        }} />
                                    )}
                                </div>
                            )}

                            {/* Vignette Overlay Layer */}
                            {bgConfig.effects?.vignette > 0 && (
                                <div style={{
                                    position: 'absolute',
                                    inset: 0,
                                    pointerEvents: 'none',
                                    zIndex: 1,
                                    background: `radial-gradient(ellipse at center, transparent 30%, rgba(0, 0, 0, ${(bgConfig.effects.vignette / 100) * 0.95}) 100%)`
                                }} />
                            )}

                            {/* Grain / Noise Overlay Layer */}
                            {bgConfig.effects?.grain > 0 && (
                                <div style={{
                                    position: 'absolute',
                                    inset: 0,
                                    pointerEvents: 'none',
                                    zIndex: 1,
                                    opacity: (bgConfig.effects.grain / 100) * 0.75,
                                    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
                                    backgroundRepeat: 'repeat',
                                    mixBlendMode: 'overlay'
                                }} />
                            )}

                            {/* Canvas Elements Layer */}
                            {(slide.elements || []).map((el) => {
                                const isSelected = selectedElementId === el.id;
                                const zIndex = 10 + (el.zIndex ?? 0);
                                return (
                                    <div
                                        key={el.id}
                                        data-canvas-element="true"
                                        data-element-id={el.id}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            justSelectedTimeRef.current = Date.now();
                                            setSelectedElementId(el.id);
                                        }}
                                        onMouseDown={(e) => {
                                            e.stopPropagation();
                                            justSelectedTimeRef.current = Date.now();
                                            setSelectedElementId(el.id);
                                            handleElementMouseDown(el.id, e);
                                        }}
                                        style={{
                                            position: 'absolute',
                                            left: `${el.x}%`,
                                            top: `${el.y}%`,
                                            width: `${el.width || (el.type === 'coupon' ? 26 : 15)}%`,
                                            height: `${el.height || (el.type === 'coupon' ? 54 : 15)}%`,
                                            minWidth: '0px',
                                            minHeight: '0px',
                                            transform: `rotate(${el.rotation || 0}deg) scaleX(${el.flipH ? -1 : 1}) scaleY(${el.flipV ? -1 : 1})`,
                                            opacity: (el.opacity ?? 100) / 100,
                                            zIndex,
                                            cursor: 'grab',
                                            userSelect: 'none',
                                            boxSizing: 'border-box',
                                            outline: isSelected ? '2px solid #007af5' : '1px dashed transparent',
                                            outlineOffset: '2px',
                                            borderRadius: `${el.borderRadius ?? 0}px`
                                        }}
                                    >
                                        {el.type === 'rectangle' && (
                                            <div style={{ width: '100%', height: '100%', backgroundColor: el.bgColor || '#ff6b00', border: `${el.borderWidth ?? 2}px solid ${el.borderColor || '#ffffff'}`, borderRadius: `${el.borderRadius ?? 0}px` }} />
                                        )}
                                        {el.type === 'ellipse' && (
                                            <div style={{ width: '100%', height: '100%', backgroundColor: el.bgColor || '#007af5', border: `${el.borderWidth ?? 2}px solid ${el.borderColor || '#ffffff'}`, borderRadius: '50%' }} />
                                        )}
                                        {el.type === 'line' && (
                                            <svg width="100%" height="100%" style={{ overflow: 'visible' }}>
                                                <line x1="0" y1="50%" x2="100%" y2="50%" stroke={el.borderColor || '#ffffff'} strokeWidth={el.borderWidth ?? 3} />
                                            </svg>
                                        )}
                                        {el.type === 'arrow' && (
                                            <svg width="100%" height="100%" style={{ overflow: 'visible' }}>
                                                <defs>
                                                    <marker id={`arr_${el.id}`} markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                                                        <polygon points="0 0, 10 3.5, 0 7" fill={el.borderColor || '#ffffff'} />
                                                    </marker>
                                                </defs>
                                                <line x1="0" y1="50%" x2="90%" y2="50%" stroke={el.borderColor || '#ffffff'} strokeWidth={el.borderWidth ?? 3} markerEnd={`url(#arr_${el.id})`} />
                                            </svg>
                                        )}
                                        {el.type === 'polygon' && (
                                            <svg viewBox="0 0 100 100" width="100%" height="100%">
                                                <polygon points="50,5 95,95 5,95" fill={el.bgColor || '#10b981'} stroke={el.borderColor || '#ffffff'} strokeWidth={el.borderWidth ?? 2} />
                                            </svg>
                                        )}
                                        {el.type === 'star' && (
                                            <svg viewBox="0 0 24 24" width="100%" height="100%">
                                                <polygon points="12,2 15,9 22,9 16,14 18,21 12,17 6,21 8,14 2,9 9,9" fill={el.bgColor || '#eab308'} stroke={el.borderColor || '#ffffff'} strokeWidth={el.borderWidth ?? 1} />
                                            </svg>
                                        )}
                                        {el.type === 'pen' && (
                                            <svg viewBox="0 0 100 100" width="100%" height="100%">
                                                <path d={el.text || "M 10 80 Q 50 10 90 80"} fill="none" stroke={el.textColor || '#3b82f6'} strokeWidth={el.borderWidth ?? 3} strokeLinecap="round" />
                                            </svg>
                                        )}
                                        {el.type === 'image' && el.src && (
                                            <div style={{ width: '100%', height: '100%', borderRadius: `${el.borderRadius ?? 0}px`, overflow: 'hidden' }}>
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img src={el.src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} draggable={false} />
                                            </div>
                                        )}
                                        {el.type === 'text' && (
                                            editingTextId === el.id ? (
                                                <textarea
                                                    autoFocus
                                                    value={el.text || ''}
                                                    onChange={(e) => handleUpdateElement(el.id, { text: e.target.value })}
                                                    onBlur={() => setEditingTextId(null)}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Escape' || (e.key === 'Enter' && e.ctrlKey)) {
                                                            setEditingTextId(null);
                                                        }
                                                    }}
                                                    style={{
                                                        width: '100%',
                                                        height: '100%',
                                                        fontFamily: el.fontFamily || 'Inter, sans-serif',
                                                        fontSize: `${Math.max(8, Math.round((el.fontSize || 24) * scaleFactor))}px`,
                                                        fontWeight: el.fontWeight || 600,
                                                        fontStyle: el.fontStyle || 'normal',
                                                        textDecoration: el.textDecoration || 'none',
                                                        textTransform: el.textTransform || 'none',
                                                        textAlign: el.textAlign || 'left',
                                                        color: el.textColor || '#ffffff',
                                                        letterSpacing: el.letterSpacing ? `${el.letterSpacing}px` : 'normal',
                                                        lineHeight: el.lineHeight || 1.2,
                                                        backgroundColor: 'rgba(0, 0, 0, 0.4)',
                                                        border: '1px dashed #007af5',
                                                        borderRadius: `${el.borderRadius ?? 4}px`,
                                                        padding: el.textBgPadding ? `${el.textBgPadding}px` : '2px',
                                                        outline: 'none',
                                                        resize: 'none',
                                                        boxSizing: 'border-box'
                                                    }}
                                                />
                                            ) : (
                                                <div
                                                    onDoubleClick={(e) => {
                                                        e.stopPropagation();
                                                        setEditingTextId(el.id);
                                                    }}
                                                    style={{
                                                        width: '100%',
                                                        height: '100%',
                                                        fontFamily: el.fontFamily || 'Inter, sans-serif',
                                                        fontSize: `${Math.max(8, Math.round((el.fontSize || 24) * scaleFactor))}px`,
                                                        fontWeight: el.fontWeight || 600,
                                                        fontStyle: el.fontStyle || 'normal',
                                                        textDecoration: el.textDecoration || 'none',
                                                        textTransform: el.textTransform || 'none',
                                                        textAlign: el.textAlign || 'left',
                                                        color: el.textColor || '#ffffff',
                                                        letterSpacing: el.letterSpacing ? `${el.letterSpacing}px` : 'normal',
                                                        lineHeight: el.lineHeight || 1.2,
                                                        backgroundColor: el.textBgColor || 'transparent',
                                                        padding: el.textBgPadding ? `${el.textBgPadding}px` : '0px',
                                                        borderRadius: `${el.borderRadius ?? 0}px`,
                                                        WebkitTextStroke: el.textStrokeWidth ? `${el.textStrokeWidth}px ${el.textStrokeColor || '#000000'}` : 'none',
                                                        boxSizing: 'border-box',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: el.textAlign === 'center' ? 'center' : (el.textAlign === 'right' ? 'flex-end' : 'flex-start'),
                                                        wordBreak: 'break-word',
                                                        whiteSpace: 'pre-wrap'
                                                    }}
                                                >
                                                    {el.text || 'Novo Texto'}
                                                </div>
                                            )
                                        )}

                                        {el.type === 'coupon' && (
                                            <div style={{
                                                width: '100%',
                                                height: '100%',
                                                backgroundColor: hexToRgba(el.bgColor || '#ffffff', el.bgOpacity !== undefined ? el.bgOpacity : 95),
                                                backdropFilter: (el.backdropBlur ?? 8) > 0 ? `blur(${el.backdropBlur ?? 8}px)` : 'none',
                                                WebkitBackdropFilter: (el.backdropBlur ?? 8) > 0 ? `blur(${el.backdropBlur ?? 8}px)` : 'none',
                                                color: el.textColor || '#111827',
                                                padding: `${Math.max(4, Math.round((el.padding ?? 10) * scaleFactor))}px`,
                                                borderRadius: `${el.borderRadius ?? 14}px`,
                                                border: (el.borderStyle ?? 'solid') === 'dashed'
                                                    ? `${el.borderWidth ?? 1.5}px dashed ${hexToRgba(el.borderColor || '#ff6b00', el.borderOpacity ?? 100)}`
                                                    : ((el.borderStyle ?? 'solid') === 'glow'
                                                        ? `${el.borderWidth ?? 2}px solid ${el.borderColor || '#ff6b00'}`
                                                        : ((el.borderStyle ?? 'solid') === 'none' ? 'none' : `${el.borderWidth ?? 1.5}px solid ${hexToRgba(el.borderColor || '#ff6b00', el.borderOpacity ?? 100)}`)),
                                                boxShadow: (el.borderStyle ?? 'solid') === 'glow' ? `0 0 20px ${hexToRgba(el.borderColor || '#ff6b00', 85)}, 0 8px 24px rgba(0, 0, 0, 0.2)` : '0 8px 24px rgba(0, 0, 0, 0.15)',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                textAlign: 'center',
                                                position: 'relative',
                                                fontFamily: el.fontFamily ? `${el.fontFamily}, sans-serif` : 'inherit',
                                                textTransform: (el.textTransform || 'none') as any,
                                                boxSizing: 'border-box'
                                            }}>
                                                {(el.grainIntensity ?? 0) > 0 && (
                                                    <div style={{
                                                        position: 'absolute',
                                                        inset: 0,
                                                        borderRadius: 'inherit',
                                                        opacity: (el.grainIntensity ?? 0) / 100,
                                                        pointerEvents: 'none',
                                                        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.25'/%3E%3C/svg%3E")`
                                                    }} />
                                                )}
                                                <div style={{ fontFamily: el.fontFamily ? `${el.fontFamily}, sans-serif` : 'inherit', fontSize: `${Math.max(10, Math.round((el.couponValSize ?? 18) * scaleFactor))}px`, fontWeight: el.fontWeight ?? 700, letterSpacing: '-0.03em', lineHeight: 1, whiteSpace: 'nowrap' }}>
                                                    {el.val || '20% OFF'}
                                                </div>
                                                <div style={{ fontFamily: el.fontFamily ? `${el.fontFamily}, sans-serif` : 'inherit', fontSize: `${Math.max(8, Math.round((el.couponMinSize ?? 10) * scaleFactor))}px`, fontWeight: 500, opacity: 0.85, marginTop: '2px', whiteSpace: 'nowrap' }}>
                                                    {el.min || 'Kits Presente'}
                                                </div>
                                                <div style={{
                                                    fontSize: `${Math.max(7, Math.round((el.couponCodeSize ?? 9) * scaleFactor))}px`,
                                                    fontWeight: 700,
                                                    fontFamily: 'monospace',
                                                    padding: `${Math.max(2, Math.round(2.5 * scaleFactor))}px ${Math.max(4, Math.round(7 * scaleFactor))}px`,
                                                    backgroundColor: 'rgba(0, 0, 0, 0.08)',
                                                    borderRadius: '6px',
                                                    marginTop: '5px',
                                                    letterSpacing: '0.08em',
                                                    whiteSpace: 'nowrap',
                                                    border: '1px solid rgba(0, 0, 0, 0.1)'
                                                }}>
                                                    CUPOM: {el.code || 'CUPOM'}
                                                </div>
                                            </div>
                                        )}

                                        {/* Selection Handles (Rotation & 4 Corners) */}
                                        {isSelected && (
                                            <>
                                                {/* Stem line & Top Center Circular Rotation Handle */}
                                                <div style={{ position: 'absolute', top: -16, left: '50%', width: 1.5, height: 14, backgroundColor: '#007af5', transform: 'translateX(-50%)', pointerEvents: 'none', zIndex: 99 }} />
                                                <div
                                                    data-resize-handle="true"
                                                    onMouseDown={(e) => handleRotateMouseDown(el.id, e)}
                                                    style={{
                                                        position: 'absolute',
                                                        top: -24,
                                                        left: '50%',
                                                        transform: 'translateX(-50%)',
                                                        width: 12,
                                                        height: 12,
                                                        background: '#007af5',
                                                        border: '2px solid #ffffff',
                                                        borderRadius: '50%',
                                                        cursor: 'grab',
                                                        zIndex: 100
                                                    }}
                                                    title="Rotacionar Forma"
                                                />

                                                {/* 4 Corner Resize Handles */}
                                                <div data-resize-handle="true" onMouseDown={(e) => handleCornerResizeMouseDown(el.id, 'nw', e)} style={{ position: 'absolute', top: -5, left: -5, width: 10, height: 10, background: isScaleMode ? '#00d2ff' : '#007af5', border: '1.5px solid #ffffff', borderRadius: isScaleMode ? '50%' : '2px', cursor: 'nwse-resize', zIndex: 100 }} title={isScaleMode ? "Escalar Conteúdo (Modo Escala K)" : "Redimensionar"} />
                                                <div data-resize-handle="true" onMouseDown={(e) => handleCornerResizeMouseDown(el.id, 'ne', e)} style={{ position: 'absolute', top: -5, right: -5, width: 10, height: 10, background: isScaleMode ? '#00d2ff' : '#007af5', border: '1.5px solid #ffffff', borderRadius: isScaleMode ? '50%' : '2px', cursor: 'nesw-resize', zIndex: 100 }} title={isScaleMode ? "Escalar Conteúdo (Modo Escala K)" : "Redimensionar"} />
                                                <div data-resize-handle="true" onMouseDown={(e) => handleCornerResizeMouseDown(el.id, 'sw', e)} style={{ position: 'absolute', bottom: -5, left: -5, width: 10, height: 10, background: isScaleMode ? '#00d2ff' : '#007af5', border: '1.5px solid #ffffff', borderRadius: isScaleMode ? '50%' : '2px', cursor: 'nesw-resize', zIndex: 100 }} title={isScaleMode ? "Escalar Conteúdo (Modo Escala K)" : "Redimensionar"} />
                                                <div data-resize-handle="true" onMouseDown={(e) => handleCornerResizeMouseDown(el.id, 'se', e)} style={{ position: 'absolute', bottom: -5, right: -5, width: 10, height: 10, background: isScaleMode ? '#00d2ff' : '#007af5', border: '1.5px solid #ffffff', borderRadius: isScaleMode ? '50%' : '2px', cursor: 'nwse-resize', zIndex: 100 }} title={isScaleMode ? "Escalar Conteúdo (Modo Escala K)" : "Redimensionar"} />
                                            </>
                                        )}
                                    </div>
                                );
                            })}

                            {/* Bottom Benefits Bar Preview Overlay */}
                            {(bgConfig.benefitsBar?.enabled ?? true) && (
                                <div style={{
                                    position: 'absolute',
                                    bottom: 0,
                                    left: 0,
                                    right: 0,
                                    zIndex: 20,
                                    backgroundColor: hexToRgba(bgConfig.benefitsBar?.bgColor || '#111114', bgConfig.benefitsBar?.bgOpacity ?? 90),
                                    backdropFilter: (bgConfig.benefitsBar?.backdropBlur ?? 8) > 0 ? `blur(${bgConfig.benefitsBar?.backdropBlur ?? 8}px)` : 'none',
                                    WebkitBackdropFilter: (bgConfig.benefitsBar?.backdropBlur ?? 8) > 0 ? `blur(${bgConfig.benefitsBar?.backdropBlur ?? 8}px)` : 'none',
                                    borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                                    padding: '6px 12px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-around',
                                    gap: '8px',
                                    fontFamily: bgConfig.benefitsBar?.fontFamily ? `${bgConfig.benefitsBar.fontFamily}, sans-serif` : 'Inter, sans-serif',
                                    color: bgConfig.benefitsBar?.textColor || '#ffffff',
                                    fontSize: `${Math.max(6, Math.round((bgConfig.benefitsBar?.fontSize ?? 8) * scaleFactor))}px`,
                                    fontWeight: bgConfig.benefitsBar?.fontWeight || 500,
                                    textTransform: (bgConfig.benefitsBar?.textTransform || 'none') as any,
                                    boxSizing: 'border-box',
                                    overflow: 'hidden'
                                }}>
                                    {(bgConfig.benefitsBar?.grainIntensity ?? 0) > 0 && (
                                        <div style={{
                                            position: 'absolute',
                                            inset: 0,
                                            opacity: (bgConfig.benefitsBar?.grainIntensity ?? 0) / 100,
                                            pointerEvents: 'none',
                                            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.25'/%3E%3C/svg%3E")`
                                        }} />
                                    )}
                                    {((bgConfig.benefitsBar?.items && bgConfig.benefitsBar.items.length > 0) ? bgConfig.benefitsBar.items : DEFAULT_BENEFITS_BAR_CONFIG.items)
                                        .filter(item => item.enabled)
                                        .map(item => (
                                            <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap' }}>
                                                <BenefitIcon name={item.icon} size={Math.max(10, Math.round(14 * scaleFactor))} color={bgConfig.benefitsBar?.iconColor || '#ff6b00'} />
                                                <span>{item.text}</span>
                                            </div>
                                        ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Under-canvas Toolbar Row */}
                    <div style={{
                        position: 'relative',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                        paddingBottom: '6px',
                        margin: '0 8px',
                        flexShrink: 0
                    }}>
                        <FigmaTabHeader activeTab={activeTab} onChangeTab={setActiveTab} />
                        <FigmaFloatingToolbar
                            activeTool={activeTool}
                            onSelectTool={handleSelectTool}
                            onInsertImage={handleInsertImage}
                            onUndo={handleUndo}
                            onRedo={handleRedo}
                            canUndo={past.length > 0}
                            canRedo={future.length > 0}
                            activeBreakpoint={bgConfig.activeBreakpoint || 'desktop'}
                            onChangeBreakpoint={(bp) => setBgConfig(prev => ({ ...prev, activeBreakpoint: bp }))}
                            isScaleMode={isScaleMode}
                            onToggleScaleMode={() => setIsScaleMode(prev => !prev)}
                        />
                    </div>

                    {/* Active Tab Panel Content */}
                    {activeTab === 'fundo' && (
                        <div style={{ padding: '0 8px' }}>
                            <FigmaBackgroundTab
                                config={bgConfig}
                                onChangeConfig={setBgConfig}
                            />
                        </div>
                    )}

                    {activeTab === 'cupons' && (
                        <div style={{ padding: '0 8px' }}>
                            <FigmaCouponsTable
                                onAddCouponToBanner={handleAddCouponFromTable}
                            />
                        </div>
                    )}

                    {activeTab === 'beneficios' && (
                        <div style={{ padding: '0 8px' }}>
                            <FigmaBenefitsTable
                                config={bgConfig.benefitsBar}
                                onChangeConfig={(newBenefitsConfig) => setBgConfig(prev => ({ ...prev, benefitsBar: newBenefitsConfig }))}
                            />
                        </div>
                    )}

                    {activeTab === 'agendamento' && (
                        <div style={{ padding: '0 8px' }}>
                            <FigmaScheduleTab
                                slide={slide}
                                onChangeSlide={(updated) => setSlide(prev => ({ ...prev, ...updated }))}
                            />
                        </div>
                    )}
                </div>

                {/* Right Sidebar Panel */}
                <div style={{
                    width: '270px',
                    height: '100%',
                    overflow: 'hidden',
                    transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    transform: isSidebarOpen ? 'translateX(0)' : 'translateX(100%)',
                    opacity: isSidebarOpen ? 1 : 0,
                    pointerEvents: isSidebarOpen ? 'auto' : 'none'
                }}>
                    <FigmaSidebarPanel
                        slide={slide}
                        selectedElementId={selectedElementId}
                        onUpdateElement={handleUpdateElement}
                        activeTab={activeTab}
                        benefitsConfig={bgConfig.benefitsBar}
                        onChangeBenefitsConfig={(newBenefitsConfig) => setBgConfig(prev => ({ ...prev, benefitsBar: newBenefitsConfig }))}
                    />
                </div>
            </div>

            {/* Portal Footer */}
            {mounted && typeof document !== 'undefined' && document.getElementById('app-footer-container') ? createPortal(
                <FigmaEditorFooter
                    onUndo={handleUndo}
                    onRedo={handleRedo}
                    canUndo={past.length > 0}
                    canRedo={future.length > 0}
                    onSave={handleSave}
                    saving={saving}
                />,
                document.getElementById('app-footer-container')!
            ) : null}

            {/* Toast Notifications */}
            <ToastContainer toasts={toasts} onClose={(id) => setToasts(prev => prev.filter(t => t.id !== id))} />
        </AppLayout>
    );
}
