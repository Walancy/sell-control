"use client";

import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check, Search } from 'lucide-react';

export interface Option {
    label: string;
    value: string;
    icon?: string | React.ReactNode;
}

export interface CustomDropdownProps {
    label?: React.ReactNode;
    options: Option[];
    value: string | string[];
    onChange: (value: any) => void;
    placeholder?: string;
    className?: string;
    searchable?: boolean;
    disabled?: boolean;
    multiple?: boolean;
    error?: boolean;
    usePortal?: boolean;
    grid?: boolean;
    gridColumns?: number;
    dropdownWidth?: string;
    compact?: boolean;
}

export function CustomDropdown({ label, options, value, onChange, placeholder, className = '', searchable = false, disabled = false, multiple = false, error = false, usePortal = false, grid = false, gridColumns = 4, dropdownWidth, compact = false }: CustomDropdownProps) {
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
                if (usePortal) {
                    const portalMenu = document.getElementById(`dropdown-portal-${label || 'menu'}`);
                    if (portalMenu && portalMenu.contains(event.target as Node)) {
                        return;
                    }
                }
                setIsOpen(false);
                setSearchTerm('');
            }
        };

        const handleScroll = () => {
            if (isOpen && usePortal) {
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
    }, [isOpen, label, usePortal]);

    const updatePosition = () => {
        if (triggerRef.current) {
            const rect = triggerRef.current.getBoundingClientRect();
            setMenuPosition({
                top: rect.bottom + 4,
                left: rect.left,
                width: rect.width
            });
        }
    };

    useLayoutEffect(() => {
        if (isOpen && usePortal) {
            updatePosition();
            if (searchable && searchInputRef.current) {
                setTimeout(() => searchInputRef.current?.focus(), 100);
            }
        }
    }, [isOpen, searchable, usePortal]);

    const toggleOpen = () => {
        if (disabled) return;
        if (!isOpen && usePortal && triggerRef.current) {
            const rect = triggerRef.current.getBoundingClientRect();
            setMenuPosition({
                top: rect.bottom + 4,
                left: rect.left,
                width: rect.width
            });
        }
        setIsOpen(!isOpen);
    };

    const handleOptionClick = (optValue: string) => {
        if (multiple && Array.isArray(value)) {
            const newValue = value.includes(optValue)
                ? value.filter(v => v !== optValue)
                : [...value, optValue];
            onChange(newValue);
        } else {
            onChange(optValue);
            setIsOpen(false);
            setSearchTerm('');
        }
    };

    const dropdownMenu = (
        <div
            id={`dropdown-portal-${label || 'menu'}`}
            className="animate-slide-down"
            style={{
                position: usePortal ? 'fixed' : 'absolute',
                top: usePortal ? `${menuPosition.top}px` : 'calc(100% + 4px)',
                left: usePortal ? `${menuPosition.left}px` : 0,
                right: usePortal ? undefined : 0,
                width: dropdownWidth || (grid ? '196px' : (usePortal ? `${menuPosition.width}px` : '100%')),
                maxHeight: grid ? '210px' : '190px',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                padding: '6px',
                backgroundColor: '#1c1c1f',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '12px',
                boxShadow: '0 12px 32px rgba(0, 0, 0, 0.75)',
                color: '#ffffff',
                zIndex: 999999
            }}
        >
            {searchable && (
                <div style={{
                    padding: '4px 4px 8px 4px',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                    flexShrink: 0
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
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                borderRadius: '8px',
                                color: 'var(--text-primary)',
                                fontSize: '13px',
                                outline: 'none'
                            }}
                        />
                    </div>
                </div>
            )}
            <div style={{
                overflowY: 'auto',
                flex: 1,
                paddingTop: searchable ? '4px' : '0',
                display: grid ? 'grid' : 'block',
                gridTemplateColumns: grid ? `repeat(${gridColumns}, 1fr)` : undefined,
                gap: grid ? '6px' : undefined,
                padding: grid ? '4px' : undefined
            }}>
                {filteredOptions.length > 0 ? (
                    filteredOptions.map((option) => {
                        const selected = isSelected(option.value);
                        if (grid) {
                            return (
                                <div
                                    key={option.value}
                                    title={option.label || option.value}
                                    onMouseDown={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        handleOptionClick(option.value);
                                    }}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                    }}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        height: '36px',
                                        borderRadius: '8px',
                                        cursor: 'pointer',
                                        backgroundColor: selected ? '#007af5' : 'rgba(255, 255, 255, 0.05)',
                                        color: selected ? '#ffffff' : '#d4d4d8',
                                        border: selected ? '1px solid #007af5' : '1px solid rgba(255, 255, 255, 0.08)',
                                        transition: 'all 0.15s ease'
                                    }}
                                >
                                    {option.icon ? (
                                        typeof option.icon === 'string' ? (
                                            <img src={option.icon} alt="" style={{ width: '20px', height: '20px', objectFit: 'contain' }} />
                                        ) : (
                                            option.icon
                                        )
                                    ) : (
                                        <span style={{ fontSize: '12px' }}>{option.label}</span>
                                    )}
                                </div>
                            );
                        }
                        return (
                            <div
                                key={option.value}
                                className={`custom-dropdown-item ${selected ? 'selected' : ''}`}
                                onMouseDown={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleOptionClick(option.value);
                                }}
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                }}
                                style={{
                                    fontFamily: option.value ? `${option.value}, sans-serif` : 'inherit',
                                    color: selected ? '#ffffff' : '#d4d4d8',
                                    backgroundColor: selected ? '#007af5' : 'transparent'
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: option.label ? 'flex-start' : 'center', gap: option.label ? '8px' : '0px', flex: 1, minWidth: 0 }}>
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
                                            marginRight: '4px',
                                            transition: 'all 0.2s',
                                            flexShrink: 0
                                        }}>
                                            {selected && <Check size={12} color="white" />}
                                        </div>
                                    )}
                                    {option.icon && (
                                         typeof option.icon === 'string' ? (
                                             <img
                                                 src={option.icon}
                                                 alt=""
                                                 style={{
                                                     width: '22px',
                                                     height: '22px',
                                                     objectFit: 'contain',
                                                     flexShrink: 0
                                                 }}
                                             />
                                         ) : (
                                             <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                                 {option.icon}
                                             </span>
                                         )
                                     )}
                                    {option.label && (
                                        <span style={{ fontFamily: option.value ? `${option.value}, sans-serif` : 'inherit', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                                            {option.label}
                                        </span>
                                    )}
                                </div>
                                {!multiple && selected && <Check size={14} className="check-icon" style={{ flexShrink: 0 }} />}
                            </div>
                        );
                    })
                ) : (
                    <div style={{ padding: '12px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                        Nenhum resultado encontrado
                    </div>
                )}
            </div>
        </div>
    );

    const selectedOption = !multiple ? options.find(opt => opt.value === value) : null;

    return (
        <div className={`custom-dropdown-container ${className} ${disabled ? 'disabled' : ''}`} ref={dropdownRef} style={{ position: 'relative', width: '100%', opacity: disabled ? 0.6 : 1, pointerEvents: disabled ? 'none' : 'auto' }}>
            {label && <label className="label">{label}</label>}
            <div
                ref={triggerRef}
                className={`custom-dropdown-trigger ${isOpen ? 'open' : ''}`}
                onClick={toggleOpen}
                style={compact ? {
                    height: '30px',
                    minHeight: '30px',
                    backgroundColor: '#27272a',
                    borderRadius: '6px',
                    padding: '0 8px',
                    fontSize: '11px',
                    color: '#ffffff',
                    border: error ? '1px solid #ef4444' : 'none',
                    boxShadow: error ? '0 0 0 1px #ef4444' : 'none'
                } : (error ? { border: '1px solid #ef4444', boxShadow: '0 0 0 1px #ef4444' } : undefined)}
            >
                <span className="selected-value" style={{ display: 'flex', alignItems: 'center', justifyContent: selectedOption?.label ? 'flex-start' : 'center', gap: selectedOption?.label ? '8px' : '0px', width: selectedOption?.label ? 'auto' : '100%' }}>
                    {selectedOption?.icon && (
                        typeof selectedOption.icon === 'string' ? (
                            <img
                                src={selectedOption.icon}
                                alt=""
                                style={{
                                    width: '22px',
                                    height: '22px',
                                    objectFit: 'contain',
                                    flexShrink: 0
                                }}
                            />
                        ) : (
                            <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                {selectedOption.icon}
                            </span>
                        )
                    )}
                    {getDisplayLabel()}
                </span>
                <ChevronDown size={compact ? 13 : 16} className={`chevron ${isOpen ? 'rotate' : ''}`} />
            </div>

            {isOpen && (usePortal ? createPortal(dropdownMenu, document.body) : dropdownMenu)}
        </div>
    );
}
