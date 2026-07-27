import React from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { OfflineIndicator } from '../ui/OfflineIndicator';

export function AppLayout({ children }: { children: React.ReactNode; title?: string }) {
    return (
        <div className="app-layout">
            <Sidebar />
            <div className="main-wrapper">
                <Header />
                <main className="main-content">
                    {children}
                </main>
                <div id="app-footer-container"></div>
            </div>
            <OfflineIndicator />
        </div>
    );
}
