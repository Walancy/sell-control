"use client";

import React, { useState, useMemo } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { RecommendationCard } from '@/components/recommendations/RecommendationCard';
import { RecommendationModal } from '@/components/recommendations/RecommendationModal';
import { RecommendationKpiStrip } from '@/components/recommendations/RecommendationKpiStrip';
import { RecommendationToolbar } from '@/components/recommendations/RecommendationToolbar';
import { useRecommendations } from '@/hooks/useRecommendations';
import { getRecTranslation } from '@/lib/i18n/recommendationsTranslations';
import { Sparkles } from 'lucide-react';
import { LoadingBar } from '@/components/ui/LoadingBar';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { ToastContainer } from '@/components/ui/Toast';

export default function RecommendationsManagementPage() {
    const {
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
    } = useRecommendations();

    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState<'all' | 'active' | 'inactive'>('all');
    const t = useMemo(() => getRecTranslation('pt'), []);

    const activeCount = useMemo(() => recs.filter(r => r.is_active).length, [recs]);
    const inactiveCount = useMemo(() => recs.filter(r => !r.is_active).length, [recs]);

    const totalLinkedProducts = useMemo(() => {
        const productIndexesSet = new Set<number>();
        recs.forEach(r => {
            (r.product_indexes || []).forEach(idx => productIndexesSet.add(idx));
        });
        return productIndexesSet.size;
    }, [recs]);

    const filteredRecs = useMemo(() => {
        return recs.filter(r => {
            const matchesSearch = (r.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (r.description || '').toLowerCase().includes(searchTerm.toLowerCase());
            let matchesTab = true;
            if (activeTab === 'active') matchesTab = !!r.is_active;
            if (activeTab === 'inactive') matchesTab = !r.is_active;
            return matchesSearch && matchesTab;
        });
    }, [recs, searchTerm, activeTab]);

    if (loading) {
        return (
            <AppLayout>
                <LoadingBar />
            </AppLayout>
        );
    }

    return (
        <AppLayout>
            <ToastContainer toasts={toasts} onClose={id => setToasts(prev => prev.filter(t => t.id !== id))} />
            <div className="animate-fade-in">
                <RecommendationKpiStrip
                    totalCount={recs.length}
                    activeCount={activeCount}
                    inactiveCount={inactiveCount}
                    totalLinkedProducts={totalLinkedProducts}
                    activeTab={activeTab}
                    onSelectTab={setActiveTab}
                    t={t}
                />

                <RecommendationToolbar
                    activeTab={activeTab}
                    onSelectTab={setActiveTab}
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                    onNewRecommendation={handleOpenNew}
                    totalCount={recs.length}
                    activeCount={activeCount}
                    inactiveCount={inactiveCount}
                    t={t}
                />

                {filteredRecs.length === 0 ? (
                    <div style={{
                        padding: '2.5rem 1.25rem',
                        textAlign: 'center',
                        backgroundColor: 'var(--card-bg)',
                        border: '1px solid var(--border)',
                        borderRadius: '12px'
                    }}>
                        <Sparkles size={32} style={{ color: 'var(--text-muted)', margin: '0 auto 0.5rem auto' }} />
                        <p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
                            {t.noRecommendationsFound}
                        </p>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                            {t.adjustSearchOrAdd}
                        </p>
                    </div>
                ) : (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                        gap: '1.5rem',
                        width: '100%'
                    }}>
                        {filteredRecs.map(item => (
                            <RecommendationCard
                                key={item.id}
                                item={item}
                                onEdit={handleOpenEdit}
                                onDelete={handleDelete}
                                onToggleActive={toggleActive}
                                t={t}
                            />
                        ))}
                    </div>
                )}

                <RecommendationModal
                    isOpen={showModal}
                    onClose={() => setShowModal(false)}
                    editingItem={editingItem}
                    setEditingItem={setEditingItem}
                    onSave={handleSave}
                    catalogProducts={catalogProducts}
                    saving={saving}
                />

                <ConfirmModal
                    isOpen={confirmState.isOpen}
                    onClose={() => setConfirmState(prev => ({ ...prev, isOpen: false }))}
                    onConfirm={confirmState.onConfirm}
                    title={confirmState.title}
                    message={confirmState.message}
                />
            </div>
        </AppLayout>
    );
}
