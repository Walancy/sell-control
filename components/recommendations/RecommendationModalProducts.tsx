"use client";

import React, { useState } from 'react';
import { ShoppingBag, Plus, X } from 'lucide-react';
import { Recommendation, CatalogProduct } from './types';
import { CustomDropdown, Option } from '@/components/ui/CustomDropdown';

interface RecommendationModalProductsProps {
    editingItem: Partial<Recommendation>;
    setEditingItem: React.Dispatch<React.SetStateAction<Partial<Recommendation>>>;
    catalogProducts: CatalogProduct[];
}

export const RecommendationModalProducts: React.FC<RecommendationModalProductsProps> = ({
    editingItem,
    setEditingItem,
    catalogProducts
}) => {
    const [selectedCatalogId, setSelectedCatalogId] = useState<string | number>('');

    const currentProductIndexes = editingItem.product_indexes || [];

    const handleAddProduct = () => {
        if (!selectedCatalogId) return;
        const targetIndex = catalogProducts.findIndex(p => String(p.id) === String(selectedCatalogId));
        if (targetIndex !== -1 && !currentProductIndexes.includes(targetIndex)) {
            setEditingItem(prev => ({
                ...prev,
                product_indexes: [...(prev.product_indexes || []), targetIndex]
            }));
        }
        setSelectedCatalogId('');
    };

    const handleRemoveProduct = (indexToRemove: number) => {
        const updated = currentProductIndexes.filter(idx => idx !== indexToRemove);
        setEditingItem(prev => ({ ...prev, product_indexes: updated }));
    };

    const dropdownOptions: Option[] = catalogProducts.map((p) => ({
        label: `${p.name} (${typeof p.price === 'number' ? `R$ ${p.price.toFixed(2).replace('.', ',')}` : p.price})`,
        value: String(p.id)
    }));

    return (
        <div style={{ marginTop: '1.25rem' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.65rem' }}>
                <ShoppingBag size={16} color="#f97316" />
                <h4 style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
                    Produtos Recomendados
                </h4>
            </div>

            {/* Recommended Products Cards Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem', marginBottom: '0.75rem' }}>
                {currentProductIndexes.map((prodIdx) => {
                    const prod = catalogProducts[prodIdx] || {
                        name: `Produto #${prodIdx + 1}`,
                        price: '89,90',
                        image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=200&h=200&fit=crop'
                    };
                    const formattedPrice = typeof prod.price === 'number' ? `R$ ${prod.price.toFixed(2).replace('.', ',')}` : prod.price;

                    return (
                        <div
                            key={prodIdx}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                padding: '8px',
                                border: '1px solid var(--border)',
                                borderRadius: '12px',
                                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                                position: 'relative'
                            }}
                        >
                            <img
                                src={prod.image || 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=200&h=200&fit=crop'}
                                alt={prod.name}
                                style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover', flexShrink: 0 }}
                            />
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <p style={{ fontSize: '11.5px', fontWeight: 600, color: 'var(--text-primary)', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                    {prod.name}
                                </p>
                                <p style={{ fontSize: '11px', color: '#f97316', fontWeight: 700, margin: 0 }}>
                                    {formattedPrice}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => handleRemoveProduct(prodIdx)}
                                style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px' }}
                                title="Remover produto da recomendação"
                            >
                                <X size={14} />
                            </button>
                        </div>
                    );
                })}
            </div>

            {/* Custom System Dropdown to Add Product */}
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <div style={{ flex: 1 }}>
                    <CustomDropdown
                        options={dropdownOptions}
                        value={String(selectedCatalogId)}
                        onChange={(val) => setSelectedCatalogId(val)}
                        placeholder="Selecionar produto do catálogo..."
                        searchable
                    />
                </div>
                <button
                    type="button"
                    onClick={handleAddProduct}
                    disabled={!selectedCatalogId}
                    style={{
                        height: '42px',
                        padding: '0 14px',
                        backgroundColor: selectedCatalogId ? '#f97316' : 'rgba(255, 255, 255, 0.05)',
                        border: 'none',
                        borderRadius: '10px',
                        color: selectedCatalogId ? '#ffffff' : 'var(--text-muted)',
                        fontSize: '12.5px',
                        fontWeight: 600,
                        cursor: selectedCatalogId ? 'pointer' : 'not-allowed',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        whiteSpace: 'nowrap'
                    }}
                >
                    <Plus size={16} /> Vincular
                </button>
            </div>
        </div>
    );
};
