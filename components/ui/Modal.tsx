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
    const [isRendered, setIsRendered] = useState(false);
    const [isClosing, setIsClosing] = useState(false);

    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    useEffect(() => {
        if (isOpen) {
            setIsRendered(true);
            setIsClosing(false);
        } else if (isRendered) {
            setIsClosing(true);
            const timer = setTimeout(() => {
                setIsRendered(false);
                setIsClosing(false);
            }, 180);
            return () => clearTimeout(timer);
        }
    }, [isOpen]);

    const handleClose = () => {
        setIsClosing(true);
        setTimeout(() => {
            onClose();
            setIsClosing(false);
        }, 180);
    };

    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') handleClose();
        };

        if (isOpen) {
            window.addEventListener('keydown', handleEsc);
            document.body.style.overflow = 'hidden';
        }

        return () => {
            window.removeEventListener('keydown', handleEsc);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    const mouseDownTarget = useRef<EventTarget | null>(null);

    if (!mounted || !isRendered) return null;

    return createPortal(
        <div
            className={`overlay ${isClosing ? 'modal-backdrop-animate-out' : 'modal-backdrop-animate-in'}`}
            onMouseDown={(e) => mouseDownTarget.current = e.target}
            onMouseUp={(e) => {
                if (mouseDownTarget.current === e.currentTarget && e.target === e.currentTarget) {
                    handleClose();
                }
            }}
        >
            <div
                className={`modal-content ${isClosing ? 'modal-content-animate-out' : 'modal-content-animate-in'}`}
                style={{ maxWidth, width: '100%' }}
            >
                <div className="modal-header">
                    {title && <h3 className="modal-title">{title}</h3>}
                    <button onClick={handleClose} className="close-btn">
                        ✕
                    </button>
                </div>
                {children}
            </div>
        </div>,
        document.body
    );
}
