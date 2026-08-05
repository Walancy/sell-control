"use client";

import React, { useState, useEffect } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

interface CreateBrandModalProps {
    isOpen: boolean;
    onClose: () => void;
    onCreate: (name: string) => void;
}

export function CreateBrandModal({ isOpen, onClose, onCreate }: CreateBrandModalProps) {
    const [name, setName] = useState('');

    useEffect(() => {
        if (isOpen) setName('');
    }, [isOpen]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = name.trim();
        if (!trimmed) return;
        onCreate(trimmed);
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Nova Marca" maxWidth="380px">
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <Input
                    label="Nome da Marca"
                    type="text"
                    placeholder="Ex: Lizze"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    autoFocus
                    required
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                    <Button type="button" variant="secondary" onClick={onClose}>
                        Cancelar
                    </Button>
                    <Button type="submit" variant="accent">
                        Criar Marca
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
