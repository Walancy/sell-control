"use client";

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Ticket, Plus, Calendar, Check, Percent, Tag } from 'lucide-react';
import { BannerElement } from '@/lib/types/bannerEditor';

interface SystemCoupon {
    id: number;
    code: string;
    discount_type: 'percentage' | 'fixed';
    discount_value: number;
    min_purchase?: number;
    starts_at?: string | null;
    expires_at?: string | null;
    is_active?: boolean;
}

interface FigmaCouponsTableProps {
    onAddCouponToBanner: (couponElement: Partial<BannerElement>) => void;
}

export function FigmaCouponsTable({ onAddCouponToBanner }: FigmaCouponsTableProps) {
    const [coupons, setCoupons] = useState<SystemCoupon[]>([]);
    const [loading, setLoading] = useState(true);
    const [addedIds, setAddedIds] = useState<Record<number, boolean>>({});

    useEffect(() => {
        const fetchCoupons = async () => {
            setLoading(true);
            try {
                const { data, error } = await supabase
                    .from('coupons')
                    .select('*')
                    .order('id', { ascending: false });
                if (!error && data) {
                    setCoupons(data);
                }
            } catch (err) {
                console.error("Erro ao carregar cupons:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchCoupons();
    }, []);

    const handleAdd = (coupon: SystemCoupon) => {
        const discountText = coupon.discount_type === 'percentage'
            ? `${coupon.discount_value}% OFF`
            : `R$ ${coupon.discount_value} OFF`;

        const minText = coupon.min_purchase
            ? `Compras acima de R$ ${coupon.min_purchase}`
            : 'Em todo o site';

        onAddCouponToBanner({
            type: 'coupon',
            code: coupon.code,
            val: discountText,
            min: minText,
            x: 65,
            y: 18,
            width: 26,
            height: 54,
            bgColor: '#ffffff',
            textColor: '#111827',
            borderColor: '#ff6b00',
            borderRadius: 14,
            borderWidth: 1.5,
            borderStyle: 'solid',
            bgOpacity: 95,
            backdropBlur: 8,
            grainIntensity: 0,
            padding: 10,
            fontFamily: 'Inter',
            fontWeight: 700,
            textTransform: 'uppercase',
            couponValSize: 18,
            couponMinSize: 10,
            couponCodeSize: 9
        });

        setAddedIds(prev => ({ ...prev, [coupon.id]: true }));
        setTimeout(() => {
            setAddedIds(prev => ({ ...prev, [coupon.id]: false }));
        }, 2000);
    };

    const formatDateRange = (startsAt?: string | null, expiresAt?: string | null) => {
        if (!startsAt && !expiresAt) return 'Sem limite de validade';
        const start = startsAt ? new Date(startsAt).toLocaleDateString('pt-BR') : 'Início imediato';
        const end = expiresAt ? new Date(expiresAt).toLocaleDateString('pt-BR') : 'Indefinido';
        return `${start} até ${end}`;
    };

    return (
        <div style={{ width: '100%', margin: '0.5rem 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem', padding: '0 4px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Ticket size={16} color="#ff6b00" />
                    <span style={{ fontSize: '13px', fontWeight: 600, color: '#ffffff' }}>
                        Cupons do Sistema
                    </span>
                </div>
                <span style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.4)' }}>
                    Clique no botão para incluir o cupom no banner
                </span>
            </div>

            {loading ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: '#a1a1aa', fontSize: '12px' }}>
                    Carregando cupons cadastrados...
                </div>
            ) : coupons.length === 0 ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: '#a1a1aa', fontSize: '12px' }}>
                    Nenhum cupom cadastrado no sistema.
                </div>
            ) : (
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '12px' }}>
                        <thead>
                            <tr style={{ color: 'rgba(255, 255, 255, 0.5)', borderBottom: '1px solid rgba(255, 255, 255, 0.1)' }}>
                                <th style={{ padding: '8px 12px', fontWeight: 600 }}>Ícone & Cupom</th>
                                <th style={{ padding: '8px 12px', fontWeight: 600 }}>Benefício</th>
                                <th style={{ padding: '8px 12px', fontWeight: 600 }}>Período / Validade</th>
                                <th style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 600 }}>Ação</th>
                            </tr>
                        </thead>
                        <tbody>
                            {coupons.map((c) => {
                                const isAdded = addedIds[c.id];
                                return (
                                    <tr
                                        key={c.id}
                                        style={{
                                            borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
                                            transition: 'background-color 0.15s ease'
                                        }}
                                    >
                                        {/* Icon & Code */}
                                        <td style={{ padding: '10px 12px', color: '#ffffff', whiteSpace: 'nowrap' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <div style={{
                                                    width: '28px',
                                                    height: '28px',
                                                    borderRadius: '6px',
                                                    backgroundColor: 'rgba(255, 107, 0, 0.15)',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    color: '#ff6b00'
                                                }}>
                                                    <Tag size={14} />
                                                </div>
                                                <span style={{ fontWeight: 700, fontFamily: 'monospace', color: '#ffffff' }}>
                                                    {c.code}
                                                </span>
                                            </div>
                                        </td>

                                        {/* Benefit */}
                                        <td style={{ padding: '10px 12px', color: '#ff6b00', fontWeight: 700, whiteSpace: 'nowrap' }}>
                                            {c.discount_type === 'percentage' ? `${c.discount_value}% OFF` : `R$ ${c.discount_value} OFF`}
                                        </td>

                                        {/* Period / Expiration */}
                                        <td style={{ padding: '10px 12px', color: 'rgba(255, 255, 255, 0.7)', whiteSpace: 'nowrap', fontSize: '11px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                                <Calendar size={12} color="#a1a1aa" />
                                                {formatDateRange(c.starts_at, c.expires_at)}
                                            </div>
                                        </td>

                                        {/* Action Button */}
                                        <td style={{ padding: '10px 12px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                                            <button
                                                type="button"
                                                onClick={() => handleAdd(c)}
                                                style={{
                                                    padding: '6px 12px',
                                                    borderRadius: '6px',
                                                    border: 'none',
                                                    backgroundColor: isAdded ? '#22c55e' : '#ff6b00',
                                                    color: '#ffffff',
                                                    fontSize: '11.5px',
                                                    fontWeight: 600,
                                                    cursor: 'pointer',
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '4px',
                                                    transition: 'all 0.2s ease'
                                                }}
                                            >
                                                {isAdded ? <Check size={14} /> : <Plus size={14} />}
                                                {isAdded ? 'Adicionado!' : 'Adicionar ao Banner'}
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
