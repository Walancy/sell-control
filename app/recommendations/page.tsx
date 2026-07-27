"use client";

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { AppLayout } from '@/components/layout/AppLayout';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Plus, Trash2, Edit2, X, Sparkles, Check } from 'lucide-react';

interface Recommendation {
    id?: number;
    title: string;
    description: string;
    image: string;
    procedures: string[];
    product_indexes?: number[];
    is_active: boolean;
    display_order: number;
}

export default function RecommendationsManagementPage() {
    const [recs, setRecs] = useState<Recommendation[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [procedureInput, setProcedureInput] = useState('');
    const [editingItem, setEditingItem] = useState<Partial<Recommendation>>({
        title: '',
        description: '',
        image: '',
        procedures: [],
        is_active: true,
        display_order: 0
    });

    const fetchRecs = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('recommendations')
                .select('*')
                .order('display_order', { ascending: true });
            if (!error && data) setRecs(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRecs();
    }, []);

    const toggleActive = async (id: number, currentStatus: boolean) => {
        try {
            const { error } = await supabase
                .from('recommendations')
                .update({ is_active: !currentStatus })
                .eq('id', id);
            if (!error) {
                setRecs(recs.map(item => item.id === id ? { ...item, is_active: !currentStatus } : item));
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Remover esta recomendação?')) return;
        try {
            const { error } = await supabase.from('recommendations').delete().eq('id', id);
            if (!error) setRecs(recs.filter(item => item.id !== id));
        } catch (err) {
            console.error(err);
        }
    };

    const addProcedure = () => {
        if (!procedureInput) return;
        setEditingItem({
            ...editingItem,
            procedures: [...(editingItem.procedures || []), procedureInput]
        });
        setProcedureInput('');
    };

    const removeProcedure = (index: number) => {
        const updated = [...(editingItem.procedures || [])];
        updated.splice(index, 1);
        setEditingItem({ ...editingItem, procedures: updated });
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingItem.title) return alert('O título é obrigatório.');

        try {
            if (editingItem.id) {
                const { error } = await supabase
                    .from('recommendations')
                    .update(editingItem)
                    .eq('id', editingItem.id);
                if (!error) fetchRecs();
            } else {
                const { error } = await supabase
                    .from('recommendations')
                    .insert([{ ...editingItem, display_order: recs.length + 1 }]);
                if (!error) fetchRecs();
            }
            setShowModal(false);
            setEditingItem({ title: '', description: '', image: '', procedures: [], is_active: true, display_order: 0 });
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <AppLayout title="Nossas Recomendações & Modal">
            <div style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <Button
                        variant="accent"
                        onClick={() => {
                            setEditingItem({ title: '', description: '', image: '', procedures: [], is_active: true, display_order: recs.length + 1 });
                            setShowModal(true);
                        }}
                    >
                        <Plus size={18} /> Nova Recomendação
                    </Button>
                </div>

                {loading ? (
                    <div style={{ padding: '2rem', textAlign: 'center' }}>Carregando recomendações...</div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem' }}>
                        {recs.map(item => (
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
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            <img
                                                src={item.image || 'https://images.unsplash.com/photo-1560869713-7d0a29430803?w=100&h=100&fit=crop'}
                                                alt={item.title}
                                                style={{ width: '48px', height: '48px', borderRadius: '8px', objectFit: 'cover' }}
                                            />
                                            <div>
                                                <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{item.title}</h3>
                                                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                                    {item.procedures?.length || 0} procedimentos no modal
                                                </span>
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

                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                                        {item.description}
                                    </p>

                                    {item.procedures && item.procedures.length > 0 && (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                                            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-primary)' }}>Procedimentos Recomendados:</span>
                                            {item.procedures.slice(0, 3).map((proc, i) => (
                                                <div key={i} style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                                    <Check size={12} color="#22c55e" /> {proc}
                                                </div>
                                            ))}
                                            {item.procedures.length > 3 && (
                                                <span style={{ fontSize: '0.7rem', color: '#ff6b00' }}>+{item.procedures.length - 3} mais...</span>
                                            )}
                                        </div>
                                    )}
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
                            maxWidth: '550px',
                            width: '100%',
                            maxHeight: '90vh',
                            overflowY: 'auto'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                                    {editingItem.id ? 'Editar Recomendação' : 'Nova Recomendação'}
                                </h2>
                                <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <Input
                                    label="Título do Tratamento"
                                    type="text"
                                    placeholder="Ex: Loiro recém descolorido"
                                    value={editingItem.title || ''}
                                    onChange={e => setEditingItem({ ...editingItem, title: e.target.value })}
                                    required
                                />

                                <div>
                                    <label className="label">Descrição Curta</label>
                                    <textarea
                                        rows={2}
                                        placeholder="Ex: Cuidados especiais para manter o tom vibrante..."
                                        value={editingItem.description || ''}
                                        onChange={e => setEditingItem({ ...editingItem, description: e.target.value })}
                                        className="input"
                                    />
                                </div>

                                <Input
                                    label="Imagem do Card"
                                    type="text"
                                    placeholder="Caminho ou URL (ex: /Loiro recém descolorido..png ou https://...)"
                                    value={editingItem.image || ''}
                                    onChange={e => setEditingItem({ ...editingItem, image: e.target.value })}
                                />

                                <div>
                                    <label className="label">Procedimentos no Modal</label>
                                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.3rem', marginBottom: '0.5rem' }}>
                                        <input
                                            type="text"
                                            placeholder="Ex: Hidratação profunda semanal"
                                            value={procedureInput}
                                            onChange={e => setProcedureInput(e.target.value)}
                                            className="input"
                                            style={{ flex: 1 }}
                                        />
                                        <Button type="button" variant="accent" onClick={addProcedure}>
                                            Adicionar
                                        </Button>
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                                        {(editingItem.procedures || []).map((proc, idx) => (
                                            <div key={idx} style={{ fontSize: '0.8rem', backgroundColor: 'rgba(255, 255, 255, 0.05)', padding: '0.4rem 0.75rem', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <span>• {proc}</span>
                                                <X size={14} style={{ cursor: 'pointer', color: '#ef4444' }} onClick={() => removeProcedure(idx)} />
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                                    <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>
                                        Cancelar
                                    </Button>
                                    <Button type="submit" variant="accent">
                                        Salvar Recomendação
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
