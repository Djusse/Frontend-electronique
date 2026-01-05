'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { DiagnosticIA } from '@/types/diagnostic-ia';
import DiagnosticIACard from '@/components/DiagnosticIACard';
import { Loader2, AlertTriangle, RefreshCw } from 'lucide-react';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

export default function DiagnosticsIAListPage() {
    const router = useRouter();
    const [diagnostics, setDiagnostics] = useState<DiagnosticIA[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filter, setFilter] = useState<'all' | 'pending' | 'validated'>('all');

    useEffect(() => {
        fetchDiagnostics();
    }, [filter]);

    const fetchDiagnostics = async () => {
        try {
            setLoading(true);
            setError(null);

            let url = `${API_BASE_URL}/diagnostics-ia`;
            if (filter === 'pending') {
                url += '/pending';
            }

            const response = await axios.get(url);
            let data = response.data;

            // Filtrer côté client si nécessaire
            if (filter === 'validated') {
                data = data.filter((d: DiagnosticIA) => d.valideParMedecin === true);
            }

            setDiagnostics(data);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Erreur lors du chargement des diagnostics');
        } finally {
            setLoading(false);
        }
    };

    const handleViewDetails = (id: number) => {
        router.push(`/medecin/diagnostic-ia/${id}`);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
                    <p className="text-gray-600">Chargement des diagnostics...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center justify-between mb-6">
                        <h1 className="text-3xl font-bold text-gray-900">Diagnostics IA</h1>
                        <button
                            onClick={fetchDiagnostics}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                            <RefreshCw className="w-5 h-5" />
                            Actualiser
                        </button>
                    </div>

                    {/* Filtres */}
                    <div className="flex gap-3">
                        <button
                            onClick={() => setFilter('all')}
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === 'all'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-white text-gray-700 hover:bg-gray-100'
                                }`}
                        >
                            Tous
                        </button>
                        <button
                            onClick={() => setFilter('pending')}
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === 'pending'
                                    ? 'bg-yellow-600 text-white'
                                    : 'bg-white text-gray-700 hover:bg-gray-100'
                                }`}
                        >
                            En attente
                        </button>
                        <button
                            onClick={() => setFilter('validated')}
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === 'validated'
                                    ? 'bg-green-600 text-white'
                                    : 'bg-white text-gray-700 hover:bg-gray-100'
                                }`}
                        >
                            Validés
                        </button>
                    </div>
                </div>

                {/* Erreur */}
                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-center gap-3">
                        <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0" />
                        <p className="text-red-800">{error}</p>
                    </div>
                )}

                {/* Liste des diagnostics */}
                {diagnostics.length === 0 ? (
                    <div className="bg-white rounded-lg shadow-md p-12 text-center">
                        <p className="text-gray-500 text-lg">Aucun diagnostic trouvé</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {diagnostics.map((diagnostic) => (
                            <DiagnosticIACard
                                key={diagnostic.id}
                                diagnostic={diagnostic}
                                onViewDetails={() => handleViewDetails(diagnostic.id)}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
