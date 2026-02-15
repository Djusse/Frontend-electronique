'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/AuthContext';
import { Navigation } from '@/components/Navigation';
import { diagnosticApi, DiagnosticApiResponse, parametresApi, ParametresApiResponse } from '@/lib/medecinApi';
import {
    ArrowLeft, Calendar, User, Clock, AlertTriangle, FileText,
    Activity, Thermometer, TrendingUp, Heart, Droplet, Users, Wind, CalendarDays
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function DiagnosticDetailPage() {
    const { user, isAuthenticated } = useAuth();
    const router = useRouter();
    const params = useParams();
    const diagnosticId = parseInt(params.id as string);

    const [diagnostic, setDiagnostic] = useState<DiagnosticApiResponse | null>(null);
    const [parametres, setParametres] = useState<ParametresApiResponse | any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!isAuthenticated || user?.role !== 'medecin') {
            router.push('/login');
            return;
        }
        fetchData();
    }, [isAuthenticated, user, diagnosticId]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const diagData = await diagnosticApi.getById(diagnosticId);
            setDiagnostic(diagData);

            if (diagData && diagData.parametresId) {
                try {
                    const paramsData = await parametresApi.getById(diagData.parametresId);
                    setParametres(paramsData);
                } catch (e) {
                    console.error("Erreur chargement paramètres", e);
                }
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erreur chargement diagnostic');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const getUrgencyColor = (niveau: string | undefined) => {
        switch (niveau?.toUpperCase()) {
            case 'CRITIQUE': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
            case 'ÉLEVÉ': case 'ELEVE': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400';
            case 'MOYEN': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
            default: return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
        }
    };

    if (!isAuthenticated || user?.role !== 'medecin') return null;

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    if (error || !diagnostic) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
                <Navigation />
                <div className="max-w-4xl mx-auto px-4 py-8">
                    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6 text-center">
                        <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                        <p className="text-red-700 dark:text-red-400">{error || 'Diagnostic introuvable'}</p>
                        <Link href="/medecin/historique" className="mt-4 inline-block px-4 py-2 bg-white border border-gray-300 rounded-lg">
                            Retour à l'historique
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-12">
            <Navigation />

            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header Navigation */}
                <div className="mb-8">
                    <Link
                        href="/medecin/historique"
                        className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 mb-4"
                    >
                        <ArrowLeft className="w-4 h-4 mr-1" />
                        Retour à l'historique
                    </Link>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                <FileText className="w-6 h-6 text-primary-600" />
                                Détail du Diagnostic
                            </h1>
                            <div className="flex items-center gap-3 mt-2 text-sm text-gray-500 dark:text-gray-400">
                                <span className="flex items-center gap-1">
                                    <Clock className="w-4 h-4" />
                                    {diagnostic.dateDiagnostic ? format(new Date(diagnostic.dateDiagnostic), 'dd MMM yyyy à HH:mm', { locale: fr }) : 'Date inconnue'}
                                </span>
                                <span>•</span>
                                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getUrgencyColor(diagnostic.niveauUrgence)}`}>
                                    {diagnostic.niveauUrgence || 'Normal'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Patient Info Card */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
                            <User className="w-6 h-6 text-gray-500 dark:text-gray-400" />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                                Patient : {diagnostic.identifiantPatient || 'N/A'}
                            </h2>
                            {parametres && (
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    {parametres.agePatient} ans • {parametres.semaineGrossesse} SA
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Diagnostic Content */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden mb-6">
                    <div className="p-6">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Conclusion Médicale</h3>
                        <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4 text-gray-800 dark:text-gray-200 whitespace-pre-line leading-relaxed">
                            {diagnostic.contenu}
                        </div>

                        {diagnostic.recommandations && (
                            <div className="mt-6">
                                <h4 className="font-medium text-gray-900 dark:text-white mb-2">Recommandations</h4>
                                <div className="p-4 bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800/20 rounded-xl text-blue-800 dark:text-blue-300">
                                    {diagnostic.recommandations}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Patient Parameters Snapshot */}
                {parametres && (
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Données Vitales (au moment du diagnostic)</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {/* Température */}
                            <div className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                                <div className="flex items-center gap-2 mb-1 text-sm text-gray-500 dark:text-gray-400">
                                    <Thermometer className="w-4 h-4" /> Température
                                </div>
                                <div className="text-lg font-semibold text-gray-900 dark:text-white">
                                    {parametres.temperature}°C
                                </div>
                            </div>

                            {/* Tension */}
                            <div className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                                <div className="flex items-center gap-2 mb-1 text-sm text-gray-500 dark:text-gray-400">
                                    <TrendingUp className="w-4 h-4" /> Tension
                                </div>
                                <div className="text-lg font-semibold text-gray-900 dark:text-white">
                                    {parametres.pressionArterielleSystolique}/{parametres.pressionArterielleDiastolique}
                                </div>
                            </div>

                            {/* Coeur */}
                            <div className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                                <div className="flex items-center gap-2 mb-1 text-sm text-gray-500 dark:text-gray-400">
                                    <Heart className="w-4 h-4" /> Fréq. Fœtale
                                </div>
                                <div className="text-lg font-semibold text-gray-900 dark:text-white">
                                    {parametres.frequenceFoetale} bpm
                                </div>
                            </div>

                            {/* Poids & Taille */}
                            <div className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                                <div className="flex items-center gap-2 mb-1 text-sm text-gray-500 dark:text-gray-400">
                                    <Activity className="w-4 h-4" /> Poids & Taille
                                </div>
                                <div className="text-lg font-semibold text-gray-900 dark:text-white">
                                    {parametres.poidsPatient} kg / {parametres.taillePatient || '-'} cm
                                </div>
                            </div>

                            {/* Glycémie */}
                            <div className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                                <div className="flex items-center gap-2 mb-1 text-sm text-gray-500 dark:text-gray-400">
                                    <Droplet className="w-4 h-4" /> Glycémie
                                </div>
                                <div className="text-lg font-semibold text-gray-900 dark:text-white">
                                    {parametres.glycemie || '-'} mmol/L
                                </div>
                            </div>

                            {/* Saturation O₂ */}
                            <div className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                                <div className="flex items-center gap-2 mb-1 text-sm text-gray-500 dark:text-gray-400">
                                    <Wind className="w-4 h-4" /> SpO₂
                                </div>
                                <div className="text-lg font-semibold text-gray-900 dark:text-white">
                                    {parametres.saturationOxygene ? `${parametres.saturationOxygene}%` : '-'}
                                </div>
                            </div>

                            {/* DDR + DPA */}
                            <div className="p-3 bg-violet-50 dark:bg-violet-900/20 rounded-lg col-span-2">
                                <div className="flex items-center gap-2 mb-1 text-sm text-gray-500 dark:text-gray-400">
                                    <CalendarDays className="w-4 h-4" /> Dates Obstétricales
                                </div>
                                {parametres.dateDernieresRegles ? (
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">DDR</p>
                                            <p className="text-base font-semibold text-gray-900 dark:text-white">
                                                {format(new Date(parametres.dateDernieresRegles), 'dd MMM yyyy', { locale: fr })}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">DPA (Accouchement)</p>
                                            <p className="text-base font-semibold text-violet-700 dark:text-violet-300">
                                                {format(new Date(new Date(parametres.dateDernieresRegles).getTime() + 280 * 24 * 60 * 60 * 1000), 'dd MMM yyyy', { locale: fr })}
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-lg font-semibold text-gray-900 dark:text-white">-</div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
