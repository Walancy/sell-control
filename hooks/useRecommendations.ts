"use client";

import { useState, useEffect, useCallback } from 'react';
import { Recommendation, CatalogProduct } from '@/components/recommendations/types';
import { recommendationService } from '@/lib/services/recommendationService';
import { ToastMessage } from '@/components/ui/Toast';

export function useRecommendations() {
    const [recs, setRecs] = useState<Recommendation[]>([]);
    const [catalogProducts, setCatalogProducts] = useState<CatalogProduct[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [toasts, setToasts] = useState<ToastMessage[]>([]);
    const [confirmState, setConfirmState] = useState<{ isOpen: boolean; title: string; message: string; onConfirm: () => void }>({
        isOpen: false, title: '', message: '', onConfirm: () => {}
    });
    const [editingItem, setEditingItem] = useState<Partial<Recommendation>>({
        title: '',
        description: '',
        image: '',
        procedures: [],
        product_indexes: [0, 1],
        is_active: true,
        display_order: 0
    });

    const showToast = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
        setToasts(prev => [...prev, { id: Date.now().toString(), message, type }]);
    }, []);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [recData, prodData] = await Promise.all([
                recommendationService.getAll(),
                recommendationService.getCatalogProducts()
            ]);
            setRecs(recData);
            setCatalogProducts(prodData);
        } catch (err) {
            console.error('Erro ao carregar dados de recomendações:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const toggleActive = useCallback(async (id: number, currentStatus: boolean) => {
        try {
            await recommendationService.toggleStatus(id, !currentStatus);
            setRecs(prev => prev.map(item => item.id === id ? { ...item, is_active: !currentStatus } : item));
        } catch (err) {
            console.error('Erro ao alterar status:', err);
        }
    }, []);

    const handleDelete = useCallback((id: number) => {
        setConfirmState({
            isOpen: true,
            title: 'Excluir Recomendação',
            message: 'Tem certeza que deseja excluir esta recomendação?',
            onConfirm: async () => {
                try {
                    await recommendationService.delete(id);
                    setRecs(prev => prev.filter(item => item.id !== id));
                } catch (err) {
                    console.error('Erro ao excluir recomendação:', err);
                }
            }
        });
    }, []);

    const handleOpenNew = useCallback(() => {
        setEditingItem({
            title: '',
            description: '',
            image: '',
            procedures: [],
            product_indexes: [0, 1],
            is_active: true,
            display_order: recs.length + 1
        });
        setShowModal(true);
    }, [recs.length]);

    const handleOpenEdit = useCallback((item: Recommendation) => {
        setEditingItem(item);
        setShowModal(true);
    }, []);

    const handleSave = useCallback(async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingItem.title) { showToast('O título é obrigatório.', 'error'); return; }

        setSaving(true);
        try {
            if (editingItem.id) {
                await recommendationService.update(editingItem.id, editingItem);
            } else {
                await recommendationService.create({
                    title: editingItem.title,
                    description: editingItem.description || '',
                    image: editingItem.image || '',
                    procedures: editingItem.procedures || [],
                    product_indexes: editingItem.product_indexes || [],
                    is_active: editingItem.is_active ?? true,
                    display_order: recs.length + 1
                });
            }
            await fetchData();
            setShowModal(false);
        } catch (err) {
            console.error('Erro ao salvar recomendação:', err);
        } finally {
            setSaving(false);
        }
    }, [editingItem, recs.length, fetchData, showToast]);

    return {
        recs,
        catalogProducts,
        loading,
        saving,
        showModal,
        setShowModal,
        editingItem,
        setEditingItem,
        toggleActive,
        handleDelete,
        handleOpenNew,
        handleOpenEdit,
        handleSave,
        toasts,
        setToasts,
        confirmState,
        setConfirmState
    };
}
