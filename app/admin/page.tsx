'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { AdminSidebar } from '@/components/AdminSidebar';
import { mockMedecins, mockDispositifs, getStatistics, mockRecentDiagnostics } from '@/lib/mockData';
import {
    Activity, Users, Heart, TrendingUp, Clock,
    CheckCircle, AlertTriangle
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function AdminDashboard() {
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

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <AdminSidebar />

            <main className="ml-64 p-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                        Dashboard
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                        Vue d&apos;ensemble de la plateforme MaterniCare
                    </p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Dispositifs Actifs</p>
                                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{stats.dispositifsActifs}</p>
                                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">sur {stats.totalDispositifs} total</p>
                            </div>
                            <div className="w-14 h-14 bg-blue-100 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center">
                                <Activity className="w-7 h-7 text-blue-600 dark:text-blue-400" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Médecins Actifs</p>
                                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{stats.medecinsActifs}</p>
                                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">sur {stats.totalMedecins} total</p>
                            </div>
                            <div className="w-14 h-14 bg-green-100 dark:bg-green-900/30 rounded-2xl flex items-center justify-center">
                                <Users className="w-7 h-7 text-green-600 dark:text-green-400" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Patients en Attente</p>
                                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{stats.patientsEnAttente}</p>
                                <p className="text-xs text-orange-500 mt-1">Nécessitent un diagnostic</p>
                            </div>
                            <div className="w-14 h-14 bg-orange-100 dark:bg-orange-900/30 rounded-2xl flex items-center justify-center">
                                <Heart className="w-7 h-7 text-orange-600 dark:text-orange-400" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Taux de Réponse</p>
                                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{stats.tauxReponse}%</p>
                                <p className="text-xs text-green-500 mt-1">Excellent</p>
                            </div>
                            <div className="w-14 h-14 bg-purple-100 dark:bg-purple-900/30 rounded-2xl flex items-center justify-center">
                                <TrendingUp className="w-7 h-7 text-purple-600 dark:text-purple-400" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Performance Cards */}
                <div className="grid md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white">
                        <div className="flex items-center space-x-3 mb-4">
                            <CheckCircle className="w-6 h-6" />
                            <h3 className="font-semibold">Diagnostics Aujourd&apos;hui</h3>
                        </div>
                        <p className="text-4xl font-bold">{stats.diagnosticsAujourdHui}</p>
                        <div className="mt-4 h-2 bg-blue-400/30 rounded-full">
                            <div className="h-full bg-white rounded-full" style={{ width: `${(stats.diagnosticsAujourdHui / 20) * 100}%` }}></div>
                        </div>
                        <p className="text-blue-100 text-sm mt-2">Objectif: 20 / jour</p>
                    </div>

                    <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white">
                        <div className="flex items-center space-x-3 mb-4">
                            <TrendingUp className="w-6 h-6" />
                            <h3 className="font-semibold">Cette Semaine</h3>
                        </div>
                        <p className="text-4xl font-bold">{stats.diagnosticsCetteSemaine}</p>
                        <div className="mt-4 h-2 bg-green-400/30 rounded-full">
                            <div className="h-full bg-white rounded-full" style={{ width: `${(stats.diagnosticsCetteSemaine / 100) * 100}%` }}></div>
                        </div>
                        <p className="text-green-100 text-sm mt-2">Objectif: 100 / semaine</p>
                    </div>

                    <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-6 text-white">
                        <div className="flex items-center space-x-3 mb-4">
                            <Clock className="w-6 h-6" />
                            <h3 className="font-semibold">Temps de Réponse</h3>
                        </div>
                        <p className="text-4xl font-bold">{stats.tempsReponseMoyen}</p>
                        <p className="text-purple-100 text-sm mt-4">Moyenne ce mois</p>
                    </div>
                </div>

                <div className="grid lg:grid-cols-2 gap-8">
                    {/* Médecins actifs */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Médecins</h2>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{mockMedecins.length} médecins enregistrés</p>
                        </div>
                        <div className="divide-y divide-gray-100 dark:divide-gray-700">
                            {mockMedecins.slice(0, 5).map((medecin) => (
                                <div key={medecin.id} className="p-4 flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${medecin.statut === 'actif'
                                                ? 'bg-gradient-to-br from-green-500 to-green-600'
                                                : 'bg-gray-400'
                                            }`}>
                                            {medecin.prenom[0]}{medecin.nom[0]}
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-900 dark:text-white">
                                                Dr. {medecin.prenom} {medecin.nom}
                                            </p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">{medecin.specialite}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${medecin.statut === 'actif'
                                                ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                                                : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                                            }`}>
                                            {medecin.statut}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Diagnostics récents */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Diagnostics Récents</h2>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Dernières consultations effectuées</p>
                        </div>
                        <div className="divide-y divide-gray-100 dark:divide-gray-700">
                            {mockRecentDiagnostics.map((diag) => (
                                <div key={diag.id} className="p-4">
                                    <div className="flex items-start justify-between mb-2">
                                        <p className="text-sm font-medium text-gray-900 dark:text-white">{diag.medecinNom}</p>
                                        <span className="text-xs text-gray-500 dark:text-gray-400">
                                            {format(new Date(diag.dateDiagnostic), 'HH:mm', { locale: fr })}
                                        </span>
                                    </div>
                                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">{diag.contenu}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
