"use client";

import { useEffect, useState } from 'react';
import { offlineManager } from '@/lib/offlineManager';
import { Wifi, WifiOff, Cloud } from 'lucide-react';

export function OfflineIndicator() {
    const [isOnline, setIsOnline] = useState(true);
    const [pendingCount, setPendingCount] = useState(0);

    useEffect(() => {
        const updateStatus = () => {
            setIsOnline(navigator.onLine);
            setPendingCount(offlineManager.getPendingCount());
        };

        updateStatus();

        window.addEventListener('online', updateStatus);
        window.addEventListener('offline', updateStatus);

        // Update pending count periodically
        const interval = setInterval(updateStatus, 1000);

        return () => {
            window.removeEventListener('online', updateStatus);
            window.removeEventListener('offline', updateStatus);
            clearInterval(interval);
        };
    }, []);

    if (isOnline && pendingCount === 0) {
        return null; // Don't show anything when online and synced
    }

    return (
        <div style={{
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            zIndex: 9999,
            padding: '12px 20px',
            borderRadius: '12px',
            background: isOnline ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
            border: `1px solid ${isOnline ? '#22c55e' : '#ef4444'}`,
            color: isOnline ? '#22c55e' : '#ef4444',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '13px',
            fontWeight: 600,
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            backdropFilter: 'blur(10px)'
        }}>
            {isOnline ? (
                <>
                    <Cloud size={18} />
                    {pendingCount > 0 ? (
                        <span>Sincronizando {pendingCount} operação(ões)...</span>
                    ) : (
                        <span>Conectado</span>
                    )}
                </>
            ) : (
                <>
                    <WifiOff size={18} />
                    <span>Modo Offline {pendingCount > 0 && `(${pendingCount} pendente${pendingCount > 1 ? 's' : ''})`}</span>
                </>
            )}
        </div>
    );
}
