import React from 'react';

interface SwitchProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
    disabled?: boolean;
}

export const Switch: React.FC<SwitchProps> = ({ checked, onChange, disabled }) => {
    return (
        <label style={{ position: 'relative', display: 'inline-block', width: '36px', height: '20px', marginBottom: 0 }}>
            <input
                type="checkbox"
                checked={checked}
                onChange={(e) => onChange(e.target.checked)}
                disabled={disabled}
                style={{ opacity: 0, width: 0, height: 0 }}
            />
            <span style={{
                position: 'absolute',
                cursor: disabled ? 'not-allowed' : 'pointer',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: checked ? '#10b981' : '#374151', // Green for active, dark gray for inactive
                transition: '.3s',
                borderRadius: '34px',
                opacity: disabled ? 0.5 : 1
            }}>
                <span style={{
                    position: 'absolute',
                    content: '""',
                    height: '16px',
                    width: '16px',
                    left: checked ? '18px' : '2px',
                    bottom: '2px',
                    backgroundColor: 'white',
                    transition: '.3s',
                    borderRadius: '50%',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.3)'
                }}></span>
            </span>
        </label>
    );
};
