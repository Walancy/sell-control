import React from 'react';
import { Calendar } from 'lucide-react';

interface DatePickerProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
    label?: string;
    type?: 'date' | 'datetime-local';
}

export function DatePicker({ label, id, className = '', type = 'date', ...props }: DatePickerProps) {
    return (
        <div className="w-full">
            {label && <label htmlFor={id} className="label">{label}</label>}
            <div className="date-input-wrapper">
                <input
                    id={id}
                    type={type}
                    className={`input ${className}`}
                    {...props}
                />
                <Calendar size={16} className="calendar-icon" />
            </div>
        </div>
    );
}
