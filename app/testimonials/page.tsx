"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/lib/supabase';
import { AppLayout } from '@/components/layout/AppLayout';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { ToastContainer, ToastMessage } from '@/components/ui/Toast';
import { TestimonialsStats } from '@/components/testimonials/TestimonialsStats';
import { TestimonialsToolbar } from '@/components/testimonials/TestimonialsToolbar';
import { TestimonialsGrid } from '@/components/testimonials/TestimonialsGrid';
import { Testimonial } from '@/components/testimonials/TestimonialCard';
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

    const activeCount = useMemo(() => testimonials.filter(t => t.is_active).length, [testimonials]);
    const inactiveCount = useMemo(() => testimonials.length - activeCount, [testimonials, activeCount]);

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

    const handleOpenNew = () => {
        setEditingItem({ name: '', role: '', text: '', image: '', rating: 5, is_active: true, display_order: testimonials.length + 1 });
        setShowModal(true);
    };

    return (
        <AppLayout title="Depoimentos & Opiniões de Clientes">
            <ToastContainer toasts={toasts} onClose={id => setToasts(prev => prev.filter(t => t.id !== id))} />
            <div style={{ padding: '0.5rem' }}>
                <TestimonialsStats testimonials={testimonials} />

                <TestimonialsToolbar
                    searchTerm={searchTerm}
                    setSearchTerm={setSearchTerm}
                    statusFilter={statusFilter}
                    setStatusFilter={setStatusFilter}
                    totalCount={testimonials.length}
                    activeCount={activeCount}
                    inactiveCount={inactiveCount}
                    onOpenNew={handleOpenNew}
                />

                <TestimonialsGrid
                    loading={loading}
                    filteredTestimonials={filteredTestimonials}
                    searchTerm={searchTerm}
                    toggleActive={toggleActive}
                    onEdit={item => { setEditingItem(item); setShowModal(true); }}
                    onDelete={id => setDeleteModalState({ isOpen: true, id })}
                    onOpenNew={handleOpenNew}
                />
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
