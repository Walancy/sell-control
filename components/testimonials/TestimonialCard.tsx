"use client";

import React, { useState } from 'react';
import { Edit2, Trash2, Star, Quote } from 'lucide-react';
import { Switch } from '@/components/ui/Switch';
import { Button } from '@/components/ui/Button';

export interface Testimonial {
    id?: number;
    name: string;
    role?: string;
    text: string;
    image?: string;
    rating?: number;
    is_active: boolean;
    display_order: number;
}

interface TestimonialCardProps {
    item: Testimonial;
    onToggleActive: (id: number, currentStatus: boolean) => void;
    onEdit: (item: Testimonial) => void;
    onDelete: (id: number) => void;
}

export const TestimonialCard: React.FC<TestimonialCardProps> = ({
    item,
    onToggleActive,
    onEdit,
    onDelete
}) => {
    const [imgSrc, setImgSrc] = useState(
        item.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(item.name)}&background=27272a&color=fff`
    );

    const rating = item.rating || 5;

    return (
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-5 flex flex-col justify-between transition-all duration-200 hover:border-zinc-700/50 group">
            <div>
                {/* Header: Avatar, Info & Status */}
                <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3 min-w-0">
                        <img
                            src={imgSrc}
                            alt={item.name}
                            onError={() => {
                                setImgSrc(`https://ui-avatars.com/api/?name=${encodeURIComponent(item.name)}&background=27272a&color=fff`);
                            }}
                            className="w-10 h-10 rounded-full object-cover shrink-0 bg-zinc-800 border border-[var(--border)]"
                        />
                        <div className="min-w-0">
                            <h3 className="text-sm font-semibold text-[var(--text-primary)] truncate">{item.name}</h3>
                            <p className="text-xs text-[var(--text-secondary)] font-normal truncate">{item.role || 'Cliente'}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                        <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                            item.is_active
                                ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                                : 'bg-zinc-500/10 text-zinc-400 border border-zinc-500/20'
                        }`}>
                            {item.is_active ? 'Ativo' : 'Inativo'}
                        </span>
                        {item.id && (
                            <Switch
                                checked={item.is_active}
                                onChange={() => onToggleActive(item.id!, item.is_active)}
                            />
                        )}
                    </div>
                </div>

                {/* Rating Stars */}
                <div className="flex items-center gap-1 mb-3">
                    {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                            key={star}
                            size={14}
                            className={star <= rating ? 'fill-amber-400 text-amber-400' : 'text-zinc-600'}
                        />
                    ))}
                </div>

                {/* Quote Text */}
                <div className="relative pl-3 border-l-2 border-emerald-500/30 mb-4">
                    <Quote size={14} className="text-emerald-500/40 mb-1" />
                    <p className="text-xs text-[var(--text-secondary)] font-normal leading-relaxed italic line-clamp-4">
                        &ldquo;{item.text}&rdquo;
                    </p>
                </div>
            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--border)] mt-2">
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onEdit(item)}
                    className="h-8 px-2.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                    <Edit2 size={14} className="mr-1" /> Editar
                </Button>
                <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => item.id && onDelete(item.id)}
                    className="h-8 px-2.5 text-xs"
                >
                    <Trash2 size={14} className="mr-1" /> Excluir
                </Button>
            </div>
        </div>
    );
};
