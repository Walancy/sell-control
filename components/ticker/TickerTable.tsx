"use client";

import React from 'react';
import { Megaphone, Ticket, Edit2, Trash2, ExternalLink, ArrowUpDown, ArrowUp, ArrowDown, Clock } from 'lucide-react';
import { Switch } from '@/components/ui/Switch';
import { TickerItem } from './types';

interface TickerTableProps {
    items: TickerItem[];
    loading: boolean;
    selectedIds: Set<number>;
    onSelectAll: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onSelectRow: (id: number) => void;
    onToggleActive: (id: number, currentStatus: boolean) => void;
    onEdit: (item: TickerItem) => void;
    onDelete: (id: number) => void;
    sortKey: keyof TickerItem | '';
    sortDirection: 'asc' | 'desc';
    onSort: (key: keyof TickerItem) => void;
}

const formatDateShort = (isoStr?: string | null) => {
    if (!isoStr) return null;
    try {
        const d = new Date(isoStr);
        if (isNaN(d.getTime())) return null;
        return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    } catch {
        return null;
    }
};

export const TickerTable: React.FC<TickerTableProps> = ({
    items,
    loading,
    selectedIds,
    onSelectAll,
    onSelectRow,
    onToggleActive,
    onEdit,
    onDelete,
    sortKey,
    sortDirection,
    onSort
}) => {
    const renderSortIcon = (key: keyof TickerItem) => {
        if (sortKey !== key) return <ArrowUpDown size={12} color="var(--text-muted)" />;
        return sortDirection === 'asc'
            ? <ArrowUp size={12} color="#f97316" />
            : <ArrowDown size={12} color="#f97316" />;
    };

    if (loading) {
        return <div className="table-wrapper" style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--text-secondary)' }}>Carregando...</div>;
    }

    if (items.length === 0) {
        return (
            <div className="table-wrapper" style={{ padding: '4rem 1.5rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'rgba(249, 115, 22, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.85rem', color: '#f97316' }}>
                    <Megaphone size={24} />
                </div>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 0.25rem 0' }}>Nenhum aviso encontrado</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>Cadastre novos avisos ou cupons para exibição na header.</p>
            </div>
        );
    }

    const isAllSelected = items.length > 0 && selectedIds.size === items.length;

    return (
        <div className="table-wrapper">
            <table className="products-table">
                <thead>
                    <tr>
                        <th className="col-check">
                            <label className="checkbox-container">
                                <input type="checkbox" checked={isAllSelected} onChange={onSelectAll} />
                                <span className="checkmark"></span>
                            </label>
                        </th>
                        <th onClick={() => onSort('display_order')} style={{ cursor: 'pointer', width: '60px' }}>
                            <div className="sortable-header">ORD {renderSortIcon('display_order')}</div>
                        </th>
                        <th style={{ width: '100px' }}>TIPO</th>
                        <th onClick={() => onSort('bold_text')} style={{ cursor: 'pointer', width: '160px' }}>
                            <div className="sortable-header">DESTAQUE {renderSortIcon('bold_text')}</div>
                        </th>
                        <th onClick={() => onSort('text')} style={{ cursor: 'pointer' }}>
                            <div className="sortable-header">MENSAGEM {renderSortIcon('text')}</div>
                        </th>
                        <th style={{ width: '180px' }}>DURAÇÃO / VALIDADE</th>
                        <th onClick={() => onSort('is_active')} style={{ cursor: 'pointer', width: '130px' }}>
                            <div className="sortable-header">STATUS {renderSortIcon('is_active')}</div>
                        </th>
                        <th className="text-right-header" style={{ width: '90px' }}>AÇÕES</th>
                    </tr>
                </thead>
                <tbody>
                    {items.map(item => {
                        const isSelected = item.id ? selectedIds.has(item.id) : false;
                        const isCoupon = item.type === 'coupon' || Boolean(item.coupon_id);
                        const now = new Date();
                        const isExpired = item.expires_at && new Date(item.expires_at) < now;
                        const isFuture = item.starts_at && new Date(item.starts_at) > now;

                        let statusLabel = 'Ativo';
                        let statusColor = '#22c55e';
                        let statusBg = 'rgba(34, 197, 94, 0.12)';

                        if (!item.is_active) {
                            statusLabel = 'Inativo';
                            statusColor = 'var(--text-muted)';
                            statusBg = 'rgba(255, 255, 255, 0.05)';
                        } else if (isExpired) {
                            statusLabel = 'Expirado';
                            statusColor = '#ef4444';
                            statusBg = 'rgba(239, 68, 68, 0.12)';
                        } else if (isFuture) {
                            statusLabel = 'Agendado';
                            statusColor = '#3b82f6';
                            statusBg = 'rgba(59, 130, 246, 0.12)';
                        }

                        const startFmt = formatDateShort(item.starts_at);
                        const endFmt = formatDateShort(item.expires_at);

                        return (
                            <tr key={item.id} className={isSelected ? 'row-selected' : ''}>
                                <td>
                                    <label className="checkbox-container">
                                        <input type="checkbox" checked={isSelected} onChange={() => item.id && onSelectRow(item.id)} />
                                        <span className="checkmark"></span>
                                    </label>
                                </td>
                                <td><span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)' }}>#{item.display_order}</span></td>
                                <td>
                                    <span style={{
                                        fontSize: '11px',
                                        fontWeight: 600,
                                        padding: '2px 7px',
                                        borderRadius: '6px',
                                        backgroundColor: isCoupon ? 'rgba(59, 130, 246, 0.12)' : 'rgba(249, 115, 22, 0.12)',
                                        color: isCoupon ? '#3b82f6' : '#f97316',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '4px'
                                    }}>
                                        {isCoupon ? <Ticket size={12} /> : <Megaphone size={12} />}
                                        {isCoupon ? 'Cupom' : 'Aviso'}
                                    </span>
                                </td>
                                <td>
                                    {item.bold_text ? (
                                        <span style={{ fontSize: '11px', fontWeight: 700, backgroundColor: 'rgba(255, 255, 255, 0.06)', color: 'var(--text-primary)', padding: '3px 8px', borderRadius: '6px', display: 'inline-block' }}>
                                            {item.bold_text}
                                        </span>
                                    ) : <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>-</span>}
                                </td>
                                <td>
                                    <span style={{ fontSize: '13px', color: 'var(--text-primary)', fontWeight: 500 }}>
                                        {item.text}
                                    </span>
                                </td>
                                <td>
                                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <Clock size={12} color="var(--text-muted)" />
                                        {endFmt ? (
                                            <span>{startFmt ? `${startFmt} até ` : 'Até '}{endFmt}</span>
                                        ) : startFmt ? (
                                            <span>A partir de {startFmt}</span>
                                        ) : (
                                            <span style={{ color: 'var(--text-muted)' }}>Permanente</span>
                                        )}
                                    </div>
                                </td>
                                <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        {item.id && <Switch checked={item.is_active} onChange={() => onToggleActive(item.id!, item.is_active)} />}
                                        <span style={{ fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '12px', backgroundColor: statusBg, color: statusColor }}>
                                            {statusLabel}
                                        </span>
                                    </div>
                                </td>
                                <td className="text-right-header">
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '6px' }}>
                                        <button onClick={() => onEdit(item)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '4px' }} title="Editar"><Edit2 size={15} /></button>
                                        <button onClick={() => item.id && onDelete(item.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px' }} title="Excluir"><Trash2 size={15} /></button>
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
};
