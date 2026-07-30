"use client";

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Switch } from '@/components/ui/Switch';
import { Info } from 'lucide-react';
import { TickerItem } from './types';
import { Coupon } from '@/components/coupons/CouponCard';
import { TickerModalTypeSelector } from './TickerModalTypeSelector';
import { TickerDurationFields } from './TickerDurationFields';

interface TickerModalProps {
    isOpen: boolean;
    onClose: () => void;
    editingItem: Partial<TickerItem>;
    setEditingItem: React.Dispatch<React.SetStateAction<Partial<TickerItem>>>;
    onSave: (e: React.FormEvent) => void;
    saving: boolean;
}

export const TickerModal: React.FC<TickerModalProps> = ({
    isOpen,
    onClose,
    editingItem,
    setEditingItem,
    onSave,
    saving
}) => {
    const [coupons, setCoupons] = useState<Coupon[]>([]);
    const [selectedCouponId, setSelectedCouponId] = useState<string>('');
    const noticeType = editingItem.type || (editingItem.coupon_id ? 'coupon' : 'notice');

    useEffect(() => {
        if (isOpen) {
            const fetchCoupons = async () => {
                const { data } = await supabase.from('coupons').select('*').eq('is_active', true);
                if (data) setCoupons(data);
            };
            fetchCoupons();
        }
    }, [isOpen]);

    const handleTypeChange = (type: 'notice' | 'coupon') => {
        setEditingItem(prev => ({
            ...prev,
            type,
            coupon_id: type === 'notice' ? null : prev.coupon_id
        }));
    };

    const handleSelectCoupon = (couponIdStr: string) => {
        setSelectedCouponId(couponIdStr);
        const coupon = coupons.find(c => String(c.id) === couponIdStr);
        if (coupon) {
            const discountTxt = coupon.discount_type === 'percentage'
                ? `${coupon.discount_value}% OFF`
                : `R$ ${coupon.discount_value} OFF`;

            setEditingItem(prev => ({
                ...prev,
                type: 'coupon',
                coupon_id: coupon.id,
                coupon_code: coupon.code,
                bold_text: `CUPOM: ${coupon.code}`,
                text: `Use o cupom ${coupon.code} e garanta ${discountTxt}!`,
                starts_at: coupon.starts_at || null,
                expires_at: coupon.expires_at || null
            }));
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={editingItem.id ? 'Editar Aviso Header' : 'Novo Aviso Header'}
            maxWidth="520px"
        >
            <TickerModalTypeSelector noticeType={noticeType} onTypeChange={handleTypeChange} />

            <form onSubmit={onSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {noticeType === 'coupon' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)' }}>
                            Selecionar Cupom de Desconto
                        </label>
                        <select
                            value={selectedCouponId || String(editingItem.coupon_id || '')}
                            onChange={e => handleSelectCoupon(e.target.value)}
                            style={{
                                width: '100%',
                                height: '42px',
                                backgroundColor: 'var(--card-bg)',
                                border: '1px solid var(--border)',
                                borderRadius: '10px',
                                padding: '0 0.85rem',
                                color: 'var(--text-primary)',
                                fontSize: '13.5px',
                                outline: 'none'
                            }}
                        >
                            <option value="">-- Escolha um cupom cadastrado --</option>
                            {coupons.map(c => (
                                <option key={c.id} value={c.id}>
                                    {c.code} ({c.discount_type === 'percentage' ? `${c.discount_value}%` : `R$ ${c.discount_value}`} OFF)
                                </option>
                            ))}
                        </select>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            backgroundColor: 'rgba(59, 130, 246, 0.08)',
                            padding: '8px 12px',
                            borderRadius: '8px',
                            fontSize: '11.5px',
                            color: 'var(--accent-blue)',
                            marginTop: '4px'
                        }}>
                            <Info size={14} style={{ flexShrink: 0 }} />
                            <span>A duração de exibição do cupom é a mesma da validade do cupom.</span>
                        </div>
                    </div>
                )}

                <Input
                    label="Texto Destacado (Negrito)"
                    type="text"
                    placeholder="Ex: FRETE GRÁTIS ou CUPOM: BENVINDO10"
                    value={editingItem.bold_text || ''}
                    onChange={e => setEditingItem(prev => ({ ...prev, bold_text: e.target.value }))}
                />

                <Input
                    label="Texto Complementar (Mensagem)"
                    type="text"
                    placeholder="Ex: em todo o site nas compras acima de R$ 199"
                    value={editingItem.text || ''}
                    onChange={e => setEditingItem(prev => ({ ...prev, text: e.target.value }))}
                    required
                />

                <Input
                    label="Link de Destino (Opcional)"
                    type="text"
                    placeholder="Ex: /promocao ou https://..."
                    value={editingItem.link || ''}
                    onChange={e => setEditingItem(prev => ({ ...prev, link: e.target.value }))}
                />

                <TickerDurationFields editingItem={editingItem} setEditingItem={setEditingItem} />

                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <div style={{ flex: 1 }}>
                        <Input
                            label="Ordem de Exibição"
                            type="number"
                            value={editingItem.display_order ?? 1}
                            onChange={e => setEditingItem(prev => ({ ...prev, display_order: parseInt(e.target.value) || 1 }))}
                        />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)' }}>
                            Status Inicial
                        </label>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingTop: '4px' }}>
                            <Switch
                                checked={editingItem.is_active ?? true}
                                onChange={checked => setEditingItem(prev => ({ ...prev, is_active: checked }))}
                            />
                            <span style={{ fontSize: '13px', color: editingItem.is_active ? '#22c55e' : 'var(--text-muted)' }}>
                                {editingItem.is_active ? 'Ativo' : 'Inativo'}
                            </span>
                        </div>
                    </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                    <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
                        Cancelar
                    </Button>
                    <Button type="submit" variant="accent" disabled={saving} style={{ backgroundColor: '#f97316' }}>
                        {saving ? 'Salvando...' : 'Salvar no Topo'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
};
