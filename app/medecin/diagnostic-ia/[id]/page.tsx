'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import axios from 'axios';
import { DiagnosticIA, CLASSE_LABELS, CLASSE_COLORS } from '@/types/diagnostic-ia';
import ConfidenceGauge from '@/components/ConfidenceGauge';
import ExplanationChart from '@/components/ExplanationChart';
import RecommendationsList from '@/components/RecommendationsList';
import PatientHistory from '@/components/PatientHistory';
import AIRatingStars from '@/components/AIRatingStars';
import { useToast } from '@/lib/ToastContext';
import { ArrowLeft, CheckCircle, XCircle, Loader2, AlertTriangle } from 'lucide-react';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

export default function DiagnosticIADetailPage() {
    const params = useParams();
    const router = useRouter();
    const diagnosticId = params.id as string;

    const [diagnostic, setDiagnostic] = useState<DiagnosticIA | null>(null);
    const [history, setHistory] = useState<DiagnosticIA[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [validating, setValidating] = useState(false);
    const { showToast } = useToast();

    useEffect(() => {
        fetchDiagnostic();
    }, [diagnosticId]);

    const fetchDiagnostic = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`${API_BASE_URL}/diagnostics-ia/${diagnosticId}`);
            setDiagnostic(response.data);

            // Charger l'historique du patient
            if (response.data.identifiantPatient) {
                const historyResponse = await axios.get(
                    `${API_BASE_URL}/diagnostics-ia/patient/${response.data.identifiantPatient}/history`
                );
                setHistory(historyResponse.data);
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Erreur lors du chargement du diagnostic');
        } finally {
            setLoading(false);
        }
    };

    const handleValidation = async (isValid: boolean) => {
        if (!diagnostic) return;

        const commentaire = prompt(
            isValid
                ? 'Commentaire de validation (optionnel):'
                : 'Raison du rejet (optionnel):'
        );

        try {
            setValidating(true);
            await axios.put(`${API_BASE_URL}/diagnostics-ia/${diagnostic.id}/validate`, {
                isValid,
                medecinId: 1, // TODO: Récupérer l'ID du médecin connecté
                commentaire: commentaire || undefined,
            });

            // Recharger le diagnostic
            await fetchDiagnostic();
            showToast(isValid ? 'Diagnostic validé avec succès' : 'Diagnostic rejeté', isValid ? 'success' : 'warning');
        } catch (err: any) {
            showToast('Erreur lors de la validation: ' + (err.response?.data?.message || err.message), 'error');
        } finally {
            setValidating(false);
        }
    };

    const handleRating = async (rating: number, comment?: string) => {
        if (!diagnostic) return;

        try {
            await axios.put(`${API_BASE_URL}/diagnostics-ia/${diagnostic.id}/rate`, {
                noteIa: rating,
                commentaireMedecin: comment,
                medecinId: 1, // TODO: Récupérer l'ID du médecin connecté
            });

            // Recharger le diagnostic pour afficher la nouvelle note
            await fetchDiagnostic();
        } catch (err: any) {
            console.error('Failed to submit rating:', err);
            throw err; // Propagate error to AIRatingStars component
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="w-12 h-12 text-blue-600 dark:text-blue-400 animate-spin mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-300">Chargement du diagnostic...</p>
                </div>
            </div>
        );
    }

    if (error || !diagnostic) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 max-w-md">
                    <AlertTriangle className="w-12 h-12 text-red-600 dark:text-red-400 mx-auto mb-4" />
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white text-center mb-2">Erreur</h2>
                    <p className="text-gray-600 dark:text-gray-300 text-center mb-4">{error || 'Diagnostic non trouvé'}</p>
                    <button
                        onClick={() => router.back()}
                        className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                        Retour
                    </button>
                </div>
            </div>
        );
    }

    const classeLabel = CLASSE_LABELS[diagnostic.classePredite] || diagnostic.classePredite;
    const classeColor = CLASSE_COLORS[diagnostic.classePredite] || 'bg-gray-100 text-gray-800';

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-6">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white mb-4"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        Retour
                    </button>

                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
                        <div className="flex items-start justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                                    Diagnostic IA #{diagnostic.id}
                                </h1>
                                <div className="flex items-center gap-3">
                                    <span className={`px-4 py-2 rounded-full text-lg font-semibold border ${classeColor}`}>
                                        {classeLabel}
                                    </span>
                                    <span className="text-gray-600 dark:text-gray-300">
                                        Patient: <strong>{diagnostic.identifiantPatient}</strong>
                                    </span>
                                </div>
                            </div>

                            {/* Actions de validation */}
                            {diagnostic.valideParMedecin === null && (
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => handleValidation(true)}
                                        disabled={validating}
                                        className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                                    >
                                        <CheckCircle className="w-5 h-5" />
                                        Valider
                                    </button>
                                    <button
                                        onClick={() => handleValidation(false)}
                                        disabled={validating}
                                        className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                                    >
                                        <XCircle className="w-5 h-5" />
                                        Rejeter
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Contenu principal */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Colonne gauche - Score de confiance */}
                    <div className="lg:col-span-1">
                        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 sticky top-6">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 text-center">
                                Score de confiance
                            </h2>
                            <div className="flex justify-center">
                                <ConfidenceGauge score={diagnostic.scoreConfiance} size="lg" />
                            </div>

                            {/* Probabilités */}
                            <div className="mt-6">
                                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Toutes les probabilités</h3>
                                <div className="space-y-2">
                                    {Object.entries(diagnostic.probabilites || {})
                                        .sort(([, a], [, b]) => b - a)
                                        .map(([classe, prob]) => (
                                            <div key={classe} className="flex items-center justify-between">
                                                <span className="text-sm text-gray-600 dark:text-gray-400">
                                                    {CLASSE_LABELS[classe] || classe}
                                                </span>
                                                <span className="text-sm font-semibold text-gray-900 dark:text-white">
                                                    {(prob * 100).toFixed(1)}%
                                                </span>
                                            </div>
                                        ))}
                                </div>
                            </div>

                            {/* Rating component - always visible */}
                            <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                                <AIRatingStars
                                    currentRating={diagnostic.noteIa}
                                    onRate={handleRating}
                                    size="md"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Colonne droite - Explications et recommandations */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Explication SHAP */}
                        {diagnostic.explication && (
                            <ExplanationChart explication={diagnostic.explication} />
                        )}

                        {/* Recommandations */}
                        <RecommendationsList recommandations={diagnostic.recommandations} />

                        {/* Historique du patient */}
                        {history.length > 0 && (
                            <PatientHistory
                                diagnostics={history}
                                identifiantPatient={diagnostic.identifiantPatient}
                            />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
