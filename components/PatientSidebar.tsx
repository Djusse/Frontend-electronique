'use client';

import React from 'react';
import { Activity, BarChart3, History, FileText, ChevronRight } from 'lucide-react';

export type PatientTab = 'overview' | 'charts' | 'history' | 'diagnostic';

interface PatientSidebarProps {
    activeTab: PatientTab;
    onTabChange: (tab: PatientTab) => void;
    hasAiPrediction?: boolean;
    alertCount?: number;
}

interface TabConfig {
    id: PatientTab;
    label: string;
    shortLabel: string;
    icon: React.ReactNode;
    description: string;
    color: string;
}

const TABS: TabConfig[] = [
    {
        id: 'overview',
        label: 'Vue d\'ensemble',
        shortLabel: 'Vue',
        icon: <Activity className="w-5 h-5" />,
        description: 'Paramètres actuels',
        color: 'from-blue-500 to-cyan-500',
    },
    {
        id: 'charts',
        label: 'Graphiques',
        shortLabel: 'Graphes',
        icon: <BarChart3 className="w-5 h-5" />,
        description: 'Évolution des paramètres',
        color: 'from-purple-500 to-pink-500',
    },
    {
        id: 'history',
        label: 'Historique',
        shortLabel: 'Hist.',
        icon: <History className="w-5 h-5" />,
        description: 'Mesures passées',
        color: 'from-emerald-500 to-teal-500',
    },
    {
        id: 'diagnostic',
        label: 'Établir Diagnostic',
        shortLabel: 'Diag.',
        icon: <FileText className="w-5 h-5" />,
        description: 'IA + Rédaction & Envoi',
        color: 'from-purple-500 to-pink-500',
    },
];

export default function PatientSidebar({
    activeTab,
    onTabChange,
    hasAiPrediction = false,
    alertCount = 0,
}: PatientSidebarProps) {
    return (
        <div className="w-20 lg:w-64 flex-shrink-0">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-3 lg:p-4 sticky top-24">
                {/* Header - visible on large screens */}
                <div className="hidden lg:block mb-4 pb-4 border-b border-gray-200 dark:border-gray-700">
                    <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Navigation
                    </h3>
                </div>

                {/* Tabs */}
                <nav className="space-y-2">
                    {TABS.map((tab) => {
                        const isActive = activeTab === tab.id;

                        return (
                            <button
                                key={tab.id}
                                onClick={() => onTabChange(tab.id)}
                                className={`
                                    w-full flex items-center gap-3 p-3 rounded-xl
                                    transition-all duration-200 group relative
                                    ${isActive
                                        ? `bg-gradient-to-r ${tab.color} text-white shadow-lg`
                                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                                    }
                                `}
                            >
                                {/* Icon with notification badge for AI tab */}
                                <span className="relative flex-shrink-0">
                                    {tab.icon}
                                    {tab.id === 'ai' && hasAiPrediction && (
                                        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-green-400 rounded-full border-2 border-white dark:border-gray-800" />
                                    )}
                                    {tab.id === 'overview' && alertCount > 0 && (
                                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                                            {alertCount}
                                        </span>
                                    )}
                                </span>

                                {/* Label - hidden on small screens */}
                                <div className="hidden lg:flex flex-1 items-center justify-between">
                                    <div className="text-left">
                                        <p className={`text-sm font-medium ${isActive ? 'text-white' : ''}`}>
                                            {tab.label}
                                        </p>
                                        <p className={`text-xs ${isActive ? 'text-white/70' : 'text-gray-400 dark:text-gray-500'}`}>
                                            {tab.description}
                                        </p>
                                    </div>
                                    {isActive && (
                                        <ChevronRight className="w-4 h-4 text-white/70" />
                                    )}
                                </div>
                            </button>
                        );
                    })}
                </nav>

                {/* Quick tips - visible on large screens */}
                <div className="hidden lg:block mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="p-3 bg-gradient-to-br from-primary-50 to-accent-50 dark:from-primary-900/20 dark:to-accent-900/20 rounded-xl">
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                            💡 <strong>Astuce</strong> : Utilisez le Diagnostic IA pour obtenir une analyse rapide des paramètres.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
