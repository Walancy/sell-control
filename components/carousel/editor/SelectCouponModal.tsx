'use client';

import React, { useState, useEffect } from 'react';
import { X, Tag, Ticket, Search, CheckCircle2, Percent } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export interface ActiveCoupon {
    id: number | string;
    code: string;
    discount_type: 'percentage' | 'fixed';
    discount_value: number;
    min_purchase?: number;
    description?: string;
    is_active?: boolean;
}

const DEFAULT_ACTIVE_COUPONS: ActiveCoupon[] = [
    { id: 1, code: 'MAE20', discount_type: 'percentage', discount_value: 20, description: 'Kits Presente' },
    { id: 2, code: 'AMOR50', discount_type: 'fixed', discount_value: 50, min_purchase: 250, description: 'em R$250+' },
    { id: 3, code: 'PRO150', discount_type: 'fixed', discount_value: 150, min_purchase: 800, description: 'em R$800+' },
    { id: 4, code: 'PRO300', discount_type: 'fixed', discount_value: 300, min_purchase: 1500, description: 'em R$1500+' },
    { id: 5, code: 'FRETE0', discount_type: 'percentage', discount_value: 100, description: 'Frete Grátis acima R$99' },
    { id: 6, code: 'CABELO3', discount_type: 'percentage', discount_value: 33, description: 'Compre 2 Leve 3' },
    { id: 7, code: 'FLASH60', discount_type: 'percentage', discount_value: 60, description: 'Oferta Relâmpago 60% OFF' },
    { id: 8, code: 'GLOW15', discount_type: 'percentage', discount_value: 15, description: 'Linha Skincare Glow' }
];

interface SelectCouponModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectCoupon: (coupon: { code: string; val: string; min: string }) => void;
}

