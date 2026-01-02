import React from 'react';
import { Sidebar } from './Sidebar';
import { OfflineIndicator } from '../ui/OfflineIndicator';

export function AppLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="app-layout">
            <Sidebar />
            <main className="main-content">
                {children}
            </main>
            <OfflineIndicator />
        </div>
    );
}
