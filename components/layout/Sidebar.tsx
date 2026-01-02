"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    Package,
    Users,
    Ticket,
    Tag,
    Settings,
    Eye,
    Sun,
    Moon,
    LogOut,
    ChevronRight,
    LayoutDashboard,
    Menu,
    PanelLeftOpen,
    PanelLeftClose,
    ShoppingBag,
    Wallet
} from 'lucide-react';
import { usePathname } from 'next/navigation';

export function Sidebar() {
    const pathname = usePathname();
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [theme, setTheme] = useState<'dark' | 'light'>('dark');

    useEffect(() => {
        const savedTheme = localStorage.getItem('theme') as 'dark' | 'light';
        if (savedTheme) {
            setTheme(savedTheme);
            document.documentElement.setAttribute('data-theme', savedTheme);
        }
    }, []);

    const toggleTheme = () => {
        const newTheme = theme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
        localStorage.setItem('theme', newTheme);
        document.documentElement.setAttribute('data-theme', newTheme);
    };

    return (
        <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
            <div className="sidebar-header" style={{ display: 'flex', alignItems: 'center', justifyContent: isCollapsed ? 'center' : 'space-between', width: '100%' }}>
                {!isCollapsed && <img src="/logo-marialis.svg" alt="Marialis" className="sidebar-logo" />}
                <button
                    className="sidebar-toggle"
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    title={isCollapsed ? "Expandir menu" : "Recolher menu"}
                >
                    {isCollapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
                </button>
            </div>

            <nav className="sidebar-nav">
                <div className="nav-section">
                    <Link href="/" className={`nav-link ${pathname === '/' ? 'active' : ''}`} title="Produtos">
                        <Package size={18} /> {!isCollapsed && "Produtos"}
                    </Link>
                    <Link href="/brands" className={`nav-link ${pathname === '/brands' ? 'active' : ''}`} title="Marcas">
                        <Tag size={18} /> {!isCollapsed && "Marcas"}
                    </Link>
                    <Link href="/customers" className={`nav-link ${pathname === '/customers' ? 'active' : ''}`} title="Clientes">
                        <Users size={18} /> {!isCollapsed && "Clientes"}
                    </Link>
                    <Link href="/orders" className={`nav-link ${pathname === '/orders' ? 'active' : ''}`} title="Vendas">
                        <ShoppingBag size={18} /> {!isCollapsed && "Vendas"}
                    </Link>
                    <Link href="/expenses" className={`nav-link ${pathname === '/expenses' ? 'active' : ''}`} title="Gastos">
                        <Wallet size={18} /> {!isCollapsed && "Gastos"}
                    </Link>
                </div>
            </nav>

        </aside>
    );
}
