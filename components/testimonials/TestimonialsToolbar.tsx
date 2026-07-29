"use client";

import React from 'react';
import { Search, X, Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface TestimonialsToolbarProps {
    searchTerm: string;
    setSearchTerm: (value: string) => void;
    statusFilter: 'all' | 'active' | 'inactive';
    setStatusFilter: (value: 'all' | 'active' | 'inactive') => void;
    onOpenNew: () => void;
}

export const TestimonialsToolbar: React.FC<TestimonialsToolbarProps> = ({
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    onOpenNew
}) => {
    return (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[var(--card-bg)] p-3 rounded-xl border border-[var(--border)]">
            <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="relative flex-1 max-w-md">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                    <input
                        type="text"
                        placeholder="Buscar depoimentos por nome, cargo ou texto..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg pl-9 pr-8 py-2 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-zinc-500 transition-colors font-normal"
                    />
                    {searchTerm && (
                        <button
                            onClick={() => setSearchTerm('')}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        >
                            <X size={14} />
                        </button>
                    )}
                </div>

                <div className="hidden sm:flex items-center bg-[var(--background)] p-1 rounded-lg border border-[var(--border)]">
                    {[
                        { key: 'all', label: 'Todos' },
                        { key: 'active', label: 'Ativos' },
                        { key: 'inactive', label: 'Inativos' }
                    ].map(tab => (
                        <button
                            key={tab.key}
                            onClick={() => setStatusFilter(tab.key as any)}
                            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                                statusFilter === tab.key
                                    ? 'bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black'
                                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            <Button variant="accent" onClick={onOpenNew} className="h-9 text-xs shrink-0">
                <Plus size={16} className="mr-1.5" /> Novo Depoimento
            </Button>
        </div>
    );
};
