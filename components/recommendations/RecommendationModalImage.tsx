"use client";

import React, { useState } from 'react';
import { Camera, Check, X, Image as ImageIcon } from 'lucide-react';
import { Recommendation } from './types';

interface RecommendationModalImageProps {
    editingItem: Partial<Recommendation>;
    setEditingItem: React.Dispatch<React.SetStateAction<Partial<Recommendation>>>;
}

export const RecommendationModalImage: React.FC<RecommendationModalImageProps> = ({
    editingItem,
    setEditingItem
}) => {
    const [isEditingUrl, setIsEditingUrl] = useState(false);
    const [tempUrl, setTempUrl] = useState(editingItem.image || '');

    const handleApplyUrl = () => {
        if (tempUrl.trim()) {
            setEditingItem(prev => ({ ...prev, image: tempUrl.trim() }));
        }
        setIsEditingUrl(false);
    };

    return (
        <div
            onClick={() => {
                if (!isEditingUrl) {
                    setTempUrl(editingItem.image || '');
                    setIsEditingUrl(true);
                }
            }}
            style={{
                position: 'relative',
                width: '100%',
                height: '100%',
                minHeight: '400px',
                backgroundColor: '#000000',
                cursor: 'pointer',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}
            className="group"
            title="Clique para alterar a imagem"
        >
            {/* Pure Full Image */}
            <img
                src={editingItem.image || 'https://images.unsplash.com/photo-1560869713-7d0a29430803?w=800&h=800&fit=crop'}
                alt={editingItem.title || 'Imagem da Recomendação'}
                style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transition: 'transform 0.5s ease'
                }}
                className="group-hover:scale-105"
                onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&h=800&fit=crop';
                }}
            />

            {/* Hover Glassmorphism Badge: "Alterar Imagem" */}
            {!isEditingUrl && (
                <div
                    style={{
                        position: 'absolute',
                        inset: 0,
                        backgroundColor: 'rgba(0, 0, 0, 0.4)',
                        backdropFilter: 'blur(3px)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        opacity: 0,
                        transition: 'opacity 0.25s ease'
                    }}
                    className="group-hover:opacity-100"
                >
                    <span style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.95)',
                        color: '#000000',
                        padding: '10px 18px',
                        borderRadius: '24px',
                        fontSize: '13px',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        boxShadow: '0 8px 24px rgba(0,0,0,0.3)'
                    }}>
                        <Camera size={18} color="#f97316" /> Alterar Imagem
                    </span>
                </div>
            )}

            {/* Overlay URL Input when Editing */}
            {isEditingUrl && (
                <div
                    onClick={(e) => e.stopPropagation()}
                    style={{
                        position: 'absolute',
                        inset: 0,
                        backgroundColor: 'rgba(0, 0, 0, 0.75)',
                        backdropFilter: 'blur(10px)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        padding: '1.5rem',
                        gap: '0.75rem',
                        zIndex: 10
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#ffffff', fontSize: '13px', fontWeight: 600 }}>
                        <ImageIcon size={18} color="#f97316" /> Cole a URL da nova imagem:
                    </div>
                    <input
                        type="text"
                        value={tempUrl}
                        onChange={(e) => setTempUrl(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') handleApplyUrl(); }}
                        placeholder="https://..."
                        autoFocus
                        style={{
                            width: '100%',
                            height: '42px',
                            backgroundColor: 'rgba(255, 255, 255, 0.1)',
                            border: '1px solid rgba(255, 255, 255, 0.2)',
                            borderRadius: '10px',
                            padding: '0 12px',
                            color: '#ffffff',
                            fontSize: '12.5px',
                            outline: 'none'
                        }}
                    />
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button
                            type="button"
                            onClick={() => setIsEditingUrl(false)}
                            style={{
                                padding: '6px 12px',
                                borderRadius: '8px',
                                border: '1px solid rgba(255,255,255,0.2)',
                                backgroundColor: 'transparent',
                                color: '#ffffff',
                                fontSize: '12px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px'
                            }}
                        >
                            <X size={14} /> Cancelar
                        </button>
                        <button
                            type="button"
                            onClick={handleApplyUrl}
                            style={{
                                padding: '6px 16px',
                                borderRadius: '8px',
                                border: 'none',
                                backgroundColor: '#f97316',
                                color: '#ffffff',
                                fontSize: '12px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px'
                            }}
                        >
                            <Check size={14} /> Aplicar
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};
