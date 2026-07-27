import React, { useState, useEffect } from 'react';
import { Search, X, Check, Sparkles, Building2 } from 'lucide-react';
import { ncmService, NCMItem } from '@/lib/services/ncmService';

interface NcmSearchModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectNcm: (ncmCode: string) => void;
    initialQuery?: string;
    suggestedNcm?: { code: string; label: string } | null;
}

export const NcmSearchModal: React.FC<NcmSearchModalProps> = ({
    isOpen,
    onClose,
    onSelectNcm,
    initialQuery = '',
    suggestedNcm = null
}) => {
    const [query, setQuery] = useState(initialQuery);
    const [results, setResults] = useState<NCMItem[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setQuery(initialQuery);
            if (initialQuery) {
                handleSearch(initialQuery);
            }
        }
    }, [isOpen, initialQuery]);

    const handleSearch = async (searchTerm: string) => {
        if (!searchTerm || searchTerm.trim().length < 2) {
            setResults([]);
            return;
        }
        setLoading(true);
        const res = await ncmService.searchOfficialNcm(searchTerm);
        setResults(res);
        setLoading(false);
    };

    if (!isOpen) return null;

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            backgroundColor: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem'
        }}>
            <div style={{
                width: '100%',
                maxWidth: '560px',
                backgroundColor: 'var(--card-bg, #18181b)',
                border: '1px solid var(--border, rgba(255, 255, 255, 0.1))',
                borderRadius: '12px',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                maxHeight: '85vh'
            }}>
                {/* Header */}
                <div style={{
                    padding: '1.25rem 1.5rem',
                    borderBottom: '1px solid var(--border, rgba(255, 255, 255, 0.08))',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '8px',
                            background: 'rgba(59, 130, 246, 0.12)',
                            color: '#3b82f6',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <Building2 size={20} />
                        </div>
                        <div>
                            <h3 style={{ fontSize: '15px', fontWeight: 600, margin: 0 }}>Consulta Oficial de NCM (Governo)</h3>
                            <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>Base de dados oficial da Receita Federal (BrasilAPI)</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }}
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Body */}
                <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', overflowY: 'auto' }}>

                    {/* Sugestão Rápida se houver */}
                    {suggestedNcm && (
                        <div style={{
                            background: 'rgba(249, 115, 22, 0.1)',
                            border: '1px solid rgba(249, 115, 22, 0.25)',
                            borderRadius: '8px',
                            padding: '0.875rem 1rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '1rem'
                        }}>
                            <div>
                                <div style={{ fontSize: '11px', color: '#f97316', fontWeight: 600, textTransform: 'uppercase' }}>Sugestão por Categoria</div>
                                <div style={{ fontSize: '13px', fontWeight: 500 }}>{suggestedNcm.label}</div>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    onSelectNcm(suggestedNcm.code);
                                    onClose();
                                }}
                                style={{
                                    backgroundColor: '#f97316',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '6px',
                                    padding: '6px 12px',
                                    fontSize: '12px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    whiteSpace: 'nowrap'
                                }}
                            >
                                Aplicar Sugestão
                            </button>
                        </div>
                    )}

                    {/* Input de Busca */}
                    <div>
                        <label className="label" style={{ marginBottom: '0.5rem', display: 'block' }}>Buscar por nome do produto ou código NCM</label>
                        <div style={{ position: 'relative' }}>
                            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                            <input
                                className="input"
                                value={query}
                                onChange={(e) => {
                                    setQuery(e.target.value);
                                    handleSearch(e.target.value);
                                }}
                                placeholder="Ex: shampoo, progressiva, 3305..."
                                autoFocus
                                style={{ width: '100%', paddingLeft: '40px' }}
                            />
                        </div>
                    </div>

                    {/* Lista de Resultados */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', minHeight: '180px' }}>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>
                            {loading ? 'Buscando na Receita Federal...' : results.length > 0 ? `Resultados encontrados (${results.length})` : query.length >= 2 ? 'Nenhum NCM encontrado na Receita' : 'Digite no campo acima para pesquisar'}
                        </div>

                        {results.map((item) => (
                            <div
                                key={item.codigo}
                                onClick={() => {
                                    onSelectNcm(item.codigo);
                                    onClose();
                                }}
                                style={{
                                    padding: '0.875rem 1rem',
                                    borderRadius: '8px',
                                    border: '1px solid var(--border, rgba(255, 255, 255, 0.08))',
                                    backgroundColor: 'rgba(255, 255, 255, 0.02)',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: '1rem',
                                    transition: 'all 0.15s ease'
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(59, 130, 246, 0.08)'}
                                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.02)'}
                            >
                                <div style={{ fontSize: '13px', lineHeight: 1.4 }}>
                                    {item.descricao}
                                </div>
                                <button
                                    type="button"
                                    style={{
                                        background: 'rgba(59, 130, 246, 0.15)',
                                        color: '#3b82f6',
                                        border: 'none',
                                        borderRadius: '6px',
                                        padding: '4px 10px',
                                        fontSize: '11px',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        whiteSpace: 'nowrap'
                                    }}
                                >
                                    Selecionar
                                </button>
                            </div>
                        ))}
                    </div>

                </div>
            </div>
        </div>
    );
};
