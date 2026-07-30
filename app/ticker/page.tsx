"use client";

import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { ToastContainer } from '@/components/ui/Toast';
import { TickerStats } from '@/components/ticker/TickerStats';
import { TickerToolbar } from '@/components/ticker/TickerToolbar';
import { TickerTable } from '@/components/ticker/TickerTable';
import { TickerModal } from '@/components/ticker/TickerModal';
import { useTicker } from '@/hooks/useTicker';

export default function TickerManagementPage() {
    const {
        items,
        loading,
        saving,
        searchTerm,
        setSearchTerm,
        activeTab,
        setActiveTab,
        showModal,
        setShowModal,
        selectedIds,
        toasts,
        setToasts,
        sortKey,
        sortDirection,
        deleteModalState,
        setDeleteModalState,
        editingItem,
        setEditingItem,
        activeCount,
        inactiveCount,
        filteredItems,
        handleSort,
        toggleActive,
        confirmDelete,
        handleBulkDelete,
        handleBulkToggleActive,
        handleSave,
        handleSelectAll,
        handleSelectRow
    } = useTicker();

    return (
        <AppLayout title="Avisos do Topo da Header">
            <ToastContainer toasts={toasts} onClose={id => setToasts(prev => prev.filter(t => t.id !== id))} />
            <div style={{ padding: '0.5rem' }}>
                <TickerStats items={items} />

                <TickerToolbar
                    searchTerm={searchTerm}
                    setSearchTerm={setSearchTerm}
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    totalCount={items.length}
                    activeCount={activeCount}
                    inactiveCount={inactiveCount}
                    selectedCount={selectedIds.size}
                    onBulkDelete={handleBulkDelete}
                    onBulkToggleActive={handleBulkToggleActive}
                    onOpenNew={() => {
                        setEditingItem({ text: '', bold_text: '', link: '', is_active: true, display_order: items.length + 1 });
                        setShowModal(true);
                    }}
                />

                <TickerTable
                    items={filteredItems}
                    loading={loading}
                    selectedIds={selectedIds}
                    onSelectAll={handleSelectAll}
                    onSelectRow={handleSelectRow}
                    onToggleActive={toggleActive}
                    onEdit={item => { setEditingItem(item); setShowModal(true); }}
                    onDelete={id => setDeleteModalState({ isOpen: true, id })}
                    sortKey={sortKey}
                    sortDirection={sortDirection}
                    onSort={handleSort}
                />
            </div>

            <TickerModal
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
                title="Excluir Aviso"
                message="Tem certeza que deseja remover este aviso da header? Esta ação não poderá ser desfeita."
                confirmText="Excluir"
                cancelText="Cancelar"
                type="danger"
            />
        </AppLayout>
    );
}
