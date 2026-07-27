"use client";

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { AppLayout } from '@/components/layout/AppLayout';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Plus, Trash2, Edit2, X, MessageSquare, User } from 'lucide-react';

interface Testimonial {
    id?: number;
    name: string;
    role?: string;
    text: string;
    image?: string;
    is_active: boolean;
    display_order: number;
}

export default function TestimonialsManagementPage() {
    const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingItem, setEditingItem] = useState<Partial<Testimonial>>({
        name: '',
        role: '',
        text: '',
        image: '',
        is_active: true,
        display_order: 0
    });

    const fetchTestimonials = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('testimonials')
                .select('*')
                .order('display_order', { ascending: true });
            if (!error && data) setTestimonials(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTestimonials();
    }, []);

    const toggleActive = async (id: number, currentStatus: boolean) => {
        try {
            const { error } = await supabase
                .from('testimonials')
                .update({ is_active: !currentStatus })
                .eq('id', id);
            if (!error) {
                setTestimonials(testimonials.map(item => item.id === id ? { ...item, is_active: !currentStatus } : item));
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Remover este depoimento de cliente?')) return;
        try {
            const { error } = await supabase.from('testimonials').delete().eq('id', id);
            if (!error) setTestimonials(testimonials.filter(item => item.id !== id));
        } catch (err) {
            console.error(err);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingItem.name || !editingItem.text) return alert('Nome e depoimento são obrigatórios.');

        try {
            if (editingItem.id) {
                const { error } = await supabase
                    .from('testimonials')
                    .update(editingItem)
                    .eq('id', editingItem.id);
                if (!error) fetchTestimonials();
            } else {
                const { error } = await supabase
                    .from('testimonials')
                    .insert([{ ...editingItem, display_order: testimonials.length + 1 }]);
                if (!error) fetchTestimonials();
            }
            setShowModal(false);
            setEditingItem({ name: '', role: '', text: '', image: '', is_active: true, display_order: 0 });
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <AppLayout title="Depoimentos & Opiniões de Clientes">
            <div style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <Button
                        variant="accent"
                        onClick={() => {
                            setEditingItem({ name: '', role: '', text: '', image: '', is_active: true, display_order: testimonials.length + 1 });
                            setShowModal(true);
                        }}
                    >
                        <Plus size={18} /> Novo Depoimento
                    </Button>
                </div>

                {loading ? (
                    <div style={{ padding: '2rem', textAlign: 'center' }}>Carregando depoimentos...</div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.25rem' }}>
                        {testimonials.map(item => (
                            <div key={item.id} style={{
                                backgroundColor: 'var(--card-bg)',
                                border: '1px solid var(--border)',
                                borderRadius: '12px',
                                padding: '1.25rem',
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'space-between',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
                            }}>
                                <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            <img
                                                src={item.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(item.name)}&background=333&color=fff`}
                                                alt={item.name}
                                                style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover' }}
                                            />
                                            <div>
                                                <h3 style={{ fontSize: '0.95rem', fontWeight: 700 }}>{item.name}</h3>
                                                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{item.role || 'Cliente'}</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => item.id && toggleActive(item.id, item.is_active)}
                                            style={{
                                                backgroundColor: item.is_active ? '#22c55e' : '#6b7280',
                                                color: '#fff',
                                                border: 'none',
                                                borderRadius: '20px',
                                                padding: '0.2rem 0.6rem',
                                                fontSize: '0.7rem',
                                                fontWeight: 600,
                                                cursor: 'pointer'
                                            }}
                                        >
                                            {item.is_active ? 'Ativo' : 'Inativo'}
                                        </button>
                                    </div>

                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontStyle: 'italic', lineHeight: 1.5 }}>
                                        &ldquo;{item.text}&rdquo;
                                    </p>
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => {
                                            setEditingItem(item);
                                            setShowModal(true);
                                        }}
                                    >
                                        <Edit2 size={16} />
                                    </Button>
                                    <Button
                                        variant="destructive"
                                        size="sm"
                                        onClick={() => item.id && handleDelete(item.id)}
                                    >
                                        <Trash2 size={16} />
                                    </Button>
                                </div>
                            </div>
                        ))}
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
                            maxWidth: '500px',
                            width: '100%'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                                    {editingItem.id ? 'Editar Depoimento' : 'Novo Depoimento'}
                                </h2>
                                <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <Input
                                    label="Nome do Cliente"
                                    type="text"
                                    placeholder="Ex: Isabela Rocha"
                                    value={editingItem.name || ''}
                                    onChange={e => setEditingItem({ ...editingItem, name: e.target.value })}
                                    required
                                />

                                <Input
                                    label="Cargo / Profissão / Subtítulo"
                                    type="text"
                                    placeholder="Ex: Cabeleireira Profissional ou Cliente"
                                    value={editingItem.role || ''}
                                    onChange={e => setEditingItem({ ...editingItem, role: e.target.value })}
                                />

                                <Input
                                    label="URL da Foto de Perfil"
                                    type="text"
                                    placeholder="https://..."
                                    value={editingItem.image || ''}
                                    onChange={e => setEditingItem({ ...editingItem, image: e.target.value })}
                                />

                                <div>
                                    <label className="label">Depoimento / Avaliação</label>
                                    <textarea
                                        rows={4}
                                        placeholder="Digite o texto da opinião do cliente..."
                                        value={editingItem.text || ''}
                                        onChange={e => setEditingItem({ ...editingItem, text: e.target.value })}
                                        required
                                        className="input"
                                    />
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                                    <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>
                                        Cancelar
                                    </Button>
                                    <Button type="submit" variant="accent">
                                        Salvar Depoimento
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
