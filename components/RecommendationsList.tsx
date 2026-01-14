'use client';

import React from 'react';
import { Recommandation } from '@/types/diagnostic-ia';
import { AlertTriangle, AlertCircle, Info, CheckCircle } from 'lucide-react';

interface RecommendationsListProps {
    recommandations: Recommandation[];
}

export default function RecommendationsList({ recommandations }: RecommendationsListProps) {
    if (!recommandations || recommandations.length === 0) {
        return (
            <div className="p-6 bg-gray-50 rounded-lg text-center text-gray-500">
                Aucune recommandation disponible
            </div>
        );
    }

    const getPriorityIcon = (priorite: string) => {
        switch (priorite) {
            case 'haute':
                return <AlertTriangle className="w-5 h-5 text-red-600" />;
            case 'moyenne':
                return <AlertCircle className="w-5 h-5 text-yellow-600" />;
            case 'basse':
                return <Info className="w-5 h-5 text-blue-600" />;
            default:
                return <CheckCircle className="w-5 h-5 text-gray-600" />;
        }
    };

    const getPriorityColor = (priorite: string) => {
        switch (priorite) {
            case 'haute':
                return 'bg-red-50 border-red-200';
            case 'moyenne':
                return 'bg-yellow-50 border-yellow-200';
            case 'basse':
                return 'bg-blue-50 border-blue-200';
            default:
                return 'bg-gray-50 border-gray-200';
        }
    };

    const getPriorityBadgeColor = (priorite: string) => {
        switch (priorite) {
            case 'haute':
                return 'bg-red-100 text-red-800 border-red-300';
            case 'moyenne':
                return 'bg-yellow-100 text-yellow-800 border-yellow-300';
            case 'basse':
                return 'bg-blue-100 text-blue-800 border-blue-300';
            default:
                return 'bg-gray-100 text-gray-800 border-gray-300';
        }
    };

    // Grouper par priorité
    const groupedRecommandations = {
        haute: recommandations.filter(r => r.priorite === 'haute'),
        moyenne: recommandations.filter(r => r.priorite === 'moyenne'),
        basse: recommandations.filter(r => r.priorite === 'basse'),
    };

    return (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Recommandations cliniques
            </h3>

            <div className="space-y-4">
                {/* Priorité haute */}
                {groupedRecommandations.haute.length > 0 && (
                    <div>
                        <h4 className="text-sm font-semibold text-red-700 mb-2 flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4" />
                            Priorité haute
                        </h4>
                        <div className="space-y-2">
                            {groupedRecommandations.haute.map((rec, idx) => (
                                <RecommendationCard key={idx} recommandation={rec} />
                            ))}
                        </div>
                    </div>
                )}

                {/* Priorité moyenne */}
                {groupedRecommandations.moyenne.length > 0 && (
                    <div>
                        <h4 className="text-sm font-semibold text-yellow-700 mb-2 flex items-center gap-2">
                            <AlertCircle className="w-4 h-4" />
                            Priorité moyenne
                        </h4>
                        <div className="space-y-2">
                            {groupedRecommandations.moyenne.map((rec, idx) => (
                                <RecommendationCard key={idx} recommandation={rec} />
                            ))}
                        </div>
                    </div>
                )}

                {/* Priorité basse */}
                {groupedRecommandations.basse.length > 0 && (
                    <div>
                        <h4 className="text-sm font-semibold text-blue-700 mb-2 flex items-center gap-2">
                            <Info className="w-4 h-4" />
                            Priorité basse
                        </h4>
                        <div className="space-y-2">
                            {groupedRecommandations.basse.map((rec, idx) => (
                                <RecommendationCard key={idx} recommandation={rec} />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

function RecommendationCard({ recommandation }: { recommandation: Recommandation }) {
    const getPriorityIcon = (priorite: string) => {
        switch (priorite) {
            case 'haute':
                return <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0" />;
            case 'moyenne':
                return <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0" />;
            case 'basse':
                return <Info className="w-5 h-5 text-blue-600 flex-shrink-0" />;
            default:
                return <CheckCircle className="w-5 h-5 text-gray-600 flex-shrink-0" />;
        }
    };

    const getPriorityColor = (priorite: string) => {
        switch (priorite) {
            case 'haute':
                return 'bg-red-50 border-red-200';
            case 'moyenne':
                return 'bg-yellow-50 border-yellow-200';
            case 'basse':
                return 'bg-blue-50 border-blue-200';
            default:
                return 'bg-gray-50 border-gray-200';
        }
    };

    const getPriorityBadgeColor = (priorite: string) => {
        switch (priorite) {
            case 'haute':
                return 'bg-red-100 text-red-800 border-red-300';
            case 'moyenne':
                return 'bg-yellow-100 text-yellow-800 border-yellow-300';
            case 'basse':
                return 'bg-blue-100 text-blue-800 border-blue-300';
            default:
                return 'bg-gray-100 text-gray-800 border-gray-300';
        }
    };

    return (
        <div className={`p-4 rounded-lg border ${getPriorityColor(recommandation.priorite)}`}>
            <div className="flex items-start gap-3">
                {getPriorityIcon(recommandation.priorite)}
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                        <span className="font-semibold text-gray-900">{recommandation.categorie}</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${getPriorityBadgeColor(recommandation.priorite)}`}>
                            {recommandation.priorite}
                        </span>
                    </div>
                    <p className="text-sm text-gray-700">{recommandation.description}</p>
                </div>
            </div>
        </div>
    );
}
