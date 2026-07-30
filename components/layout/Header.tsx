"use client";

import React, { useRef, useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Bell, HelpCircle, Search, ArrowLeft } from 'lucide-react';
import { ThemeToggle } from '../ui/ThemeToggle';

const PAGE_TITLES: Record<string, string> = {
    '/': 'Produtos',
    '/products/new': 'Novo Produto',
    '/products/kits/new': 'Novo Kit',
    '/brands': 'Marcas',
    '/brands/new': 'Nova Marca',
    '/customers': 'Clientes',
    '/customers/new': 'Novo Cliente',
    '/orders': 'Vendas',
    '/orders/new': 'Nova Venda',
    '/expenses': 'Gastos',
    '/expenses/new': 'Novo Gasto',
    '/coupons': 'Cupons de Desconto',
    '/carousel': 'Carrossel Inicial & Agendamento',
    '/ticker': 'Avisos da Header Ticker',
    '/testimonials': 'Depoimentos de Clientes',
    '/recommendations': 'Nossas Recomendações',
};

function resolveTitle(pathname: string): string {
    if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
    const segments = pathname.split('/').filter(Boolean);
    if (segments.length === 0) return 'Dashboard';
    const base = `/${segments[0]}`;
    return PAGE_TITLES[base] ?? 'Painel de Controle';
}

interface HeaderData {
    title: string;
    logo?: string;
}

export function Header() {
    const pathname = usePathname();
    const router = useRouter();
    const [overrideData, setOverrideData] = useState<HeaderData | null>(null);

    useEffect(() => {
        const handleSetTitle = (e: Event) => {
            const customEvent = e as CustomEvent<HeaderData | string>;
            if (customEvent.detail) {
                if (typeof customEvent.detail === 'string') {
                    setOverrideData({ title: customEvent.detail });
                } else if (typeof customEvent.detail === 'object' && customEvent.detail.title) {
                    setOverrideData({ title: customEvent.detail.title, logo: customEvent.detail.logo });
                }
            } else {
                setOverrideData(null);
            }
        };
        window.addEventListener('set-header-title', handleSetTitle);
        return () => window.removeEventListener('set-header-title', handleSetTitle);
    }, []);

    useEffect(() => {
        setOverrideData(null);
    }, [pathname]);

    const title = overrideData?.title || resolveTitle(pathname);
    const logo = overrideData?.logo;
    const showBackButton = pathname !== '/';
    const [searchOpen, setSearchOpen] = useState(false);
    const searchInputRef = useRef<HTMLInputElement>(null);

    const openSearch = () => {
        setSearchOpen(true);
        setTimeout(() => searchInputRef.current?.focus(), 0);
    };

    return (
        <header className="header">
            <div className="header-left" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                {showBackButton && (
                    <button
                        onClick={() => router.back()}
                        className="header-icon-btn"
                        title="Voltar para a página anterior"
                    >
                        <ArrowLeft size={16} />
                    </button>
                )}
                {logo && (
                    <div style={{
                        width: '28px',
                        height: '28px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden'
                    }}>
                        <img
                            src={logo}
                            alt={title}
                            style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                        />
                    </div>
                )}
                <span className="page-title">{title}</span>
            </div>

            <div className="header-right">
                <div className={`header-search ${searchOpen ? 'open' : ''}`}>
                    <button
                        type="button"
                        className="header-search-toggle"
                        onClick={openSearch}
                        title="Buscar"
                        tabIndex={searchOpen ? -1 : 0}
                    >
                        <Search size={16} />
                    </button>
                    <Search size={14} className="header-search-icon" />
                    <input
                        ref={searchInputRef}
                        type="text"
                        placeholder="Buscar..."
                        className="header-search-input"
                        onBlur={() => setSearchOpen(false)}
                        onKeyDown={(e) => {
                            if (e.key === 'Escape') e.currentTarget.blur();
                        }}
                    />
                </div>

                <ThemeToggle />

                <button className="header-icon-btn" title="Notificações">
                    <Bell size={16} />
                </button>

                <button className="header-icon-btn" title="Ajuda">
                    <HelpCircle size={16} />
                </button>
            </div>
        </header>
    );
}
