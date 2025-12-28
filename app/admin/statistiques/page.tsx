'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { AdminSidebar } from '@/components/AdminSidebar';
import { getStatistics, mockMedecins, mockDispositifs, mockRecentDiagnostics } from '@/lib/mockData';
import {
    BarChart3, TrendingUp, Users, Activity,
    Calendar, Clock, CheckCircle, Heart
} from 'lucide-react';

export default function StatistiquesPage() {
    const { user, isAuthenticated } = useAuth();
    const router = useRouter();
    const stats = getStatistics();

    useEffect(() => {
        if (!isAuthenticated || user?.role !== 'admin') {
            router.push('/login');
        }
    }, [isAuthenticated, user, router]);

    if (!isAuthenticated || user?.role !== 'admin') {
        return null;
    }

    // Classement des médecins
    const topMedecins = [...mockMedecins]
        .sort((a, b) => b.nombreDiagnostics - a.nombreDiagnostics)
        .slice(0, 5);

    // Dispositifs par statut
    const dispositifsParStatut = {
        actif: mockDispositifs.filter(d => d.statut === 'actif').length,
        maintenance: mockDispositifs.filter(d => d.statut === 'maintenance').length,
        inactif: mockDispositifs.filter(d => d.statut === 'inactif').length
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <AdminSidebar />

            <main className="ml-64 p-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Statistiques</h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                        Analyse détaillée des performances de la plateforme
                    </p>
                </div>

                {/* Vue d'ensemble */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center space-x-4">
                            <div className="w-14 h-14 bg-blue-100 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center">
                                <BarChart3 className="w-7 h-7 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Total Diagnostics</p>
                                <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalDiagnostics}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center space-x-4">
                            <div className="w-14 h-14 bg-green-100 dark:bg-green-900/30 rounded-2xl flex items-center justify-center">
                                <TrendingUp className="w-7 h-7 text-green-600 dark:text-green-400" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Taux Réponse</p>
                                <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.tauxReponse}%</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center space-x-4">
                            <div className="w-14 h-14 bg-purple-100 dark:bg-purple-900/30 rounded-2xl flex items-center justify-center">
                                <Clock className="w-7 h-7 text-purple-600 dark:text-purple-400" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Temps Moyen</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.tempsReponseMoyen}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center space-x-4">
                            <div className="w-14 h-14 bg-orange-100 dark:bg-orange-900/30 rounded-2xl flex items-center justify-center">
                                <Heart className="w-7 h-7 text-orange-600 dark:text-orange-400" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Patients Suivis</p>
                                <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalPatients}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Graphiques de période */}
                <div className="grid md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold">Aujourd&apos;hui</h3>
                            <Calendar className="w-5 h-5 opacity-80" />
                        </div>
                        <p className="text-5xl font-bold">{stats.diagnosticsAujourdHui}</p>
                        <p className="text-blue-100 mt-2">diagnostics effectués</p>
                        <div className="mt-4 h-2 bg-blue-400/30 rounded-full">
                            <div className="h-full bg-white rounded-full" style={{ width: `${Math.min((stats.diagnosticsAujourdHui / 20) * 100, 100)}%` }}></div>
                        </div>
                        <p className="text-xs text-blue-200 mt-1">Objectif: 20</p>
                    </div>

                    <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold">Cette Semaine</h3>
                            <Calendar className="w-5 h-5 opacity-80" />
                        </div>
                        <p className="text-5xl font-bold">{stats.diagnosticsCetteSemaine}</p>
                        <p className="text-green-100 mt-2">diagnostics effectués</p>
                        <div className="mt-4 h-2 bg-green-400/30 rounded-full">
                            <div className="h-full bg-white rounded-full" style={{ width: `${Math.min((stats.diagnosticsCetteSemaine / 100) * 100, 100)}%` }}></div>
                        </div>
                        <p className="text-xs text-green-200 mt-1">Objectif: 100</p>
                    </div>

                    <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-6 text-white">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold">Ce Mois</h3>
                            <Calendar className="w-5 h-5 opacity-80" />
                        </div>
                        <p className="text-5xl font-bold">{stats.diagnosticsCeMois}</p>
                        <p className="text-purple-100 mt-2">diagnostics effectués</p>
                        <div className="mt-4 h-2 bg-purple-400/30 rounded-full">
                            <div className="h-full bg-white rounded-full" style={{ width: `${Math.min((stats.diagnosticsCeMois / 400) * 100, 100)}%` }}></div>
                        </div>
                        <p className="text-xs text-purple-200 mt-1">Objectif: 400</p>
                    </div>
                </div>

                <div className="grid lg:grid-cols-2 gap-8">
                    {/* Top Médecins */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center">
                                <Users className="w-5 h-5 mr-2" />
                                Top Médecins
                            </h2>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Par nombre de diagnostics</p>
                        </div>
                        <div className="p-6">
                            {topMedecins.map((medecin, index) => {
                                const maxDiag = topMedecins[0].nombreDiagnostics;
                                const percentage = (medecin.nombreDiagnostics / maxDiag) * 100;

                                return (
                                    <div key={medecin.id} className="mb-4 last:mb-0">
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center space-x-3">
                                                <span className={`w-8 h-8 flex items-center justify-center rounded-full font-bold ${index === 0 ? 'bg-yellow-100 text-yellow-600' :
                                                        index === 1 ? 'bg-gray-100 text-gray-600' :
                                                            index === 2 ? 'bg-orange-100 text-orange-600' :
                                                                'bg-gray-50 text-gray-500'
                                                    }`}>
                                                    {index + 1}
                                                </span>
                                                <span className="font-medium text-gray-900 dark:text-white">
                                                    Dr. {medecin.prenom} {medecin.nom}
                                                </span>
                                            </div>
                                            <span className="text-lg font-bold text-gray-900 dark:text-white">
                                                {medecin.nombreDiagnostics}
                                            </span>
                                        </div>
                                        <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full transition-all duration-500"
                                                style={{ width: `${percentage}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Dispositifs par statut */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center">
                                <Activity className="w-5 h-5 mr-2" />
                                Dispositifs par Statut
                            </h2>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{mockDispositifs.length} dispositifs déployés</p>
                        </div>
                        <div className="p-6">
                            <div className="flex justify-center mb-8">
                                <div className="relative w-48 h-48">
                                    <svg className="w-full h-full" viewBox="0 0 100 100">
                                        {/* Background circle */}
                                        <circle cx="50" cy="50" r="40" fill="none" stroke="#e5e7eb" strokeWidth="12" className="dark:stroke-gray-700" />
                                        {/* Actif segment */}
                                        <circle
                                            cx="50" cy="50" r="40"
                                            fill="none"
                                            stroke="#22c55e"
                                            strokeWidth="12"
                                            strokeDasharray={`${(dispositifsParStatut.actif / mockDispositifs.length) * 251.2} 251.2`}
                                            strokeDashoffset="0"
                                            transform="rotate(-90 50 50)"
                                        />
                                        {/* Maintenance segment */}
                                        <circle
                                            cx="50" cy="50" r="40"
                                            fill="none"
                                            stroke="#eab308"
                                            strokeWidth="12"
                                            strokeDasharray={`${(dispositifsParStatut.maintenance / mockDispositifs.length) * 251.2} 251.2`}
                                            strokeDashoffset={`${-(dispositifsParStatut.actif / mockDispositifs.length) * 251.2}`}
                                            transform="rotate(-90 50 50)"
                                        />
                                    </svg>
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <div className="text-center">
                                            <p className="text-3xl font-bold text-gray-900 dark:text-white">{mockDispositifs.length}</p>
                                            <p className="text-xs text-gray-500">total</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-xl">
                                    <div className="flex items-center space-x-3">
                                        <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                                        <span className="text-gray-700 dark:text-gray-300">Actifs</span>
                                    </div>
                                    <span className="font-bold text-gray-900 dark:text-white">{dispositifsParStatut.actif}</span>
                                </div>
                                <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl">
                                    <div className="flex items-center space-x-3">
                                        <div className="w-4 h-4 bg-yellow-500 rounded-full"></div>
                                        <span className="text-gray-700 dark:text-gray-300">Maintenance</span>
                                    </div>
                                    <span className="font-bold text-gray-900 dark:text-white">{dispositifsParStatut.maintenance}</span>
                                </div>
                                <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                                    <div className="flex items-center space-x-3">
                                        <div className="w-4 h-4 bg-gray-400 rounded-full"></div>
                                        <span className="text-gray-700 dark:text-gray-300">Inactifs</span>
                                    </div>
                                    <span className="font-bold text-gray-900 dark:text-white">{dispositifsParStatut.inactif}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
