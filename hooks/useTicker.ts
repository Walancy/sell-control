import { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/lib/supabase';
import { TickerItem } from '@/components/ticker/types';
import { ToastMessage } from '@/components/ui/Toast';

export function useTicker() {
    const [items, setItems] = useState<TickerItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState<'all' | 'active' | 'inactive'>('all');
    const [showModal, setShowModal] = useState(false);
    const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
    const [toasts, setToasts] = useState<ToastMessage[]>([]);
    const [sortKey, setSortKey] = useState<keyof TickerItem | ''>('display_order');
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
    const [deleteModalState, setDeleteModalState] = useState<{ isOpen: boolean; id: number | null }>({ isOpen: false, id: null });
    const [editingItem, setEditingItem] = useState<Partial<TickerItem>>({ text: '', bold_text: '', link: '', is_active: true, display_order: 1 });

    const activeCount = useMemo(() => items.filter(i => i.is_active).length, [items]);
    const inactiveCount = useMemo(() => items.length - activeCount, [items, activeCount]);

    const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
        setToasts(prev => [...prev, { id: Date.now().toString(), message, type }]);
    };

    const fetchTicker = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase.from('header_ticker').select('*').order('display_order', { ascending: true });
            if (!error && data) setItems(data);
            else if (error) showToast('Erro ao carregar avisos', 'error');
        } catch {
            showToast('Falha ao comunicar com o servidor', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchTicker(); }, []);

    const handleSort = (key: keyof TickerItem) => {
        if (sortKey === key) setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
        else { setSortKey(key); setSortDirection('asc'); }
    };

    const filteredItems = useMemo(() => {
        let list = items.filter(item => {
            const matchesSearch = !searchTerm ||
                item.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (item.bold_text && item.bold_text.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (item.link && item.link.toLowerCase().includes(searchTerm.toLowerCase()));
            const matchesTab = activeTab === 'all' ||
                (activeTab === 'active' && item.is_active) ||
                (activeTab === 'inactive' && !item.is_active);
            return matchesSearch && matchesTab;
        });

        if (sortKey) {
            list = [...list].sort((a, b) => {
                const valA = a[sortKey] ?? '';
                const valB = b[sortKey] ?? '';
                if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
                if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
                return 0;
            });
        }
        return list;
    }, [items, searchTerm, activeTab, sortKey, sortDirection]);

    const toggleActive = async (id: number, currentStatus: boolean) => {
        try {
            const { error } = await supabase.from('header_ticker').update({ is_active: !currentStatus }).eq('id', id);
            if (!error) {
                setItems(prev => prev.map(item => item.id === id ? { ...item, is_active: !currentStatus } : item));
                showToast(`Aviso ${!currentStatus ? 'ativado' : 'desativado'} com sucesso!`);
            }
        } catch { showToast('Erro ao alterar status do aviso', 'error'); }
    };

    const confirmDelete = async () => {
        if (!deleteModalState.id) return;
        try {
            const { error } = await supabase.from('header_ticker').delete().eq('id', deleteModalState.id);
            if (!error) {
                setItems(prev => prev.filter(item => item.id !== deleteModalState.id));
                setSelectedIds(prev => { const next = new Set(prev); next.delete(deleteModalState.id!); return next; });
                showToast('Aviso removido com sucesso!');
            }
        } catch { showToast('Erro ao remover aviso', 'error'); }
        finally { setDeleteModalState({ isOpen: false, id: null }); }
    };

    const handleBulkDelete = async () => {
        if (selectedIds.size === 0) return;
        try {
            const idsArray = Array.from(selectedIds);
            const { error } = await supabase.from('header_ticker').delete().in('id', idsArray);
            if (!error) {
                setItems(prev => prev.filter(item => !selectedIds.has(item.id!)));
                setSelectedIds(new Set());
                showToast(`${idsArray.length} avisos removidos!`);
            }
        } catch { showToast('Erro ao excluir em lote', 'error'); }
    };

    const handleBulkToggleActive = async (status: boolean) => {
        if (selectedIds.size === 0) return;
        try {
            const idsArray = Array.from(selectedIds);
            const { error } = await supabase.from('header_ticker').update({ is_active: status }).in('id', idsArray);
            if (!error) {
                setItems(prev => prev.map(item => selectedIds.has(item.id!) ? { ...item, is_active: status } : item));
                setSelectedIds(new Set());
                showToast(`Avisos ${status ? 'ativados' : 'desativados'} com sucesso!`);
            }
        } catch { showToast('Erro ao atualizar em lote', 'error'); }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingItem.text) return showToast('Informe o texto do aviso.', 'error');
        setSaving(true);
        try {
            const { id, ...restPayload } = editingItem;

            // Remove any keys with undefined values
            const cleanPayload: Record<string, unknown> = {};
            Object.entries(restPayload).forEach(([key, val]) => {
                if (val !== undefined && val !== '') {
                    cleanPayload[key] = val;
                }
            });

            if (id) {
                let { error } = await supabase.from('header_ticker').update(cleanPayload).eq('id', id);
                if (error) {
                    // Fallback to core columns if database schema lacks extended fields
                    const corePayload = {
                        text: String(cleanPayload.text || ''),
                        bold_text: String(cleanPayload.bold_text || ''),
                        link: String(cleanPayload.link || ''),
                        is_active: Boolean(cleanPayload.is_active ?? true),
                        display_order: Number(cleanPayload.display_order ?? 1)
                    };
                    const { error: retryErr } = await supabase.from('header_ticker').update(corePayload).eq('id', id);
                    if (retryErr) {
                        console.error('Error updating header_ticker:', retryErr);
                        showToast(`Erro ao atualizar aviso: ${retryErr.message}`, 'error');
                    } else {
                        showToast('Aviso atualizado!');
                        fetchTicker();
                        setShowModal(false);
                    }
                } else {
                    showToast('Aviso atualizado!');
                    fetchTicker();
                    setShowModal(false);
                }
            } else {
                cleanPayload.display_order = cleanPayload.display_order || (items.length + 1);
                let { error } = await supabase.from('header_ticker').insert([cleanPayload]);
                if (error) {
                    // Fallback to core columns if database schema lacks extended fields or returned 409 conflict
                    const corePayload = {
                        text: String(cleanPayload.text || ''),
                        bold_text: String(cleanPayload.bold_text || ''),
                        link: String(cleanPayload.link || ''),
                        is_active: Boolean(cleanPayload.is_active ?? true),
                        display_order: Number(cleanPayload.display_order ?? 1)
                    };
                    const { error: retryErr } = await supabase.from('header_ticker').insert([corePayload]);
                    if (retryErr) {
                        console.error('Error inserting header_ticker:', retryErr);
                        showToast(`Erro ao criar aviso: ${retryErr.message}`, 'error');
                    } else {
                        showToast('Novo aviso criado!');
                        fetchTicker();
                        setShowModal(false);
                    }
                } else {
                    showToast('Novo aviso criado!');
                    fetchTicker();
                    setShowModal(false);
                }
            }
        } catch { showToast('Erro ao salvar aviso', 'error'); }
        finally { setSaving(false); }
    };

    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) setSelectedIds(new Set(filteredItems.map(i => i.id!).filter(Boolean)));
        else setSelectedIds(new Set());
    };

    const handleSelectRow = (id: number) => {
        setSelectedIds(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id); else next.add(id);
            return next;
        });
    };

    return {
        items, loading, saving, searchTerm, setSearchTerm, activeTab, setActiveTab,
        showModal, setShowModal, selectedIds, toasts, setToasts, sortKey, sortDirection,
        deleteModalState, setDeleteModalState, editingItem, setEditingItem, activeCount,
        inactiveCount, filteredItems, handleSort, toggleActive, confirmDelete, handleBulkDelete,
        handleBulkToggleActive, handleSave, handleSelectAll, handleSelectRow
    };
}
