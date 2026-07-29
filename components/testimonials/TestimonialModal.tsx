"use client";

import React, { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Switch } from '@/components/ui/Switch';
import { Star, User, Loader2 } from 'lucide-react';
import { Testimonial } from './TestimonialCard';

interface TestimonialModalProps {
    isOpen: boolean;
    onClose: () => void;
    editingItem: Partial<Testimonial>;
    setEditingItem: React.Dispatch<React.SetStateAction<Partial<Testimonial>>>;
    onSave: (e: React.FormEvent) => void;
    saving: boolean;
}

export const TestimonialModal: React.FC<TestimonialModalProps> = ({
    isOpen,
    onClose,
    editingItem,
    setEditingItem,
    onSave,
    saving
}) => {
    const isEdit = !!editingItem.id;
    const rating = editingItem.rating || 5;

    const avatarUrl = editingItem.image || (
        editingItem.name
            ? `https://ui-avatars.com/api/?name=${encodeURIComponent(editingItem.name)}&background=27272a&color=fff`
            : ''
    );

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isEdit ? 'Editar Depoimento' : 'Novo Depoimento'}
            maxWidth="540px"
        >
            <form onSubmit={onSave} className="space-y-4 pt-2">
                {/* Avatar preview + Name */}
                <div className="flex items-center gap-4 bg-[var(--background)] p-3 rounded-lg border border-[var(--border)] mb-2">
                    <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 bg-zinc-800 border border-[var(--border)] flex items-center justify-center">
                        {avatarUrl ? (
                            <img src={avatarUrl} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                            <User size={24} className="text-zinc-500" />
                        )}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-xs text-[var(--text-secondary)] font-normal mb-0.5">Pré-visualização do Perfil</p>
                        <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                            {editingItem.name || 'Nome do Cliente'}
                        </p>
                    </div>
                </div>

                <Input
                    label="Nome do Cliente"
                    type="text"
                    placeholder="Ex: Isabela Rocha"
                    value={editingItem.name || ''}
                    onChange={e => setEditingItem(prev => ({ ...prev, name: e.target.value }))}
                    required
                />

                <Input
                    label="Cargo / Profissão / Subtítulo"
                    type="text"
                    placeholder="Ex: Cabeleireira Profissional ou Cliente Vip"
                    value={editingItem.role || ''}
                    onChange={e => setEditingItem(prev => ({ ...prev, role: e.target.value }))}
                />

                <Input
                    label="URL da Foto de Perfil (opcional)"
                    type="url"
                    placeholder="https://..."
                    value={editingItem.image || ''}
                    onChange={e => setEditingItem(prev => ({ ...prev, image: e.target.value }))}
                />

                {/* Rating Selector */}
                <div>
                    <label className="text-xs text-[var(--text-secondary)] font-normal block mb-1.5">
                        Avaliação (Estrelas)
                    </label>
                    <div className="flex items-center gap-1.5 bg-[var(--background)] p-2.5 rounded-lg border border-[var(--border)]">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <button
                                key={star}
                                type="button"
                                onClick={() => setEditingItem(prev => ({ ...prev, rating: star }))}
                                className="p-1 hover:scale-110 transition-transform focus:outline-none"
                            >
                                <Star
                                    size={20}
                                    className={star <= rating ? 'fill-amber-400 text-amber-400' : 'text-zinc-600'}
                                />
                            </button>
                        ))}
                        <span className="text-xs font-semibold text-[var(--text-primary)] ml-2">{rating}.0 / 5.0</span>
                    </div>
                </div>

                {/* Testimonial Text */}
                <div>
                    <label className="text-xs text-[var(--text-secondary)] font-normal block mb-1.5">
                        Depoimento / Avaliação
                    </label>
                    <textarea
                        rows={4}
                        placeholder="Digite o texto da citação ou opinião do cliente..."
                        value={editingItem.text || ''}
                        onChange={e => setEditingItem(prev => ({ ...prev, text: e.target.value }))}
                        required
                        className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg p-3 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-zinc-500 transition-colors resize-none font-normal"
                    />
                </div>

                {/* Status Switch */}
                <div className="flex items-center justify-between p-3 bg-[var(--background)] rounded-lg border border-[var(--border)]">
                    <div>
                        <p className="text-xs font-semibold text-[var(--text-primary)]">Status do Depoimento</p>
                        <p className="text-[11px] text-[var(--text-secondary)] font-normal">Exibir no e-commerce</p>
                    </div>
                    <Switch
                        checked={editingItem.is_active ?? true}
                        onChange={checked => setEditingItem(prev => ({ ...prev, is_active: checked }))}
                    />
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border)]">
                    <Button type="button" variant="ghost" onClick={onClose} disabled={saving}>
                        Cancelar
                    </Button>
                    <Button type="submit" variant="accent" disabled={saving}>
                        {saving ? <Loader2 size={16} className="animate-spin mr-1.5" /> : null}
                        {isEdit ? 'Atualizar Depoimento' : 'Salvar Depoimento'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
};
