import React from 'react';
import { Button } from '@/components/ui/Button';

export function Header() {
    return (
        <header className="header">
            <div className="header-left">
                <h1 className="page-title">Products Management</h1>
            </div>

            <div className="header-right">
                <Button variant="ghost" size="sm">
                    🔔
                </Button>
                <Button variant="ghost" size="sm">
                    Help
                </Button>
            </div>
        </header>
    );
}
