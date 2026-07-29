"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/lib/supabase';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/Button';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { ToastContainer, ToastMessage } from '@/components/ui/Toast';
import { Plus, MessageSquare, RefreshCw } from 'lucide-react';
import { TestimonialsStats } from '@/components/testimonials/TestimonialsStats';
import { TestimonialsToolbar } from '@/components/testimonials/TestimonialsToolbar';
import { TestimonialCard, Testimonial } from '@/components/testimonials/TestimonialCard';
import { TestimonialModal } from '@/components/testimonials/TestimonialModal';

export default function TestimonialsManagementPage() {
    const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
    const [showModal, setShowModal] = useState(false);
    const [toasts, setToasts] = useState<ToastMessage[]>([]);
    const [deleteModalState, setDeleteModalState] = useState<{ isOpen: boolean; id: number | null }>({
        isOpen: false, id: null
    });
    const [editingItem, setEditingItem] = useState<Partial<Testimonial>>({
        name: '', role: '', text: '', image: '', rating: 5, is_active: true, display_order: 0
    });

    const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
        setToasts(prev => [...prev, { id: Date.now().toString(), message, type }]);
    };

    const fetchTestimonials = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('testimonials')
                .select('*')
                .order('display_order', { ascending: true });
            if (!error && data) setTestimonials(data);
            else if (error) showToast('Erro ao carregar depoimentos', 'error');
        } catch (err) {
            showToast('Falha ao comunicar com o servidor', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTestimonials();
    }, []);

    const filteredTestimonials = useMemo(() => {
        return testimonials.filter(t => {
            const matchesSearch = !searchTerm ||
                t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (t.role && t.role.toLowerCase().includes(searchTerm.toLowerCase())) ||
                t.text.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesStatus = statusFilter === 'all' ||
                (statusFilter === 'active' && t.is_active) ||
                (statusFilter === 'inactive' && !t.is_active);
            return matchesSearch && matchesStatus;
        });
    }, [testimonials, searchTerm, statusFilter]);

    const toggleActive = async (id: number, currentStatus: boolean) => {
        try {
            const { error } = await supabase.from('testimonials').update({ is_active: !currentStatus }).eq('id', id);
            if (!error) {
                setTestimonials(prev => prev.map(item => item.id === id ? { ...item, is_active: !currentStatus } : item));
                showToast(`Depoimento ${!currentStatus ? 'ativado' : 'desativado'} com sucesso!`);
            }
        } catch (err) {
            showToast('Erro ao alterar status', 'error');
        }
    };

    const confirmDelete = async () => {
        if (!deleteModalState.id) return;
        try {
            const { error } = await supabase.from('testimonials').delete().eq('id', deleteModalState.id);
            if (!error) {
                setTestimonials(prev => prev.filter(item => item.id !== deleteModalState.id));
                showToast('Depoimento removido com sucesso!');
            }
        } catch (err) {
            showToast('Erro ao remover depoimento', 'error');
        } finally {
            setDeleteModalState({ isOpen: false, id: null });
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingItem.name || !editingItem.text) return showToast('Nome e texto são obrigatórios.', 'error');
        setSaving(true);
        try {
            if (editingItem.id) {
                const { error } = await supabase.from('testimonials').update(editingItem).eq('id', editingItem.id);
                if (!error) {
                    showToast('Depoimento atualizado!');
                    fetchTestimonials();
                    setShowModal(false);
                }
            } else {
                const { error } = await supabase.from('testimonials').insert([{ ...editingItem, display_order: testimonials.length + 1 }]);
                if (!error) {
                    showToast('Novo depoimento criado!');
                    fetchTestimonials();
                    setShowModal(false);
                }
            }
        } catch (err) {
            showToast('Erro ao salvar depoimento', 'error');
        } finally {
            setSaving(false);
        }
    };

    return (
        <AppLayout title="Depoimentos & Opiniões de Clientes">
            <ToastContainer toasts={toasts} onClose={id => setToasts(prev => prev.filter(t => t.id !== id))} />
            <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
                <TestimonialsStats testimonials={testimonials} />

                <TestimonialsToolbar
                    searchTerm={searchTerm}
                    setSearchTerm={setSearchTerm}
                    statusFilter={statusFilter}
                    setStatusFilter={setStatusFilter}
                    onOpenNew={() => {
                        setEditingItem({ name: '', role: '', text: '', image: '', rating: 5, is_active: true, display_order: testimonials.length + 1 });
                        setShowModal(true);
                    }}
                />

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-16 bg-[var(--card-bg)] rounded-xl border border-[var(--border)] text-[var(--text-secondary)]">
                        <RefreshCw size={24} className="animate-spin mb-3 text-emerald-500" />
                        <p className="text-xs font-normal">Carregando depoimentos...</p>
                    </div>
                ) : filteredTestimonials.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredTestimonials.map(item => (
                            <TestimonialCard
                                key={item.id}
                                item={item}
                                onToggleActive={toggleActive}
                                onEdit={item => { setEditingItem(item); setShowModal(true); }}
                                onDelete={id => setDeleteModalState({ isOpen: true, id })}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-16 bg-[var(--card-bg)] rounded-xl border border-[var(--border)] text-center p-6">
                        <div className="w-12 h-12 rounded-full bg-zinc-800/50 border border-[var(--border)] flex items-center justify-center mb-3 text-[var(--text-secondary)]">
                            <MessageSquare size={24} />
                        </div>
                        <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-1">
                            {searchTerm ? 'Nenhum resultado encontrado' : 'Nenhum depoimento cadastrado'}
                        </h3>
                        <p className="text-xs text-[var(--text-secondary)] font-normal max-w-sm mb-4">
                            {searchTerm ? 'Tente buscar por outros termos.' : 'Adicione depoimentos reais dos seus clientes.'}
                        </p>
                        {!searchTerm && (
                            <Button variant="accent" onClick={() => setShowModal(true)} className="h-8 text-xs">
                                <Plus size={14} className="mr-1.5" /> Adicionar Primeiro Depoimento
                            </Button>
                        )}
                    </div>
                )}
            </div>

            <TestimonialModal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                editingItem={editingItem}
                setEditingItem={setEditingItem}
                onSave={handleSave}
                saving={saving}
            />

            <ConfirmModal
                isOpen={deleteModalState.isOpen}
                onClose={() => setDeleteModalState({ isOpen: false, id: null })}
                onConfirm={confirmDelete}
                title="Excluir Depoimento"
                message="Tem certeza que deseja remover este depoimento? Esta ação não poderá ser desfeita."
                confirmText="Excluir"
                cancelText="Cancelar"
                type="danger"
            />
        </AppLayout>
    );
}
