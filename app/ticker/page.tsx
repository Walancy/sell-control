"use client";

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { AppLayout } from '@/components/layout/AppLayout';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Plus, Trash2, Edit2, X, Megaphone } from 'lucide-react';

interface TickerItem {
    id?: number;
    text: string;
    bold_text?: string;
    tag?: string;
    link?: string;
    is_active: boolean;
    display_order: number;
}

export default function TickerManagementPage() {
    const [items, setItems] = useState<TickerItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingItem, setEditingItem] = useState<Partial<TickerItem>>({
        text: '',
        bold_text: '',
        is_active: true,
        display_order: 0
    });

    const fetchTicker = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('header_ticker')
                .select('*')
                .order('display_order', { ascending: true });
            if (!error && data) setItems(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTicker();
    }, []);

    const toggleActive = async (id: number, currentStatus: boolean) => {
        try {
            const { error } = await supabase
                .from('header_ticker')
                .update({ is_active: !currentStatus })
                .eq('id', id);
            if (!error) {
                setItems(items.map(item => item.id === id ? { ...item, is_active: !currentStatus } : item));
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Remover esta mensagem da header?')) return;
        try {
            const { error } = await supabase.from('header_ticker').delete().eq('id', id);
            if (!error) setItems(items.filter(item => item.id !== id));
        } catch (err) {
            console.error(err);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingItem.text) return alert('Informe o texto da mensagem.');

        try {
            if (editingItem.id) {
                const { error } = await supabase
                    .from('header_ticker')
                    .update(editingItem)
                    .eq('id', editingItem.id);
                if (!error) fetchTicker();
            } else {
                const { error } = await supabase
                    .from('header_ticker')
                    .insert([{ ...editingItem, display_order: items.length + 1 }]);
                if (!error) fetchTicker();
            }
            setShowModal(false);
            setEditingItem({ text: '', bold_text: '', is_active: true, display_order: 0 });
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <AppLayout title="Avisos do Topo da Header">
            <div style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <Button
                        variant="accent"
                        onClick={() => {
                            setEditingItem({ text: '', bold_text: '', is_active: true, display_order: items.length + 1 });
                            setShowModal(true);
                        }}
                    >
                        <Plus size={18} /> Novo Aviso
                    </Button>
                </div>

                {loading ? (
                    <div style={{ padding: '2rem', textAlign: 'center' }}>Carregando avisos...</div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {items.map(item => (
                            <div key={item.id} style={{
                                backgroundColor: 'var(--card-bg)',
                                border: '1px solid var(--border)',
                                borderRadius: '10px',
                                padding: '1rem 1.25rem',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                boxShadow: '0 2px 5px rgba(0,0,0,0.03)'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <div style={{ padding: '0.5rem', borderRadius: '8px', backgroundColor: 'rgba(255,107,0,0.1)', color: '#ff6b00' }}>
                                        <Megaphone size={20} />
                                    </div>
                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            {item.bold_text && (
                                                <span style={{ fontWeight: 800, backgroundColor: 'rgba(255, 255, 255, 0.05)', padding: '0.15rem 0.4rem', borderRadius: '4px', fontSize: '0.8rem' }}>
                                                    {item.bold_text}
                                                </span>
                                            )}
                                            <span style={{ fontSize: '0.9rem' }}>{item.text}</span>
                                        </div>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <button
                                        onClick={() => item.id && toggleActive(item.id, item.is_active)}
                                        style={{
                                            backgroundColor: item.is_active ? '#22c55e' : '#6b7280',
                                            color: '#fff',
                                            border: 'none',
                                            borderRadius: '20px',
                                            padding: '0.25rem 0.75rem',
                                            fontSize: '0.75rem',
                                            fontWeight: 600,
                                            cursor: 'pointer'
                                        }}
                                    >
                                        {item.is_active ? 'Ativo' : 'Inativo'}
                                    </button>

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
                            maxWidth: '450px',
                            width: '100%'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                                    {editingItem.id ? 'Editar Aviso' : 'Novo Aviso'}
                                </h2>
                                <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <Input
                                    label="Texto Destacado (Negrito)"
                                    type="text"
                                    placeholder="Ex: FRETE GRÁTIS ou 5% OFF"
                                    value={editingItem.bold_text || ''}
                                    onChange={e => setEditingItem({ ...editingItem, bold_text: e.target.value })}
                                />

                                <Input
                                    label="Texto Complementar"
                                    type="text"
                                    placeholder="Ex: para todo o Brasil ou no PIX"
                                    value={editingItem.text || ''}
                                    onChange={e => setEditingItem({ ...editingItem, text: e.target.value })}
                                    required
                                />

                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                                    <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>
                                        Cancelar
                                    </Button>
                                    <Button type="submit" variant="accent">
                                        Salvar Aviso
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
