'use client';

import React from 'react';

interface PhoneInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    error?: string;
    helperText?: string;
}

export function PhoneInput({ label, error, helperText, className, onChange, ...props }: PhoneInputProps) {
    // Regex for E.164 international format: +[1-9] followed by up to 14 digits
    const internationalPhoneRegex = /^\+[1-9]\d{1,14}$/;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (onChange) {
            onChange(e);
        }
    };

    return (
        <div className={className}>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {label}
            </label>
            <div className="relative">
                <input
                    type="tel"
                    className={`w-full px-4 py-2 bg-white dark:bg-gray-800 border rounded-lg focus:ring-2 focus:ring-primary-500 transition-colors
                        ${error ? 'border-red-500 focus:border-red-500' : 'border-gray-300 dark:border-gray-600 focus:border-primary-500'}
                        text-gray-900 dark:text-white placeholder-gray-400`}
                    placeholder="+237600000000"
                    onChange={handleChange}
                    {...props}
                />
            </div>
            {error && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>
            )}
            {!error && helperText && (
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{helperText}</p>
            )}
            {!error && (
                <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                    Format requis: International (ex: +237...)
                </p>
            )}
        </div>
    );
}

export const isValidInternationalPhone = (phone: string): boolean => {
    const regex = /^\+[1-9]\d{1,14}$/;
    return regex.test(phone);
};
