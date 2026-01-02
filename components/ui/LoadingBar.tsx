import React from 'react';

export function LoadingBar() {
    return (
        <>
            <style dangerouslySetInnerHTML={{
                __html: `
                    @keyframes loading-bar-animation {
                        0% { transform: translateX(-100%); }
                        100% { transform: translateX(100%); }
                    }
                `
            }} />
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: '60vh',
                width: '100%'
            }}>
                <div style={{
                    width: '200px',
                    height: '4px',
                    background: 'rgba(255,255,255,0.1)',
                    borderRadius: '2px',
                    overflow: 'hidden'
                }}>
                    <div style={{
                        width: '100%',
                        height: '100%',
                        background: 'var(--accent-blue)',
                        transformOrigin: '0% 50%',
                        animation: 'loading-bar-animation 1s infinite linear'
                    }}></div>
                </div>
                <p style={{
                    marginTop: '1rem',
                    color: 'var(--text-muted)',
                    fontSize: '13px',
                    fontWeight: 500
                }}>Carregando...</p>
            </div>
        </>
    );
}
