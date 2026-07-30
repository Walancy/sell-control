"use client";

import React from 'react';
import { Plus, MessageSquare, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { TestimonialCard, Testimonial } from './TestimonialCard';

interface TestimonialsGridProps {
    loading: boolean;
    filteredTestimonials: Testimonial[];
    searchTerm: string;
    toggleActive: (id: number, currentStatus: boolean) => void;
    onEdit: (item: Testimonial) => void;
    onDelete: (id: number) => void;
    onOpenNew: () => void;
}

export const TestimonialsGrid: React.FC<TestimonialsGridProps> = ({
    loading,
    filteredTestimonials,
    searchTerm,
    toggleActive,
    onEdit,
    onDelete,
    onOpenNew,
}) => {
    if (loading) {
        return (
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '4rem 1rem',
                backgroundColor: 'var(--card-bg)',
                borderRadius: '16px',
                border: '1px solid var(--border)',
                color: 'var(--text-secondary)'
            }}>
                <RefreshCw size={24} className="animate-spin" style={{ color: '#22c55e', marginBottom: '0.75rem' }} />
                <p style={{ fontSize: '0.8rem', margin: 0 }}>Carregando depoimentos...</p>
            </div>
        );
    }

    if (filteredTestimonials.length === 0) {
        return (
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '4rem 1.5rem',
                backgroundColor: 'var(--card-bg)',
                borderRadius: '16px',
                border: '1px solid var(--border)',
                textAlign: 'center'
            }}>
                <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '0.85rem',
                    color: 'var(--text-secondary)'
                }}>
                    <MessageSquare size={24} />
                </div>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 0.25rem 0' }}>
                    {searchTerm ? 'Nenhum resultado encontrado' : 'Nenhum depoimento cadastrado'}
                </h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '0 0 1rem 0', maxWidth: '360px' }}>
                    {searchTerm ? 'Tente buscar por outros termos.' : 'Adicione depoimentos reais dos seus clientes.'}
                </p>
                {!searchTerm && (
                    <Button variant="accent" onClick={onOpenNew} style={{ height: '36px', fontSize: '0.8rem', fontWeight: 600 }}>
                        <Plus size={14} style={{ marginRight: '6px' }} /> Adicionar Primeiro Depoimento
                    </Button>
                )}
            </div>
        );
    }

    return (
        <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '1rem'
        }}>
            {filteredTestimonials.map(item => (
                <TestimonialCard
                    key={item.id}
                    item={item}
                    onToggleActive={toggleActive}
                    onEdit={onEdit}
                    onDelete={onDelete}
                />
            ))}
        </div>
    );
};
