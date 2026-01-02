"use client";

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check, Search } from 'lucide-react';

interface Option {
    label: string;
    value: string;
}

export interface CustomDropdownProps {
    label?: string;
    options: Option[];
    value: string | string[];
    onChange: (value: any) => void;
    placeholder?: string;
    className?: string;
    searchable?: boolean;
    disabled?: boolean;
    multiple?: boolean;
}

export function CustomDropdown({ label, options, value, onChange, placeholder, className = '', searchable = false, disabled = false, multiple = false }: CustomDropdownProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0, width: 0 });
    const dropdownRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);

    // Helper to check if an option is selected
    const isSelected = (optValue: string) => {
        if (multiple && Array.isArray(value)) {
            return value.includes(optValue);
        }
        return value === optValue;
    };

    // Get label for display
    const getDisplayLabel = () => {
        if (multiple && Array.isArray(value)) {
            if (value.length === 0) return placeholder || 'Selecione...';
            if (value.length === 1) {
                return options.find(o => o.value === value[0])?.label || value[0];
            }
            return `${value.length} selecionados`;
        }
        const selectedOption = options.find(opt => opt.value === value);
        return selectedOption ? selectedOption.label : placeholder || 'Selecione...';
    };

    // Filtrar opções baseado no termo de busca
    const filteredOptions = searchable && searchTerm
        ? options.filter(opt =>
            opt.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
            opt.value.toLowerCase().includes(searchTerm.toLowerCase())
        )
        : options;

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                // Check if click is inside the portal menu
                const portalMenu = document.getElementById(`dropdown-portal-${label || 'menu'}`);
                if (portalMenu && portalMenu.contains(event.target as Node)) {
                    return;
                }
                setIsOpen(false);
                setSearchTerm('');
            }
        };

        const handleScroll = () => {
            if (isOpen) {
                updatePosition();
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        window.addEventListener('scroll', handleScroll, true);
        window.addEventListener('resize', handleScroll);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            window.removeEventListener('scroll', handleScroll, true);
            window.removeEventListener('resize', handleScroll);
        };
    }, [isOpen, label]);

    const updatePosition = () => {
        if (triggerRef.current) {
            const rect = triggerRef.current.getBoundingClientRect();
            setMenuPosition({
                top: rect.bottom + window.scrollY + 8,
                left: rect.left + window.scrollX,
                width: rect.width
            });
        }
    };

    // Focar no input de busca quando abrir e atualizar posição
    useEffect(() => {
        if (isOpen) {
            updatePosition();
            if (searchable && searchInputRef.current) {
                setTimeout(() => searchInputRef.current?.focus(), 100);
            }
        }
    }, [isOpen, searchable]);

    const handleOptionClick = (optValue: string) => {
        if (multiple && Array.isArray(value)) {
            const newValue = value.includes(optValue)
                ? value.filter(v => v !== optValue)
                : [...value, optValue];
            onChange(newValue);
            // Don't close on selection for multiple
        } else {
            onChange(optValue);
            setIsOpen(false);
            setSearchTerm('');
        }
    };

    const dropdownMenu = (
        <div
            id={`dropdown-portal-${label || 'menu'}`}
            className="custom-dropdown-menu animate-slide-down"
            style={{
                position: 'absolute',
                top: `${menuPosition.top}px`,
                left: `${menuPosition.left}px`,
                width: `${menuPosition.width}px`,
                maxHeight: '300px',
                overflowY: 'auto',
                zIndex: 9999
            }}
        >
            {searchable && (
                <div style={{
                    padding: '8px 8px 8px 8px',
                    borderBottom: '1px solid var(--border)',
                    position: 'sticky',
                    top: '-1px',
                    background: 'var(--card-bg)',
                    backdropFilter: 'blur(10px)',
                    WebkitBackdropFilter: 'blur(10px)',
                    zIndex: 10
                }}>
                    <div style={{ position: 'relative' }}>
                        <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', zIndex: 2 }} />
                        <input
                            ref={searchInputRef}
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Buscar..."
                            onClick={(e) => e.stopPropagation()}
                            style={{
                                width: '100%',
                                padding: '6px 10px 6px 32px',
                                background: 'rgba(255,255,255,0.05)',
                                border: '1px solid var(--border)',
                                borderRadius: '6px',
                                color: 'var(--text-primary)',
                                fontSize: '13px',
                                outline: 'none',
                                position: 'relative',
                                zIndex: 1
                            }}
                        />
                    </div>
                </div>
            )}
            {filteredOptions.length > 0 ? (
                filteredOptions.map((option) => {
                    const selected = isSelected(option.value);
                    return (
                        <div
                            key={option.value}
                            className={`custom-dropdown-item ${selected ? 'selected' : ''}`}
                            onClick={() => handleOptionClick(option.value)}
                        >
                            {multiple && (
                                <div style={{
                                    width: '16px',
                                    height: '16px',
                                    borderRadius: '4px',
                                    border: `1px solid ${selected ? 'var(--accent-blue)' : 'var(--border)'}`,
                                    background: selected ? 'var(--accent-blue)' : 'transparent',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    marginRight: '8px',
                                    transition: 'all 0.2s'
                                }}>
                                    {selected && <Check size={12} color="white" />}
                                </div>
                            )}
                            <span>{option.label}</span>
                            {!multiple && selected && <Check size={14} className="check-icon" />}
                        </div>
                    );
                })
            ) : (
                <div style={{ padding: '12px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                    Nenhum resultado encontrado
                </div>
            )}
        </div>
    );

    return (
        <div className={`custom-dropdown-container ${className} ${disabled ? 'disabled' : ''}`} ref={dropdownRef} style={disabled ? { opacity: 0.6, pointerEvents: 'none' } : {}}>
            {label && <label className="label">{label}</label>}
            <div
                ref={triggerRef}
                className={`custom-dropdown-trigger ${isOpen ? 'open' : ''}`}
                onClick={() => !disabled && setIsOpen(!isOpen)}
            >
                <span className="selected-value">
                    {getDisplayLabel()}
                </span>
                <ChevronDown size={16} className={`chevron ${isOpen ? 'rotate' : ''}`} />
            </div>

            {isOpen && createPortal(dropdownMenu, document.body)}
        </div>
    );
}