export const SelectCouponModal: React.FC<SelectCouponModalProps> = ({
    isOpen,
    onClose,
    onSelectCoupon
}) => {
    const [coupons, setCoupons] = useState<ActiveCoupon[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        if (!isOpen) return;
        const fetchCoupons = async () => {
            setLoading(true);
            try {
                const { data, error } = await supabase
                    .from('coupons')
                    .select('*')
                    .eq('is_active', true);
                if (!error && data && data.length > 0) {
                    setCoupons(data);
                } else {
                    setCoupons(DEFAULT_ACTIVE_COUPONS);
                }
            } catch (err) {
                console.error('Error fetching active coupons:', err);
                setCoupons(DEFAULT_ACTIVE_COUPONS);
            } finally {
                setLoading(false);
            }
        };
        fetchCoupons();
    }, [isOpen]);

    if (!isOpen) return null;

    const filteredCoupons = coupons.filter(c => 
        c.code.toLowerCase().includes(search.toLowerCase()) || 
        (c.description && c.description.toLowerCase().includes(search.toLowerCase()))
    );

    const formatCouponVal = (c: ActiveCoupon) => {
        if (c.discount_type === 'percentage') {
            if (c.discount_value === 100) return 'FRETE 0';
            return `${c.discount_value}% OFF`;
        }
        return `R$${c.discount_value} off`;
    };

    const formatCouponMin = (c: ActiveCoupon) => {
        if (c.description) return c.description;
        if (c.min_purchase && c.min_purchase > 0) return `em R$${c.min_purchase}+`;
        return 'Todas as compras';
    };

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            backgroundColor: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem'
        }}>
            <div style={{
                width: '100%',
                maxWidth: '620px',
                backgroundColor: '#111113',
                borderRadius: '16px',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                boxShadow: '0 20px 40px rgba(0, 0, 0, 0.6)',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                color: '#ffffff'
            }}>
                {/* Header */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '1.25rem 1.5rem',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '10px',
                            backgroundColor: 'rgba(249, 115, 22, 0.15)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#f97316'
                        }}>
                            <Ticket size={20} />
                        </div>
                        <div>
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, color: '#ffffff' }}>
                                Selecionar Cupom Ativo
                            </h3>
                            <p style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.5)', margin: 0 }}>
                                Escolha um cupom existente para inserir como card flutuante no banner
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'rgba(255, 255, 255, 0.5)',
                            cursor: 'pointer',
                            padding: '6px',
                            borderRadius: '8px'
                        }}
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Search Bar */}
                <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        backgroundColor: '#18181b',
                        borderRadius: '8px',
                        padding: '0 12px',
                        border: '1px solid rgba(255, 255, 255, 0.08)'
                    }}>
                        <Search size={16} color="rgba(255, 255, 255, 0.4)" />
                        <input
                            type="text"
                            placeholder="Buscar cupom por código ou descrição..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            style={{
                                width: '100%',
                                height: '38px',
                                background: 'transparent',
                                border: 'none',
                                color: '#ffffff',
                                fontSize: '13px',
                                outline: 'none'
                            }}
                        />
                    </div>
                </div>

                {/* Coupons Grid */}
                <div style={{
                    padding: '1.25rem 1.5rem',
                    maxHeight: '380px',
                    overflowY: 'auto',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, 1fr)',
                    gap: '12px'
                }}>
                    {loading ? (
                        <div style={{ gridColumn: 'span 2', textAlign: 'center', padding: '2rem', color: 'rgba(255,255,255,0.5)', fontSize: '13px' }}>
                            Carregando cupons ativos...
                        </div>
                    ) : filteredCoupons.length === 0 ? (
                        <div style={{ gridColumn: 'span 2', textAlign: 'center', padding: '2rem', color: 'rgba(255,255,255,0.5)', fontSize: '13px' }}>
                            Nenhum cupom ativo encontrado.
                        </div>
                    ) : (
                        filteredCoupons.map((c) => {
                            const valStr = formatCouponVal(c);
                            const minStr = formatCouponMin(c);

                            return (
                                <div
                                    key={c.id}
                                    onClick={() => {
                                        onSelectCoupon({
                                            code: c.code,
                                            val: valStr,
                                            min: minStr
                                        });
                                        onClose();
                                    }}
                                    style={{
                                        backgroundColor: '#ffffff',
                                        borderRadius: '14px',
                                        border: '1.5px dashed rgba(249, 115, 22, 0.4)',
                                        padding: '14px 16px',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        textAlign: 'center',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s ease',
                                        position: 'relative',
                                        color: '#be185d',
                                        userSelect: 'none'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.transform = 'scale(1.02)';
                                        e.currentTarget.style.boxShadow = '0 8px 24px rgba(249, 115, 22, 0.25)';
                                        e.currentTarget.style.borderColor = '#f97316';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.transform = 'scale(1)';
                                        e.currentTarget.style.boxShadow = 'none';
                                        e.currentTarget.style.borderColor = 'rgba(249, 115, 22, 0.4)';
                                    }}
                                >
                                    <div style={{ fontSize: '1.4rem', fontWeight: 900, letterSpacing: '-0.03em', lineHeight: 1 }}>
                                        {valStr}
                                    </div>
                                    <div style={{ fontSize: '11px', fontWeight: 600, color: '#475569', marginTop: '4px' }}>
                                        {minStr}
                                    </div>
                                    <div style={{
                                        fontSize: '10.5px',
                                        fontWeight: 700,
                                        fontFamily: 'monospace',
                                        padding: '4px 10px',
                                        backgroundColor: '#f1f5f9',
                                        borderRadius: '6px',
                                        marginTop: '10px',
                                        letterSpacing: '0.08em',
                                        color: '#0f172a',
                                        border: '1px solid rgba(0, 0, 0, 0.08)'
                                    }}>
                                        USE: {c.code}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>

                {/* Footer */}
                <div style={{
                    padding: '1rem 1.5rem',
                    borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                    display: 'flex',
                    justifyContent: 'flex-end'
                }}>
                    <button
                        onClick={onClose}
                        style={{
                            height: '36px',
                            padding: '0 16px',
                            borderRadius: '8px',
                            backgroundColor: 'rgba(255, 255, 255, 0.1)',
                            border: 'none',
                            color: '#ffffff',
                            fontSize: '13px',
                            fontWeight: 600,
                            cursor: 'pointer'
                        }}
                    >
                        Cancelar
                    </button>
                </div>
            </div>
        </div>
    );
};
