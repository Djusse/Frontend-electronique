'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/AuthContext';
import { Navigation } from '@/components/Navigation';
import { diagnosticApi, DiagnosticApiResponse } from '@/lib/medecinApi';
import {
    FileText, ArrowLeft, Calendar, User, Clock, AlertTriangle,
    ChevronRight, Loader2, Search, Filter
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function MedecinHistoriquePage() {
    const { user, isAuthenticated } = useAuth();
    const router = useRouter();
    const [diagnostics, setDiagnostics] = useState<DiagnosticApiResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        if (!isAuthenticated || user?.role !== 'medecin') {
            router.push('/login');
            return;
        }
        fetchDiagnostics();
    }, [isAuthenticated, user, router]);

    const fetchDiagnostics = async () => {
        if (!user?.id) return;

        try {
            setLoading(true);
            setError(null);
            const data = await diagnosticApi.getByMedecinId(user.id);
            // Sort by date (most recent first)
            const sorted = data.sort((a, b) => {
                const dateA = a.dateDiagnostic ? new Date(a.dateDiagnostic).getTime() : 0;
                const dateB = b.dateDiagnostic ? new Date(b.dateDiagnostic).getTime() : 0;
                return dateB - dateA;
            });
            setDiagnostics(sorted);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erreur lors du chargement');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (!isAuthenticated || user?.role !== 'medecin') {
        return null;
    }

    // Filter diagnostics based on search term
    const filteredDiagnostics = diagnostics.filter(d => {
        const searchLower = searchTerm.toLowerCase();
        if (!searchLower) return true;

        return (
            (d.identifiantPatient || '').toLowerCase().includes(searchLower) ||
            (d.contenu || '').toLowerCase().includes(searchLower) ||
            (d.niveauUrgence || '').toLowerCase().includes(searchLower)
        );
    });

    const getUrgencyColor = (niveau: string | undefined) => {
        switch (niveau?.toUpperCase()) {
            case 'CRITIQUE':
                return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
            case 'ÉLEVÉ':
            case 'ELEVE':
                return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400';
            case 'MOYEN':
                return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
            case 'FAIBLE':
            default:
                return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
            <Navigation />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="mb-8">
                    <Link
                        href="/medecin"
                        className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 mb-4"
                    >
                        <ArrowLeft className="w-4 h-4 mr-1" />
                        Retour au tableau de bord
                    </Link>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                                Historique des Diagnostics
                            </h1>
                            <p className="mt-1 text-gray-500 dark:text-gray-400">
                                Consultez tous vos diagnostics passés
                            </p>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                            <FileText className="w-5 h-5" />
                            <span>{diagnostics.length} diagnostic{diagnostics.length > 1 ? 's' : ''}</span>
                        </div>
                    </div>
                </div>

                {/* Search Bar */}
                <div className="mb-6">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Rechercher par patient, contenu ou niveau d'urgence..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                        />
                    </div>
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="flex items-center justify-center py-20">
                        <div className="flex flex-col items-center space-y-4">
                            <Loader2 className="w-12 h-12 text-primary-600 animate-spin" />
                            <p className="text-gray-600 dark:text-gray-400">Chargement de l'historique...</p>
                        </div>
                    </div>
                )}

                {/* Error State */}
                {error && (
                    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6 text-center">
                        <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                        <p className="text-red-700 dark:text-red-400">{error}</p>
                        <button
                            onClick={fetchDiagnostics}
                            className="mt-4 px-4 py-2 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors"
                        >
                            Réessayer
                        </button>
                    </div>
                )}

                {/* Empty State */}
                {!loading && !error && filteredDiagnostics.length === 0 && (
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-12 text-center">
                        <FileText className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                            {searchTerm ? 'Aucun résultat' : 'Aucun diagnostic'}
                        </h3>
                        <p className="text-gray-500 dark:text-gray-400">
                            {searchTerm
                                ? 'Aucun diagnostic ne correspond à votre recherche.'
                                : "Vous n'avez pas encore établi de diagnostic."
                            }
                        </p>
                    </div>
                )}

                {/* Diagnostics List */}
                {!loading && !error && filteredDiagnostics.length > 0 && (
                    <div className="space-y-4">
                        {filteredDiagnostics.map((diagnostic) => (
                            <div
                                key={diagnostic.id}
                                className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-xl transition-shadow"
                            >
                                <div className="p-6">
                                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                                        {/* Left Side - Patient Info */}
                                        <div className="flex items-start gap-4">
                                            <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center flex-shrink-0">
                                                <User className="w-6 h-6 text-white" />
                                            </div>
                                            <div>
                                                <h3 className="font-semibold text-gray-900 dark:text-white">
                                                    Patient: {diagnostic.identifiantPatient || 'N/A'}
                                                </h3>
                                                <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-gray-500 dark:text-gray-400">
                                                    <span className="flex items-center gap-1">
                                                        <Calendar className="w-4 h-4" />
                                                        {diagnostic.dateDiagnostic
                                                            ? format(new Date(diagnostic.dateDiagnostic), 'dd MMM yyyy à HH:mm', { locale: fr })
                                                            : 'Date inconnue'
                                                        }
                                                    </span>
                                                    {diagnostic.niveauUrgence && (
                                                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getUrgencyColor(diagnostic.niveauUrgence)}`}>
                                                            {diagnostic.niveauUrgence}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Right Side - Actions */}
                                        <div className="flex items-center gap-2">
                                            <Link
                                                href={`/medecin/diagnostic/${diagnostic.id}`}
                                                className="px-4 py-2 bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-900/50 transition-colors text-sm font-medium flex items-center gap-1"
                                            >
                                                Voir détails
                                                <ChevronRight className="w-4 h-4" />
                                            </Link>
                                        </div>
                                    </div>

                                    {/* Diagnostic Content */}
                                    <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                                        <p className="text-gray-700 dark:text-gray-300 text-sm line-clamp-2">
                                            {diagnostic.contenu}
                                        </p>
                                        {diagnostic.recommandations && (
                                            <p className="mt-2 text-gray-500 dark:text-gray-400 text-sm italic">
                                                <strong>Recommandations:</strong> {diagnostic.recommandations}
                                            </p>
                                        )}
                                    </div>


                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
