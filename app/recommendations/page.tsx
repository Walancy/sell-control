"use client";

import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/Button';
import { Plus } from 'lucide-react';
import { RecommendationCard } from '@/components/recommendations/RecommendationCard';
import { RecommendationModal } from '@/components/recommendations/RecommendationModal';
import { useRecommendations } from '@/hooks/useRecommendations';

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
        handleSave
    } = useRecommendations();

    return (
        <AppLayout title="Nossas Recomendações">
            <div style={{ padding: '1.5rem' }}>
                {/* Header Action Row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem' }}>
                    <div>
                        <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                            Cards de Recomendações
                        </h2>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>
                            Gerencie os cards e procedimentos recomendados exibidos na loja virtual
                        </p>
                    </div>

                    <Button variant="accent" onClick={handleOpenNew}>
                        <Plus size={18} /> Nova Recomendação
                    </Button>
                </div>

                {/* Recommendations E-commerce Grid */}
                {loading ? (
                    <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                        Carregando recomendações...
                    </div>
                ) : (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(4, 1fr)',
                        gap: '2rem 1.5rem'
                    }}>
                        {recs.map(item => (
                            <RecommendationCard
                                key={item.id}
                                item={item}
                                onEdit={handleOpenEdit}
                                onDelete={handleDelete}
                                onToggleActive={toggleActive}
                            />
                        ))}
                    </div>
                )}

                {/* Interactive E-commerce Editor Modal */}
                <RecommendationModal
                    isOpen={showModal}
                    onClose={() => setShowModal(false)}
                    editingItem={editingItem}
                    setEditingItem={setEditingItem}
                    onSave={handleSave}
                    catalogProducts={catalogProducts}
                    saving={saving}
                />
            </div>
        </AppLayout>
    );
}
