'use client';

import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Explication, PARAMETRE_LABELS } from '@/types/diagnostic-ia';
import { Info } from 'lucide-react';

interface ExplanationChartProps {
    explication: Explication;
}

export default function ExplanationChart({ explication }: ExplanationChartProps) {
    if (!explication || !explication.parametresInfluents) {
        return (
            <div className="p-6 bg-gray-50 rounded-lg text-center text-gray-500">
                Aucune explication disponible
            </div>
        );
    }

    // Préparer les données pour le graphique
    const chartData = explication.parametresInfluents.map(param => ({
        nom: PARAMETRE_LABELS[param.nom] || param.nom,
        nomComplet: param.nom,
        valeur: param.valeur,
        shapValue: Math.abs(param.shapValue),
        shapValueSigned: param.shapValue,
        impact: param.impact,
    }));

    // Trier par importance (valeur absolue SHAP)
    chartData.sort((a, b) => b.shapValue - a.shapValue);

    const CustomTooltip = ({ active, payload }: any) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div className="bg-white p-4 rounded-lg shadow-lg border border-gray-200">
                    <p className="font-semibold text-gray-900">{data.nom}</p>
                    <p className="text-sm text-gray-600 mt-1">
                        Valeur: <span className="font-medium">{data.valeur.toFixed(2)}</span>
                    </p>
                    <p className="text-sm text-gray-600">
                        SHAP: <span className="font-medium">{data.shapValueSigned.toFixed(4)}</span>
                    </p>
                    <p className="text-sm mt-1">
                        Impact: <span className={`font-medium ${data.impact === 'positif' ? 'text-green-600' : 'text-red-600'}`}>
                            {data.impact}
                        </span>
                    </p>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-4">
                <Info className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-900">
                    Explication SHAP - Paramètres influents
                </h3>
            </div>

            <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-900">
                    <strong>Méthode :</strong> {explication.methode}
                </p>
                <p className="text-sm text-blue-800 mt-1">
                    Ce graphique montre l'importance de chaque paramètre dans la décision de l'IA.
                    Plus la barre est longue, plus le paramètre a influencé le diagnostic.
                </p>
            </div>

            <ResponsiveContainer width="100%" height={300}>
                <BarChart
                    data={chartData}
                    layout="vertical"
                    margin={{ top: 5, right: 30, left: 120, bottom: 5 }}
                >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" label={{ value: 'Importance (SHAP)', position: 'insideBottom', offset: -5 }} />
                    <YAxis type="category" dataKey="nom" />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="shapValue" radius={[0, 8, 8, 0]}>
                        {chartData.map((entry, index) => (
                            <Cell
                                key={`cell-${index}`}
                                fill={entry.impact === 'positif' ? '#10b981' : '#ef4444'}
                            />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>

            {/* Légende */}
            <div className="mt-4 flex items-center justify-center gap-6">
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-green-500 rounded"></div>
                    <span className="text-sm text-gray-600">Impact positif</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-red-500 rounded"></div>
                    <span className="text-sm text-gray-600">Impact négatif</span>
                </div>
            </div>

            {/* Détails des paramètres */}
            <div className="mt-6 space-y-2">
                <h4 className="font-semibold text-gray-900 mb-3">Détails des paramètres</h4>
                {chartData.map((param, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex-1">
                            <div className="font-medium text-gray-900">{param.nom}</div>
                            <div className="text-sm text-gray-600">Valeur: {param.valeur.toFixed(2)}</div>
                        </div>
                        <div className="text-right">
                            <div className={`text-sm font-semibold ${param.impact === 'positif' ? 'text-green-600' : 'text-red-600'}`}>
                                {param.impact === 'positif' ? '+' : ''}{param.shapValueSigned.toFixed(4)}
                            </div>
                            <div className="text-xs text-gray-500">SHAP value</div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
