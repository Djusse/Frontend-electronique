'use client';

import React from 'react';
import { DiagnosticIA } from '@/types/diagnostic-ia';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { TrendingUp, Calendar } from 'lucide-react';

interface PatientHistoryProps {
    diagnostics: DiagnosticIA[];
    identifiantPatient: string;
}

export default function PatientHistory({ diagnostics, identifiantPatient }: PatientHistoryProps) {
    if (!diagnostics || diagnostics.length === 0) {
        return (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Historique du patient</h3>
                <div className="p-6 bg-gray-50 rounded-lg text-center text-gray-500">
                    Aucun historique disponible pour ce patient
                </div>
            </div>
        );
    }

    // Trier par date (plus ancien au plus récent)
    const sortedDiagnostics = [...diagnostics].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );

    // Préparer les données pour le graphique d'évolution de confiance
    const confidenceData = sortedDiagnostics.map((diag, index) => ({
        index: index + 1,
        date: format(new Date(diag.createdAt), 'dd/MM', { locale: fr }),
        confiance: diag.scoreConfiance * 100,
        classe: diag.classePredite,
    }));

    return (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-6">
                <TrendingUp className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-900">
                    Historique du patient - {identifiantPatient}
                </h3>
            </div>

            {/* Graphique d'évolution */}
            <div className="mb-6">
                <h4 className="text-sm font-semibold text-gray-700 mb-3">Évolution du score de confiance</h4>
                <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={confidenceData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis domain={[0, 100]} label={{ value: 'Confiance (%)', angle: -90, position: 'insideLeft' }} />
                        <Tooltip
                            content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                    return (
                                        <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200">
                                            <p className="text-sm font-semibold">{payload[0].payload.date}</p>
                                            <p className="text-sm text-gray-600">
                                                Confiance: <span className="font-medium">{payload[0].value}%</span>
                                            </p>
                                            <p className="text-sm text-gray-600">
                                                Classe: <span className="font-medium">{payload[0].payload.classe}</span>
                                            </p>
                                        </div>
                                    );
                                }
                                return null;
                            }}
                        />
                        <Line
                            type="monotone"
                            dataKey="confiance"
                            stroke="#3b82f6"
                            strokeWidth={2}
                            dot={{ fill: '#3b82f6', r: 4 }}
                            activeDot={{ r: 6 }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            {/* Timeline des diagnostics */}
            <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-3">Timeline des diagnostics</h4>
                <div className="space-y-4">
                    {sortedDiagnostics.map((diag, index) => (
                        <div key={diag.id} className="relative pl-8 pb-4 border-l-2 border-gray-200 last:border-l-0">
                            {/* Point sur la timeline */}
                            <div className="absolute left-0 top-0 -translate-x-1/2 w-4 h-4 rounded-full bg-blue-600 border-2 border-white"></div>

                            <div className="bg-gray-50 rounded-lg p-4">
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                        <Calendar className="w-4 h-4 text-gray-500" />
                                        <span className="text-sm font-medium text-gray-900">
                                            {format(new Date(diag.createdAt), 'dd MMMM yyyy à HH:mm', { locale: fr })}
                                        </span>
                                    </div>
                                    <span className="text-sm font-semibold text-blue-600">
                                        {(diag.scoreConfiance * 100).toFixed(0)}%
                                    </span>
                                </div>

                                <div className="flex items-center gap-2 mb-2">
                                    <span className="text-sm text-gray-600">Diagnostic:</span>
                                    <span className="text-sm font-semibold text-gray-900">{diag.classePredite}</span>
                                </div>

                                {diag.valideParMedecin !== null && (
                                    <div className="mt-2 text-xs text-gray-600">
                                        {diag.valideParMedecin ? '✓ Validé' : '✗ Rejeté'} par {diag.medecinValidateurNom}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Statistiques */}
            <div className="mt-6 grid grid-cols-3 gap-4">
                <div className="bg-blue-50 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-blue-600">{diagnostics.length}</div>
                    <div className="text-sm text-gray-600">Diagnostics</div>
                </div>
                <div className="bg-green-50 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-green-600">
                        {diagnostics.filter(d => d.valideParMedecin === true).length}
                    </div>
                    <div className="text-sm text-gray-600">Validés</div>
                </div>
                <div className="bg-yellow-50 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-yellow-600">
                        {diagnostics.filter(d => d.valideParMedecin === null).length}
                    </div>
                    <div className="text-sm text-gray-600">En attente</div>
                </div>
            </div>
        </div>
    );
}
