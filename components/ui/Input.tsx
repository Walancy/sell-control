import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    icon?: React.ReactNode;
}

export function Input({ label, id, className = '', icon, ...props }: InputProps) {
    const input = (
        <input
            id={id}
            className={`input ${className}`}
            {...props}
        />
    );

    return (
        <div className="w-full">
            {label && <label htmlFor={id} className="label">{label}</label>}
            {icon ? (
                <div className="search-input-wrapper">
                    <span className="search-icon">{icon}</span>
                    {input}
                </div>
            ) : input}
        </div>
    );
}
