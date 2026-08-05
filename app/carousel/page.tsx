"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { AppLayout } from '@/components/layout/AppLayout';
import { CustomDropdown } from '@/components/ui/CustomDropdown';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { DatePicker } from '@/components/ui/DatePicker';
import { Plus, Trash2, Calendar, Check, X, Sparkles, Heart, Zap, ShoppingBag, Eye, Edit2, Image as ImageIcon } from 'lucide-react';
import { BannerCardPreview } from '@/components/carousel/BannerCardPreview';
import { BannerElement } from '@/lib/types/bannerEditor';
import { BackgroundConfig } from '@/components/carousel/editor/background/types';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { ToastContainer, ToastMessage } from '@/components/ui/Toast';

interface HeroSlide {
    id?: number;
    theme: string;
    title: string;
    subtitle: string;
    description: string;
    icon_name: string;
    image_url?: string;
    coupons: { val: string; min: string; code: string; }[];
    cta?: string;
    start_date?: string;
    end_date?: string;
    is_active: boolean;
    display_order: number;
    elements?: BannerElement[];
    config?: Partial<BackgroundConfig>;
}

export default function CarouselManagementPage() {
    const router = useRouter();
    const [slides, setSlides] = useState<HeroSlide[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingSlide, setEditingSlide] = useState<Partial<HeroSlide>>({
        theme: 'brand-dark',
        title: '',
        subtitle: '',
        description: '',
        icon_name: 'Sparkles',
        coupons: [],
        is_active: true,
        display_order: 0
    });

    const [couponInput, setCouponInput] = useState({ val: '', min: '', code: '' });

    const [toasts, setToasts] = useState<ToastMessage[]>([]);
    const showToast = (message: string, type: ToastMessage['type'] = 'success') => {
        setToasts(prev => [...prev, { id: Date.now().toString(), message, type }]);
    };
    const [confirmState, setConfirmState] = useState<{ isOpen: boolean; title: string; message: string; onConfirm: () => void }>({
        isOpen: false, title: '', message: '', onConfirm: () => {}
    });

    const fetchSlides = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('hero_slides')
                .select('*')
                .order('display_order', { ascending: true });
            if (!error && data) {
                setSlides(data);
            }
        } catch (err) {
            console.error("Error loading slides:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSlides();
    }, []);

    const toggleActive = async (id: number, currentStatus: boolean) => {
        try {
            const { error } = await supabase
                .from('hero_slides')
                .update({ is_active: !currentStatus })
                .eq('id', id);
            if (!error) {
                setSlides(slides.map(s => s.id === id ? { ...s, is_active: !currentStatus } : s));
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleDelete = (id: number) => {
        setConfirmState({
            isOpen: true,
            title: 'Excluir Banner',
            message: 'Deseja realmente remover este banner do carrossel?',
            onConfirm: async () => {
                try {
                    const { error } = await supabase.from('hero_slides').delete().eq('id', id);
                    if (!error) {
                        setSlides(slides.filter(s => s.id !== id));
                    }
                } catch (err) {
                    console.error(err);
                }
            }
        });
    };

    const addCouponToSlide = () => {
        if (!couponInput.val || !couponInput.code) return;
        setEditingSlide({
            ...editingSlide,
            coupons: [...(editingSlide.coupons || []), couponInput]
        });
        setCouponInput({ val: '', min: '', code: '' });
    };

    const removeCouponFromSlide = (index: number) => {
        const updated = [...(editingSlide.coupons || [])];
        updated.splice(index, 1);
        setEditingSlide({ ...editingSlide, coupons: updated });
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingSlide.title) { showToast('O título é obrigatório.', 'error'); return; }

        try {
            if (editingSlide.id) {
                const { error } = await supabase
                    .from('hero_slides')
                    .update(editingSlide)
                    .eq('id', editingSlide.id);
                if (!error) fetchSlides();
            } else {
                const { error } = await supabase
                    .from('hero_slides')
                    .insert([{ ...editingSlide, display_order: slides.length + 1 }]);
                if (!error) fetchSlides();
            }
            setShowModal(false);
            setEditingSlide({
                theme: 'brand-dark',
                title: '',
                subtitle: '',
                description: '',
                icon_name: 'Sparkles',
                coupons: [],
                is_active: true,
                display_order: 0
            });
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <AppLayout title="Carrossel Inicial & Agendamento">
            <ToastContainer toasts={toasts} onClose={id => setToasts(prev => prev.filter(t => t.id !== id))} />
            <div style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <Button
                        variant="accent"
                        onClick={() => router.push('/carousel/editor')}
                    >
                        <Plus size={18} /> Criar Novo Banner
                    </Button>
                </div>

                {loading ? (
                    <div style={{ padding: '2rem', textAlign: 'center' }}>Carregando banners...</div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.25rem' }}>
                        {slides.map((slide) => {
                            const now = new Date();
                            const isScheduled = (slide.start_date && new Date(slide.start_date) > now) || (slide.end_date && new Date(slide.end_date) < now);

                            return (
                                <div key={slide.id} style={{
                                    backgroundColor: '#18181b',
                                    border: '1px solid rgba(255, 255, 255, 0.08)',
                                    borderRadius: '10px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'space-between',
                                    overflow: 'hidden',
                                    boxSizing: 'border-box',
                                    transition: 'transform 0.15s ease, border-color 0.15s ease'
                                }}>
                                    {/* Top Banner Image / Visual Preview (16 / 3.5 aspect ratio) */}
                                    <BannerCardPreview
                                         theme={slide.theme}
                                         title={slide.title}
                                         subtitle={slide.subtitle}
                                         description={slide.description}
                                         iconName={slide.icon_name}
                                         imageUrl={slide.image_url}
                                         coupons={slide.coupons}
                                         elements={slide.elements}
                                         config={slide.config}
                                     />

                                    <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: '10px', flex: 1, justifyContent: 'space-between' }}>
                                        <div>
                                            {/* Title & Status Row */}
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', marginBottom: '4px' }}>
                                                <span style={{
                                                    fontSize: '13px',
                                                    fontWeight: 600,
                                                    color: '#ffffff',
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap'
                                                }}>
                                                    {slide.title || 'Sem título'}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => slide.id && toggleActive(slide.id, slide.is_active)}
                                                    style={{
                                                        backgroundColor: slide.is_active ? '#22c55e' : '#3f3f46',
                                                        color: '#ffffff',
                                                        border: 'none',
                                                        borderRadius: '12px',
                                                        padding: '3px 10px',
                                                        fontSize: '10.5px',
                                                        fontWeight: 600,
                                                        cursor: 'pointer',
                                                        whiteSpace: 'nowrap',
                                                        flexShrink: 0
                                                    }}
                                                >
                                                    {slide.is_active ? 'Ativo' : 'Inativo'}
                                                </button>
                                            </div>

                                            {/* Subtitle / Description */}
                                            {slide.subtitle && (
                                                <div style={{ fontSize: '11px', color: '#a1a1aa', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                    {slide.subtitle}
                                                </div>
                                            )}

                                            {/* Scheduled Badge / Dates */}
                                            {isScheduled ? (
                                                <div style={{ fontSize: '10px', color: '#ca8a04', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                    <Calendar size={11} /> Agendado fora do horário
                                                </div>
                                            ) : (slide.start_date || slide.end_date) ? (
                                                <div style={{ fontSize: '10px', color: '#a1a1aa', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                    <Calendar size={11} color="#ff6b00" />
                                                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                        {slide.start_date ? new Date(slide.start_date).toLocaleDateString('pt-BR') : 'Início'} — {slide.end_date ? new Date(slide.end_date).toLocaleDateString('pt-BR') : 'Sem fim'}
                                                    </span>
                                                </div>
                                            ) : null}
                                        </div>

                                        {/* Action Footer Row */}
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', paddingTop: '8px', borderTop: '1px solid rgba(255, 255, 255, 0.06)' }}>
                                            <span style={{ fontSize: '10.5px', fontWeight: 600, color: 'rgba(255, 255, 255, 0.4)' }}>
                                                Ordem #{slide.display_order ?? 1}
                                            </span>
                                            <div style={{ display: 'flex', gap: '6px' }}>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => router.push(`/carousel/editor?id=${slide.id}`)}
                                                    style={{ height: '28px', padding: '0 10px', fontSize: '11.5px', gap: '5px' }}
                                                >
                                                    <Edit2 size={12} /> Editar
                                                </Button>
                                                <Button
                                                    variant="destructive"
                                                    size="sm"
                                                    onClick={() => slide.id && handleDelete(slide.id)}
                                                    style={{ height: '28px', width: '28px', padding: 0 }}
                                                >
                                                    <Trash2 size={12} />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {showModal && (
                    <div style={{
                        position: 'fixed',
                        inset: 0,
                        backgroundColor: 'rgba(0,0,0,0.6)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1000,
                        padding: '1rem'
                    }}>
                        <div style={{
                            backgroundColor: 'var(--card-bg)',
                            borderRadius: '12px',
                            padding: '1.5rem',
                            maxWidth: '550px',
                            width: '100%',
                            maxHeight: '90vh',
                            overflowY: 'auto'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                                    {editingSlide.id ? 'Editar Banner' : 'Novo Banner'}
                                </h2>
                                <Button variant="ghost" size="sm" onClick={() => setShowModal(false)}>
                                    <X size={20} />
                                </Button>
                            </div>

                            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <Input
                                    label="Título Principal"
                                    type="text"
                                    value={editingSlide.title || ''}
                                    onChange={e => setEditingSlide({ ...editingSlide, title: e.target.value })}
                                    required
                                />

                                <Input
                                    label="Subtítulo / Tag"
                                    type="text"
                                    value={editingSlide.subtitle || ''}
                                    onChange={e => setEditingSlide({ ...editingSlide, subtitle: e.target.value })}
                                />

                                <Input
                                    label="URL da Imagem do Banner"
                                    type="url"
                                    placeholder="https://exemplo.com/imagem-banner.jpg"
                                    value={editingSlide.image_url || ''}
                                    onChange={e => setEditingSlide({ ...editingSlide, image_url: e.target.value })}
                                />

                                <div>
                                    <label className="label">Descrição</label>
                                    <textarea
                                        value={editingSlide.description || ''}
                                        onChange={e => setEditingSlide({ ...editingSlide, description: e.target.value })}
                                        rows={3}
                                        className="input"
                                    />
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <div>
                                        <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Tema do Card</label>
                                        <CustomDropdown
                                            value={editingSlide.theme || 'brand-dark'}
                                            onChange={(value) => setEditingSlide({ ...editingSlide, theme: value })}
                                            options={[
                                                { label: 'Escuro (Brand Dark)', value: 'brand-dark' },
                                                { label: 'Especial Dia das Mães', value: 'mothers-day' },
                                                { label: 'Laranja (Brand Orange)', value: 'brand-orange' },
                                                { label: 'Claro (Brand Light)', value: 'brand-light' }
                                            ]}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Ícone</label>
                                        <CustomDropdown
                                            value={editingSlide.icon_name || 'Sparkles'}
                                            onChange={(value) => setEditingSlide({ ...editingSlide, icon_name: value })}
                                            options={[
                                                { label: 'Sparkles ✨', value: 'Sparkles' },
                                                { label: 'Coração ❤️', value: 'Heart' },
                                                { label: 'Raio ⚡', value: 'Zap' },
                                                { label: 'Sacola 🛍️', value: 'ShoppingBag' }
                                            ]}
                                        />
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <DatePicker
                                        label="Data Início (Agendamento)"
                                        type="datetime-local"
                                        value={editingSlide.start_date ? new Date(editingSlide.start_date).toISOString().slice(0, 16) : ''}
                                        onChange={e => setEditingSlide({ ...editingSlide, start_date: e.target.value ? new Date(e.target.value).toISOString() : undefined })}
                                    />
                                    <DatePicker
                                        label="Data Fim (Expiração)"
                                        type="datetime-local"
                                        value={editingSlide.end_date ? new Date(editingSlide.end_date).toISOString().slice(0, 16) : ''}
                                        onChange={e => setEditingSlide({ ...editingSlide, end_date: e.target.value ? new Date(e.target.value).toISOString() : undefined })}
                                    />
                                </div>

                                <div>
                                    <label className="label">Cupons Destacados</label>
                                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.3rem', marginBottom: '0.5rem' }}>
                                        <input
                                            type="text"
                                            placeholder="Valor (ex: 20% OFF)"
                                            value={couponInput.val}
                                            onChange={e => setCouponInput({ ...couponInput, val: e.target.value })}
                                            className="input"
                                            style={{ flex: 1 }}
                                        />
                                        <input
                                            type="text"
                                            placeholder="Regra (ex: R$250+)"
                                            value={couponInput.min}
                                            onChange={e => setCouponInput({ ...couponInput, min: e.target.value })}
                                            className="input"
                                            style={{ flex: 1 }}
                                        />
                                        <input
                                            type="text"
                                            placeholder="Código"
                                            value={couponInput.code}
                                            onChange={e => setCouponInput({ ...couponInput, code: e.target.value })}
                                            className="input"
                                            style={{ flex: 1 }}
                                        />
                                        <Button type="button" variant="accent" onClick={addCouponToSlide}>
                                            +
                                        </Button>
                                    </div>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                                        {(editingSlide.coupons || []).map((c, idx) => (
                                            <span key={idx} style={{ fontSize: '0.75rem', backgroundColor: 'rgba(255, 255, 255, 0.05)', padding: '0.3rem 0.6rem', borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                                {c.code} ({c.val})
                                                <X size={12} style={{ cursor: 'pointer' }} onClick={() => removeCouponFromSlide(idx)} />
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                                    <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>
                                        Cancelar
                                    </Button>
                                    <Button type="submit" variant="accent">
                                        Salvar Banner
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>

            <ConfirmModal
                isOpen={confirmState.isOpen}
                onClose={() => setConfirmState(prev => ({ ...prev, isOpen: false }))}
                onConfirm={confirmState.onConfirm}
                title={confirmState.title}
                message={confirmState.message}
            />
        </AppLayout>
    );
}
