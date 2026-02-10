'use client';

import React from 'react';
import { useToast, Toast } from '@/lib/ToastContext';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';

const ToastItem = ({ toast }: { toast: Toast }) => {
    const { removeToast } = useToast();

    const icons = {
        success: <CheckCircle className="w-5 h-5 text-green-500" />,
        error: <AlertCircle className="w-5 h-5 text-red-500" />,
        info: <Info className="w-5 h-5 text-blue-500" />,
        warning: <AlertTriangle className="w-5 h-5 text-yellow-500" />,
    };

    const bgColors = {
        success: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800',
        error: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800',
        info: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800',
        warning: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800',
    };

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: -50, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
            className={`flex items-start w-full mb-4 p-5 rounded-2xl shadow-2xl border-2 ${bgColors[toast.type]} backdrop-blur-md`}
        >
            <div className="shrink-0 mt-0.5">
                {icons[toast.type]}
            </div>
            <div className="ml-4 flex-1">
                <p className="text-base font-semibold text-gray-900 dark:text-gray-100">
                    {toast.message}
                </p>
            </div>
            <button
                onClick={() => removeToast(toast.id)}
                className="ml-4 shrink-0 rounded-lg p-1.5 inline-flex items-center justify-center text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
                <X className="w-5 h-5" />
            </button>
        </motion.div>
    );
};

export const ToastContainer = () => {
    const { toasts } = useToast();

    return (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[9999] flex flex-col items-center pointer-events-none w-full max-w-md px-4">
            <div className="pointer-events-auto w-full">
                <AnimatePresence>
                    {toasts.map((toast) => (
                        <ToastItem key={toast.id} toast={toast} />
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
};
