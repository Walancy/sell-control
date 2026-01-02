import React, { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    children: React.ReactNode;
    maxWidth?: string;
}

export function Modal({ isOpen, onClose, title, children, maxWidth = '500px' }: ModalProps) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };

        if (isOpen) {
            window.addEventListener('keydown', handleEsc);
            document.body.style.overflow = 'hidden';
        }

        return () => {
            window.removeEventListener('keydown', handleEsc);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen, onClose]);

    const mouseDownTarget = useRef<EventTarget | null>(null);

    if (!mounted || !isOpen) return null;

    return createPortal(
        <div
            className="overlay"
            onMouseDown={(e) => mouseDownTarget.current = e.target}
            onMouseUp={(e) => {
                if (mouseDownTarget.current === e.currentTarget && e.target === e.currentTarget) {
                    onClose();
                }
            }}
        >
            <div className="modal-content" style={{ maxWidth, width: '100%' }}>
                <div className="modal-header">
                    {title && <h3 className="modal-title">{title}</h3>}
                    <button onClick={onClose} className="close-btn">
                        ✕
                    </button>
                </div>
                {children}
            </div>
        </div>,
        document.body
    );
}
