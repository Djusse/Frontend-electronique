'use client';

import { useTheme } from '@/lib/ThemeContext';
import { Sun, Moon } from 'lucide-react';

export function ThemeToggle() {
    const { theme, toggleTheme } = useTheme();

    return (
        <button
            onClick={toggleTheme}
            className="relative w-14 h-8 rounded-full bg-gray-200 dark:bg-gray-700 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800"
            aria-label={theme === 'light' ? 'Passer au mode sombre' : 'Passer au mode clair'}
        >
            <div
                className={`absolute top-1 w-6 h-6 rounded-full bg-white dark:bg-gray-900 shadow-md transition-all duration-300 flex items-center justify-center ${theme === 'dark' ? 'left-7' : 'left-1'
                    }`}
            >
                {theme === 'light' ? (
                    <Sun className="w-4 h-4 text-yellow-500" />
                ) : (
                    <Moon className="w-4 h-4 text-blue-400" />
                )}
            </div>
        </button>
    );
}
