'use client';

import React from 'react';
import { DiagnosticIA, CLASSE_LABELS, CLASSE_COLORS } from '@/types/diagnostic-ia';
import { CheckCircle2, XCircle, Clock, TrendingUp, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface DiagnosticIACardProps {
    diagnostic: DiagnosticIA;
    onViewDetails?: () => void;
}

export default function DiagnosticIACard({ diagnostic, onViewDetails }: DiagnosticIACardProps) {
    const classeLabel = CLASSE_LABELS[diagnostic.classePredite] || diagnostic.classePredite;
    const classeColor = CLASSE_COLORS[diagnostic.classePredite] || 'bg-gray-100 text-gray-800';

    const getValidationIcon = () => {
        if (diagnostic.valideParMedecin === true) {
            return <CheckCircle2 className="w-5 h-5 text-green-600" />;
        } else if (diagnostic.valideParMedecin === false) {
            return <XCircle className="w-5 h-5 text-red-600" />;
        } else {
            return <Clock className="w-5 h-5 text-yellow-600" />;
        }
    };

    const getValidationText = () => {
        if (diagnostic.valideParMedecin === true) {
            return 'Validé';
        } else if (diagnostic.valideParMedecin === false) {
            return 'Rejeté';
        } else {
            return 'En attente';
        }
    };

    const getConfidenceColor = (score: number) => {
        if (score >= 0.8) return 'text-green-600';
        if (score >= 0.6) return 'text-yellow-600';
        return 'text-red-600';
    };

    return (
        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg transition-shadow">
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${classeColor}`}>
                            {classeLabel}
                        </span>
                        <div className="flex items-center gap-2">
                            {getValidationIcon()}
                            <span className="text-sm text-gray-600">{getValidationText()}</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Calendar className="w-4 h-4" />
                        <span>
                            {format(new Date(diagnostic.createdAt), 'dd MMMM yyyy à HH:mm', { locale: fr })}
                        </span>
                    </div>
                </div>

                {/* Score de confiance */}
                <div className="text-right">
                    <div className="text-sm text-gray-600 mb-1">Confiance</div>
                    <div className={`text-3xl font-bold ${getConfidenceColor(diagnostic.scoreConfiance)}`}>
                        {(diagnostic.scoreConfiance * 100).toFixed(0)}%
                    </div>
                </div>
            </div>

            {/* Patient Info */}
            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                <div className="text-sm text-gray-600">Patient</div>
                <div className="font-semibold text-gray-900">{diagnostic.identifiantPatient}</div>
            </div>

            {/* Recommandations prioritaires */}
            {diagnostic.recommandations && diagnostic.recommandations.length > 0 && (
                <div className="mb-4">
                    <div className="text-sm font-semibold text-gray-700 mb-2">Recommandations prioritaires</div>
                    <div className="space-y-2">
                        {diagnostic.recommandations
                            .filter(r => r.priorite === 'haute')
                            .slice(0, 2)
                            .map((rec, idx) => (
                                <div key={idx} className="flex items-start gap-2 text-sm">
                                    <TrendingUp className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                                    <span className="text-gray-700">{rec.description}</span>
                                </div>
                            ))}
                    </div>
                </div>
            )}

            {/* Validation info */}
            {diagnostic.valideParMedecin !== null && diagnostic.medecinValidateurNom && (
                <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="text-sm text-blue-800">
                        <strong>Validé par :</strong> {diagnostic.medecinValidateurNom}
                    </div>
                    {diagnostic.commentaireMedecin && (
                        <div className="text-sm text-blue-700 mt-1">
                            <em>"{diagnostic.commentaireMedecin}"</em>
                        </div>
                    )}
                </div>
            )}

            {/* Action button */}
            {onViewDetails && (
                <button
                    onClick={onViewDetails}
                    className="w-full mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                    Voir les détails et explications
                </button>
            )}
        </div>
    );
}
