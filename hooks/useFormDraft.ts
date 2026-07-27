"use client";

import { useEffect, useState } from 'react';

/**
 * Custom hook para persistir automaticamente rascunhos de formulários no localStorage.
 * Ao recarregar a página (F5 ou refresh), os dados preenchidos são recuperados automaticamente.
 */
export function useFormDraft<T>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>, () => void, boolean] {
    const [isRestored, setIsRestored] = useState(false);
    const [state, setState] = useState<T>(initialValue);

    // Carregar do localStorage após a montagem no cliente (evita erros de hidratação SSR)
    useEffect(() => {
        try {
            const saved = localStorage.getItem(key);
            if (saved) {
                const parsed = JSON.parse(saved);
                // Mesclar o rascunho com o valor inicial para garantir que novas chaves existam
                if (typeof initialValue === 'object' && initialValue !== null && !Array.isArray(initialValue)) {
                    setState({ ...initialValue, ...parsed });
                } else {
                    setState(parsed);
                }
                setIsRestored(true);
            }
        } catch (error) {
            console.error(`Erro ao carregar rascunho de "${key}":`, error);
        }
    }, [key]);

    // Salvar alterações no localStorage
    useEffect(() => {
        try {
            localStorage.setItem(key, JSON.stringify(state));
        } catch (error) {
            console.error(`Erro ao salvar rascunho de "${key}":`, error);
        }
    }, [key, state]);

    // Limpar o rascunho quando o formulário for enviado com sucesso ou descartado
    const clearDraft = () => {
        try {
            localStorage.removeItem(key);
            setState(initialValue);
            setIsRestored(false);
        } catch (error) {
            console.error(`Erro ao limpar rascunho de "${key}":`, error);
        }
    };

    return [state, setState, clearDraft, isRestored];
}
