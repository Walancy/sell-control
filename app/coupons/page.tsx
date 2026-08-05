"use client";

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { AppLayout } from '@/components/layout/AppLayout';
import { CouponCard, Coupon } from '@/components/coupons/CouponCard';
import { CustomDropdown } from '@/components/ui/CustomDropdown';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { DatePicker } from '@/components/ui/DatePicker';
import { Plus, Tag, Percent, X, Search, Calendar, Zap, ChevronDown, Download, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { ToastContainer, ToastMessage } from '@/components/ui/Toast';

export default function CouponsManagementPage() {
    const [coupons, setCoupons] = useState<Coupon[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'scheduled' | 'expired' | 'inactive'>('all');
    const [copiedCode, setCopiedCode] = useState<string | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [isActionsOpen, setIsActionsOpen] = useState(false);
    const actionsRef = useRef<HTMLDivElement>(null);

    // Tab refs for sliding indicator
    const todosTabRef = useRef<HTMLButtonElement>(null);
    const ativosTabRef = useRef<HTMLButtonElement>(null);
    const agendadosTabRef = useRef<HTMLButtonElement>(null);
    const expiradosTabRef = useRef<HTMLButtonElement>(null);
    const inativosTabRef = useRef<HTMLButtonElement>(null);
    const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });

    const [editingItem, setEditingItem] = useState<Partial<Coupon>>({
        code: '',
        discount_type: 'percentage',
        discount_value: 10,
        min_purchase: 0,
        is_active: true
    });

    const [toasts, setToasts] = useState<ToastMessage[]>([]);
    const showToast = (message: string, type: ToastMessage['type'] = 'success') => {
        setToasts(prev => [...prev, { id: Date.now().toString(), message, type }]);
    };
    const [confirmState, setConfirmState] = useState<{ isOpen: boolean; title: string; message: string; onConfirm: () => void }>({
        isOpen: false, title: '', message: '', onConfirm: () => {}
    });

    useEffect(() => {
        let targetBtn: HTMLButtonElement | null = null;
        if (statusFilter === 'all') targetBtn = todosTabRef.current;
        else if (statusFilter === 'active') targetBtn = ativosTabRef.current;
        else if (statusFilter === 'scheduled') targetBtn = agendadosTabRef.current;
        else if (statusFilter === 'expired') targetBtn = expiradosTabRef.current;
        else if (statusFilter === 'inactive') targetBtn = inativosTabRef.current;

        if (targetBtn) {
            setIndicatorStyle({
                left: targetBtn.offsetLeft,
                width: targetBtn.offsetWidth
            });
        }
    }, [statusFilter, coupons.length]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (actionsRef.current && !actionsRef.current.contains(event.target as Node)) {
                setIsActionsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const fetchCoupons = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('coupons')
                .select('*')
                .order('id', { ascending: false });
            if (!error && data) setCoupons(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCoupons();
    }, []);

    const toggleActive = async (id: number, currentStatus: boolean) => {
        try {
            const { error } = await supabase
                .from('coupons')
                .update({ is_active: !currentStatus })
                .eq('id', id);
            if (!error) {
                setCoupons(coupons.map(item => item.id === id ? { ...item, is_active: !currentStatus } : item));
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleDelete = (id: number) => {
        setConfirmState({
            isOpen: true,
            title: 'Excluir Cupom',
            message: 'Deseja realmente excluir este cupom de desconto?',
            onConfirm: async () => {
                try {
                    const { error } = await supabase.from('coupons').delete().eq('id', id);
                    if (!error) setCoupons(coupons.filter(item => item.id !== id));
                } catch (err) {
                    console.error(err);
                }
            }
        });
    };

    const handleCopyCode = (code: string) => {
        navigator.clipboard.writeText(code);
        setCopiedCode(code);
        setTimeout(() => setCopiedCode(null), 2000);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingItem.code || editingItem.discount_value === undefined) { showToast('Informe o código e valor do desconto.', 'error'); return; }

        const formatted = {
            ...editingItem,
            code: editingItem.code.toUpperCase().trim()
        };

        try {
            if (editingItem.id) {
                const { error } = await supabase
                    .from('coupons')
                    .update(formatted)
                    .eq('id', editingItem.id);
                if (!error) fetchCoupons();
            } else {
                const { error } = await supabase
                    .from('coupons')
                    .insert([formatted]);
                if (!error) fetchCoupons();
            }
            setShowModal(false);
            setEditingItem({ code: '', discount_type: 'percentage', discount_value: 10, min_purchase: 0, is_active: true });
        } catch (err) {
            console.error(err);
        }
    };

    const filteredCoupons = useMemo(() => {
        const now = new Date();
        return coupons.filter(c => {
            const matchesSearch = c.code.toLowerCase().includes(searchTerm.toLowerCase());
            
            const isFutureScheduled = c.starts_at && new Date(c.starts_at) > now;
            const isExpired = c.expires_at && new Date(c.expires_at) < now;
            const isLimitReached = !!(c.max_uses && c.max_uses > 0 && (c.used_count || 0) >= c.max_uses);
            const isOperative = c.is_active && !isFutureScheduled && !isExpired && !isLimitReached;

            let matchesStatus = true;
            if (statusFilter === 'active') matchesStatus = !!isOperative;
            else if (statusFilter === 'scheduled') matchesStatus = !!(c.is_active && isFutureScheduled);
            else if (statusFilter === 'expired') matchesStatus = !!(c.is_active && (isExpired || isLimitReached));
            else if (statusFilter === 'inactive') matchesStatus = !c.is_active;

            return matchesSearch && matchesStatus;
        });
    }, [coupons, searchTerm, statusFilter]);

    const now = useMemo(() => new Date(), []);
    const activeCouponsCount = coupons.filter(c => {
        const isFutureScheduled = c.starts_at && new Date(c.starts_at) > now;
        const isExpired = c.expires_at && new Date(c.expires_at) < now;
        const isLimitReached = !!(c.max_uses && c.max_uses > 0 && (c.used_count || 0) >= c.max_uses);
        return c.is_active && !isFutureScheduled && !isExpired && !isLimitReached;
    }).length;

    const scheduledCouponsCount = coupons.filter(c => {
        const isFutureScheduled = c.starts_at && new Date(c.starts_at) > now;
        return c.is_active && isFutureScheduled;
    }).length;

    const expiredCouponsCount = coupons.filter(c => {
        const isExpired = c.expires_at && new Date(c.expires_at) < now;
        const isLimitReached = !!(c.max_uses && c.max_uses > 0 && (c.used_count || 0) >= c.max_uses);
        return c.is_active && (isExpired || isLimitReached);
    }).length;

    return (
        <AppLayout>
            <ToastContainer toasts={toasts} onClose={id => setToasts(prev => prev.filter(t => t.id !== id))} />
            <div className="animate-fade-in">
                {/* KPI Metric Strip */}
                <div style={{
                    backgroundColor: 'var(--card-bg)',
                    borderRadius: '16px',
                    padding: '1.1rem 1.5rem',
                    marginBottom: '1.25rem',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    gap: '1.25rem',
                    alignItems: 'center'
                }}>
                    <div style={{ cursor: 'pointer' }} onClick={() => setStatusFilter('all')}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>TOTAL DE CUPONS</span>
                            <Tag size={14} color="var(--text-muted)" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                            <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em' }}>{coupons.length}</span>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>cadastrados</span>
                        </div>
                    </div>

                    <div style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.06)', paddingLeft: '1.25rem', cursor: 'pointer' }} onClick={() => setStatusFilter('active')}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>ATIVOS AGORA</span>
                            <CheckCircle2 size={14} color="var(--accent-green)" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                            <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--accent-green)' }}>
                                {activeCouponsCount}
                            </span>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>em vigor</span>
                        </div>
                    </div>

                    <div style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.06)', paddingLeft: '1.25rem', cursor: 'pointer' }} onClick={() => setStatusFilter('scheduled')}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>AGENDADOS</span>
                            <Clock size={14} color="#f59e0b" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                            <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em', color: '#f59e0b' }}>
                                {scheduledCouponsCount}
                            </span>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>futuros</span>
                        </div>
                    </div>

                    <div style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.06)', paddingLeft: '1.25rem', cursor: 'pointer' }} onClick={() => setStatusFilter('expired')}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>EXPIRADOS</span>
                            <AlertTriangle size={14} color="var(--accent-red)" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                            <span style={{ fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--accent-red)' }}>
                                {expiredCouponsCount}
                            </span>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>encerrados</span>
                        </div>
                    </div>
                </div>

                {/* Unified Toolbar Row (Tabs + Search + Orange Actions + Add Button) */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    marginBottom: '1.25rem',
                    flexWrap: 'nowrap'
                }}>
                    {/* Left: Tab Selector with Animated Orange Indicator */}
                    <div style={{
                        position: 'relative',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        backgroundColor: 'transparent',
                        paddingBottom: '2px'
                    }}>
                        <button
                            ref={todosTabRef}
                            onClick={() => setStatusFilter('all')}
                            style={{
                                background: 'none',
                                border: 'none',
                                padding: '0.5rem 0.85rem',
                                fontSize: '13.5px',
                                fontWeight: statusFilter === 'all' ? 500 : 400,
                                color: statusFilter === 'all' ? '#ffffff' : 'var(--text-muted)',
                                cursor: 'pointer',
                                transition: 'color 0.2s'
                            }}
                        >
                            Todos ({coupons.length})
                        </button>
                        <button
                            ref={ativosTabRef}
                            onClick={() => setStatusFilter('active')}
                            style={{
                                background: 'none',
                                border: 'none',
                                padding: '0.5rem 0.85rem',
                                fontSize: '13.5px',
                                fontWeight: statusFilter === 'active' ? 500 : 400,
                                color: statusFilter === 'active' ? '#ffffff' : 'var(--text-muted)',
                                cursor: 'pointer',
                                transition: 'color 0.2s'
                            }}
                        >
                            Ativos ({activeCouponsCount})
                        </button>
                        <button
                            ref={agendadosTabRef}
                            onClick={() => setStatusFilter('scheduled')}
                            style={{
                                background: 'none',
                                border: 'none',
                                padding: '0.5rem 0.85rem',
                                fontSize: '13.5px',
                                fontWeight: statusFilter === 'scheduled' ? 500 : 400,
                                color: statusFilter === 'scheduled' ? '#ffffff' : 'var(--text-muted)',
                                cursor: 'pointer',
                                transition: 'color 0.2s'
                            }}
                        >
                            Agendados ({scheduledCouponsCount})
                        </button>
                        <button
                            ref={expiradosTabRef}
                            onClick={() => setStatusFilter('expired')}
                            style={{
                                background: 'none',
                                border: 'none',
                                padding: '0.5rem 0.85rem',
                                fontSize: '13.5px',
                                fontWeight: statusFilter === 'expired' ? 500 : 400,
                                color: statusFilter === 'expired' ? '#ffffff' : 'var(--text-muted)',
                                cursor: 'pointer',
                                transition: 'color 0.2s'
                            }}
                        >
                            Expirados ({expiredCouponsCount})
                        </button>
                        <button
                            ref={inativosTabRef}
                            onClick={() => setStatusFilter('inactive')}
                            style={{
                                background: 'none',
                                border: 'none',
                                padding: '0.5rem 0.85rem',
                                fontSize: '13.5px',
                                fontWeight: statusFilter === 'inactive' ? 500 : 400,
                                color: statusFilter === 'inactive' ? '#ffffff' : 'var(--text-muted)',
                                cursor: 'pointer',
                                transition: 'color 0.2s'
                            }}
                        >
                            Inativos
                        </button>

                        {/* Animated Orange Tab Indicator */}
                        <div
                            style={{
                                position: 'absolute',
                                bottom: 0,
                                left: `${indicatorStyle.left}px`,
                                width: `${indicatorStyle.width}px`,
                                height: '2px',
                                backgroundColor: '#f97316',
                                borderRadius: '2px',
                                transition: 'left 0.25s cubic-bezier(0.4, 0, 0.2, 1), width 0.25s cubic-bezier(0.4, 0, 0.2, 1)'
                            }}
                        />
                    </div>

                    {/* Center: Search Field */}
                    <div className="search-wrapper" style={{ flex: 1, margin: 0 }}>
                        <Search className="search-icon" size={20} />
                        <input
                            type="text"
                            placeholder="Buscar por código do cupom..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="search-input-field"
                        />
                    </div>

                    {/* Right: Actions Dropdown + New Button */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
                        <div ref={actionsRef} style={{ position: 'relative' }}>
                            <button
                                onClick={() => setIsActionsOpen(!isActionsOpen)}
                                style={{
                                    backgroundColor: 'transparent',
                                    color: '#ffffff',
                                    border: '1px solid #f97316',
                                    borderRadius: '10px',
                                    height: '42px',
                                    padding: '0 1.1rem',
                                    fontSize: '13.5px',
                                    fontWeight: 500,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s'
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(249, 115, 22, 0.08)'}
                                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                            >
                                <Zap size={16} color="#f97316" />
                                <span>Ações</span>
                                <ChevronDown size={14} color="#ffffff" style={{ transform: isActionsOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
                            </button>

                            {isActionsOpen && (
                                <div style={{
                                    position: 'absolute',
                                    top: 'calc(100% + 6px)',
                                    right: 0,
                                    backgroundColor: '#18181b',
                                    borderRadius: '12px',
                                    padding: '6px',
                                    minWidth: '160px',
                                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)',
                                    zIndex: 100,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '2px'
                                }}>
                                    <button
                                        onClick={() => setIsActionsOpen(false)}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '10px',
                                            width: '100%',
                                            padding: '8px 12px',
                                            background: 'none',
                                            border: 'none',
                                            borderRadius: '8px',
                                            color: 'var(--text-primary)',
                                            fontSize: '13px',
                                            cursor: 'pointer',
                                            textAlign: 'left'
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)'}
                                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                    >
                                        <Download size={15} color="var(--text-muted)" />
                                        <span>Exportar</span>
                                    </button>
                                </div>
                            )}
                        </div>

                        <button
                            className="btn-add-product"
                            onClick={() => {
                                setEditingItem({ code: '', discount_type: 'percentage', discount_value: 10, min_purchase: 0, is_active: true });
                                setShowModal(true);
                            }}
                        >
                            <Plus size={18} /> Criar Novo Cupom
                        </button>
                    </div>
                </div>

                {/* 5-Column Grid Layout */}
                {loading ? (
                    <div style={{ padding: '2.5rem 0', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        Carregando cupons...
                    </div>
                ) : filteredCoupons.length === 0 ? (
                    <div style={{
                        padding: '2.5rem 1.25rem',
                        textAlign: 'center',
                        backgroundColor: 'var(--card-bg)',
                        border: '1px solid var(--border)',
                        borderRadius: '10px'
                    }}>
                        <Tag size={32} style={{ color: 'var(--text-muted)', margin: '0 auto 0.5rem auto' }} />
                        <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>Nenhum cupom encontrado</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>Crie um novo cupom ou ajuste a pesquisa.</p>
                    </div>
                ) : (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                        gap: '1.25rem',
                        width: '100%'
                    }}>
                        {filteredCoupons.map(item => (
                            <CouponCard
                                key={item.id}
                                item={item}
                                copiedCode={copiedCode}
                                onCopy={handleCopyCode}
                                onToggleActive={toggleActive}
                                onEdit={(couponToEdit) => {
                                    setEditingItem(couponToEdit);
                                    setShowModal(true);
                                }}
                                onDelete={handleDelete}
                            />
                        ))}
                    </div>
                )}

                {/* Modal Form with Scheduling Interval */}
                {showModal && (
                    <div style={{
                        position: 'fixed',
                        inset: 0,
                        backgroundColor: 'rgba(0, 0, 0, 0.75)',
                        backdropFilter: 'blur(4px)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1000,
                        padding: '1rem'
                    }}>
                        <div style={{
                            backgroundColor: 'var(--card-bg)',
                            border: '1px solid var(--border)',
                            borderRadius: '12px',
                            padding: '1.25rem',
                            maxWidth: '440px',
                            width: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.875rem'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <div style={{ padding: '0.35rem', borderRadius: '6px', backgroundColor: 'rgba(255,107,0,0.15)', color: '#ff6b00' }}>
                                        <Percent size={15} />
                                    </div>
                                    <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                                        {editingItem.id ? 'Editar Cupom' : 'Novo Cupom'}
                                    </h2>
                                </div>
                                <Button variant="ghost" size="sm" onClick={() => setShowModal(false)}>
                                    <X size={18} />
                                </Button>
                            </div>

                            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                                <Input
                                    label="Código do Cupom"
                                    type="text"
                                    placeholder="EX: BEMVINDO10"
                                    value={editingItem.code || ''}
                                    onChange={e => setEditingItem({ ...editingItem, code: e.target.value })}
                                    required
                                    style={{ fontFamily: 'monospace', textTransform: 'uppercase' }}
                                />

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                                    <div>
                                        <label className="label">Tipo</label>
                                        <CustomDropdown
                                            value={editingItem.discount_type || 'percentage'}
                                            onChange={(value) => setEditingItem({ ...editingItem, discount_type: value })}
                                            options={[
                                                { label: 'Porcentagem (%)', value: 'percentage' },
                                                { label: 'Valor Fixo (R$)', value: 'fixed' }
                                            ]}
                                        />
                                    </div>

                                    <Input
                                        label="Valor"
                                        type="number"
                                        step="0.01"
                                        placeholder="Ex: 10 ou 150"
                                        value={editingItem.discount_value || ''}
                                        onChange={e => setEditingItem({ ...editingItem, discount_value: parseFloat(e.target.value) || 0 })}
                                        required
                                    />
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                                    <Input
                                        label="Compra Mínima (R$)"
                                        type="number"
                                        step="0.01"
                                        placeholder="0 p/ sem mínimo"
                                        value={editingItem.min_purchase || ''}
                                        onChange={e => setEditingItem({ ...editingItem, min_purchase: parseFloat(e.target.value) || 0 })}
                                    />

                                    <Input
                                        label="Limite de Usos (Qtd)"
                                        type="number"
                                        placeholder="Vazio p/ ilimitado"
                                        value={editingItem.max_uses ?? ''}
                                        onChange={e => setEditingItem({ ...editingItem, max_uses: e.target.value ? parseInt(e.target.value) : undefined })}
                                    />
                                </div>

                                {/* Interval Scheduling: Starts At & Expires At */}
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                                    <DatePicker
                                        label="Início da Validade"
                                        value={editingItem.starts_at ? editingItem.starts_at.slice(0, 10) : ''}
                                        onChange={e => setEditingItem({ ...editingItem, starts_at: e.target.value ? new Date(e.target.value).toISOString() : undefined })}
                                    />

                                    <DatePicker
                                        label="Término da Validade"
                                        value={editingItem.expires_at ? editingItem.expires_at.slice(0, 10) : ''}
                                        onChange={e => setEditingItem({ ...editingItem, expires_at: e.target.value ? new Date(e.target.value).toISOString() : undefined })}
                                    />
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.25rem' }}>
                                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>Status Habilitado</span>
                                    <button
                                        type="button"
                                        onClick={() => setEditingItem({ ...editingItem, is_active: !editingItem.is_active })}
                                        style={{
                                            backgroundColor: editingItem.is_active ? 'rgba(34,197,94,0.15)' : 'rgba(107,114,128,0.15)',
                                            color: editingItem.is_active ? '#22c55e' : 'var(--text-secondary)',
                                            border: editingItem.is_active ? '1px solid rgba(34,197,94,0.3)' : '1px solid var(--border)',
                                            borderRadius: '16px',
                                            padding: '0.15rem 0.6rem',
                                            fontSize: '0.725rem',
                                            fontWeight: 600,
                                            cursor: 'pointer'
                                        }}
                                    >
                                        {editingItem.is_active ? 'Habilitado' : 'Desabilitado'}
                                    </button>
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem', paddingTop: '0.65rem', borderTop: '1px solid var(--border)' }}>
                                    <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>
                                        Cancelar
                                    </Button>
                                    <Button type="submit" variant="accent">
                                        Salvar Cupom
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
