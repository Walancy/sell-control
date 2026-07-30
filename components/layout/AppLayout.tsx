import React from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { OfflineIndicator } from '../ui/OfflineIndicator';

interface AppLayoutProps {
    children: React.ReactNode;
    title?: string;
    noScroll?: boolean;
}

export function AppLayout({ children, noScroll = false }: AppLayoutProps) {
    return (
        <div className="app-layout">
            <Sidebar />
            <div className="main-wrapper">
                <Header />
                <main
                    className="main-content"
                    style={noScroll ? { overflow: 'hidden', padding: 0 } : undefined}
                >
                    {children}
                </main>
                <div id="app-footer-container"></div>
            </div>
            <OfflineIndicator />
        </div>
    );
}
