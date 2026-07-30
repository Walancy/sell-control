"use client";

import React from 'react';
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
            maxWidth="520px"
        >
            <form onSubmit={onSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', paddingTop: '0.5rem' }}>
                {/* Profile Preview */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    backgroundColor: 'var(--background)',
                    padding: '0.75rem 1rem',
                    borderRadius: '12px',
                    border: '1px solid var(--border)'
                }}>
                    <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '12px',
                        overflow: 'hidden',
                        backgroundColor: 'rgba(255,255,255,0.05)',
                        border: '1px solid var(--border)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                    }}>
                        {avatarUrl ? (
                            <img src={avatarUrl} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                            <User size={24} style={{ color: 'var(--text-muted)' }} />
                        )}
                    </div>
                    <div style={{ overflow: 'hidden', flex: 1 }}>
                        <p style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', margin: 0 }}>
                            PRÉ-VISUALIZAÇÃO DO PERFIL
                        </p>
                        <p style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', margin: '0.1rem 0 0 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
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
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>
                        Avaliação (Estrelas)
                    </label>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        backgroundColor: 'var(--background)',
                        padding: '0.6rem 0.85rem',
                        borderRadius: '10px',
                        border: '1px solid var(--border)'
                    }}>
                        {[1, 2, 3, 4, 5].map((star) => (
                            <button
                                key={star}
                                type="button"
                                onClick={() => setEditingItem(prev => ({ ...prev, rating: star }))}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                    padding: '2px',
                                    display: 'flex',
                                    alignItems: 'center'
                                }}
                            >
                                <Star
                                    size={20}
                                    style={{
                                        color: star <= rating ? '#fbbf24' : 'var(--text-muted)',
                                        fill: star <= rating ? '#fbbf24' : 'none'
                                    }}
                                />
                            </button>
                        ))}
                        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginLeft: '0.5rem' }}>
                            {rating}.0 / 5.0
                        </span>
                    </div>
                </div>

                {/* Testimonial Text */}
                <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>
                        Depoimento / Avaliação
                    </label>
                    <textarea
                        rows={4}
                        placeholder="Digite o texto da opinião do cliente..."
                        value={editingItem.text || ''}
                        onChange={e => setEditingItem(prev => ({ ...prev, text: e.target.value }))}
                        required
                        style={{
                            width: '100%',
                            backgroundColor: 'var(--background)',
                            border: '1px solid var(--border)',
                            borderRadius: '10px',
                            padding: '0.75rem',
                            fontSize: '0.8rem',
                            color: 'var(--text-primary)',
                            outline: 'none',
                            resize: 'none',
                            boxSizing: 'border-box'
                        }}
                    />
                </div>

                {/* Active Switch */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.75rem 1rem',
                    backgroundColor: 'var(--background)',
                    borderRadius: '10px',
                    border: '1px solid var(--border)'
                }}>
                    <div>
                        <p style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
                            Status do Depoimento
                        </p>
                        <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', margin: '0.1rem 0 0 0' }}>
                            Exibir no e-commerce
                        </p>
                    </div>
                    <Switch
                        checked={editingItem.is_active ?? true}
                        onChange={checked => setEditingItem(prev => ({ ...prev, is_active: checked }))}
                    />
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
                    <Button type="button" variant="ghost" onClick={onClose} disabled={saving}>
                        Cancelar
                    </Button>
                    <Button type="submit" variant="accent" disabled={saving}>
                        {saving && <Loader2 size={16} className="animate-spin" style={{ marginRight: '6px' }} />}
                        {isEdit ? 'Atualizar Depoimento' : 'Salvar Depoimento'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
};
