"use client";

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Recommendation, CatalogProduct } from '@/components/recommendations/types';

export function useRecommendations() {
    const [recs, setRecs] = useState<Recommendation[]>([]);
    const [catalogProducts, setCatalogProducts] = useState<CatalogProduct[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editingItem, setEditingItem] = useState<Partial<Recommendation>>({
        title: '',
        description: '',
        image: '',
        procedures: [],
        product_indexes: [0, 1],
        is_active: true,
        display_order: 0
    });

    const fetchData = async () => {
        setLoading(true);
        try {
            // Fetch recommendations
            const { data: recData } = await supabase
                .from('recommendations')
                .select('*')
                .order('display_order', { ascending: true });
            if (recData) setRecs(recData);

            // Fetch products catalog for matching
            const { data: prodData } = await supabase
                .from('products')
                .select('id, name, price, images, main_image, image_url');
            if (prodData) {
                const formatted: CatalogProduct[] = prodData.map((p: any) => ({
                    id: p.id,
                    name: p.name || 'Produto sem nome',
                    price: typeof p.price === 'number' ? p.price : parseFloat(p.price || '0'),
                    image: p.main_image || p.image_url || (Array.isArray(p.images) ? p.images[0] : null) || ''
                }));
                setCatalogProducts(formatted);
            }
        } catch (err) {
            console.error('Erro ao carregar dados de recomendações:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const toggleActive = async (id: number, currentStatus: boolean) => {
        try {
            const { error } = await supabase
                .from('recommendations')
                .update({ is_active: !currentStatus })
                .eq('id', id);
            if (!error) {
                setRecs(prev => prev.map(item => item.id === id ? { ...item, is_active: !currentStatus } : item));
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Tem certeza que deseja excluir esta recomendação?')) return;
        try {
            const { error } = await supabase.from('recommendations').delete().eq('id', id);
            if (!error) {
                setRecs(prev => prev.filter(item => item.id !== id));
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleOpenNew = () => {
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
    };

    const handleOpenEdit = (item: Recommendation) => {
        setEditingItem(item);
        setShowModal(true);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingItem.title) return alert('O título é obrigatório.');

        setSaving(true);
        try {
            if (editingItem.id) {
                const { error } = await supabase
                    .from('recommendations')
                    .update(editingItem)
                    .eq('id', editingItem.id);
                if (!error) await fetchData();
            } else {
                const { error } = await supabase
                    .from('recommendations')
                    .insert([{ ...editingItem, display_order: recs.length + 1 }]);
                if (!error) await fetchData();
            }
            setShowModal(false);
        } catch (err) {
            console.error(err);
        } finally {
            setSaving(false);
        }
    };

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
        handleSave
    };
}
