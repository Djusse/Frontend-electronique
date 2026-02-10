'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { AdminSidebar } from '@/components/AdminSidebar';
import { medecinsApi, dispositifsApi, infirmiersApi, statistiquesApi, DashboardStats } from '@/lib/adminApi';
import { diagnosticApi } from '@/lib/medecinApi';
import { Medecin, Dispositif } from '@/lib/mockData';
import {
    Users, Activity, FileText, Settings, LogOut,
    MoreVertical, Search, Bell, Menu, X, Shield, Clock,
    Loader2, CheckCircle, TrendingUp, Heart, AlertTriangle
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';



export default function AdminDashboard() {
    const { user, isAuthenticated, logout } = useAuth();
    const router = useRouter();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [medecins, setMedecins] = useState<Medecin[]>([]);
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [avgTime, setAvgTime] = useState<string>('~');

    useEffect(() => {
        if (!isAuthenticated || (user?.role !== 'ADMIN' && user?.role !== 'SUPER_ADMIN')) {
            router.push('/login');
            return;
        }
        fetchDashboardData();
    }, [isAuthenticated, user, router]);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);

            const adminId = user?.role === 'ADMIN' ? (typeof user.id === 'string' ? parseInt(user.id) : user.id) : undefined;

            // Fetch stats using existing API
            const data = await statistiquesApi.getAll(adminId);
            setStats(data);

            // Fetch list of doctors
            const medecinsList = await medecinsApi.getAll(adminId);
            setMedecins(medecinsList);

            // Fetch average time directly using diagnosticApi
            const avgSeconds = await diagnosticApi.getAverageProcessingTime(adminId);
            if (avgSeconds !== null && avgSeconds !== undefined) {
                const hours = Math.floor(avgSeconds / 3600);
                const minutes = Math.floor((avgSeconds % 3600) / 60);
                setAvgTime(hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`);
            } else {
                setAvgTime('N/A');
            }

        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erreur lors du chargement');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (!isAuthenticated || (user?.role !== 'ADMIN' && user?.role !== 'SUPER_ADMIN')) {
        return null; // or Access Denied UI
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
                <AdminSidebar />
                <main className="ml-64 p-8 flex items-center justify-center h-screen"> {/* Centered spinner */}
                    <div className="flex flex-col items-center space-y-4">
                        <Loader2 className="w-12 h-12 text-primary-600 animate-spin" />
                        <p className="text-gray-600 dark:text-gray-400">Chargement du tableau de bord...</p>
                    </div>
                </main>
            </div>
        );
    }

    if (error || !stats) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
                <AdminSidebar />
                <main className="ml-64 p-8">
                    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6 text-center">
                        <p className="text-red-700 dark:text-red-400 mb-4">{error || 'Erreur inconnue'}</p>
                        <button onClick={fetchDashboardData} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
                            Réessayer
                        </button>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <AdminSidebar />

            <main className="ml-64 p-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                        Bienvenue, {user?.prenom || user?.username || 'Admin'}
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                        Vue d&apos;overview de la plateforme MaterniCare
                    </p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Dispositifs Actifs</p>
                                <div className="flex items-baseline space-x-2">
                                    <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{stats.dispositifsActifs}</p>
                                    <div className="flex flex-col">
                                        <span className="text-xs text-blue-500 font-medium whitespace-nowrap">
                                            {stats.dispositifsEnAttente} en attente
                                        </span>
                                        {user?.role === 'SUPER_ADMIN' && (
                                            <span className="text-xs text-orange-500 font-medium whitespace-nowrap">
                                                {stats.dispositifsNonAttribue} non attribué
                                            </span>
                                        )}
                                    </div>
                                </div>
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
                                <div className="flex items-baseline space-x-2">
                                    <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{stats.medecinsActifs}</p>
                                    <span className="text-xs text-yellow-500 font-medium">
                                        {stats.medecinsSuspendus} suspendus
                                    </span>
                                </div>
                                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">sur {stats.totalMedecins} total</p>
                            </div>
                            <div className="w-14 h-14 bg-purple-100 dark:bg-purple-900/30 rounded-2xl flex items-center justify-center"> {/* Changed to purple */}
                                <Users className="w-7 h-7 text-purple-600 dark:text-purple-400" /> {/* Changed to purple */}
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Infirmiers Actifs</p>
                                <div className="flex items-baseline space-x-2">
                                    <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{stats.infirmiersActifs}</p>
                                </div>
                                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">sur {stats.totalInfirmiers} total</p>
                            </div>
                            <div className="w-14 h-14 bg-teal-100 dark:bg-teal-900/30 rounded-2xl flex items-center justify-center">
                                <Heart className="w-7 h-7 text-teal-600 dark:text-teal-400" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Temps Moyen</p> {/* New card */}
                                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{avgTime}</p>
                                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Traitement</p>
                            </div>
                            <div className="w-14 h-14 bg-orange-100 dark:bg-orange-900/30 rounded-2xl flex items-center justify-center">
                                <Clock className="w-7 h-7 text-orange-600 dark:text-orange-400" /> {/* New icon */}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Performance Cards - Adjusted to match new stats structure */}
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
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
                            <FileText className="w-6 h-6" />
                            <h3 className="font-semibold">Total Diagnostics</h3>
                        </div>
                        <p className="text-4xl font-bold">{stats.totalDiagnostics}</p>
                        <p className="text-purple-100 text-sm mt-4">Tous les diagnostics</p>
                    </div>

                    <div className="bg-gradient-to-br from-red-500 to-orange-500 rounded-2xl p-6 text-white">
                        <div className="flex items-center space-x-3 mb-4">
                            <AlertTriangle className="w-6 h-6" />
                            <h3 className="font-semibold">Paramètres en Attente</h3>
                        </div>
                        <p className="text-4xl font-bold">{stats.parametresEnAttente}</p>
                        <div className="mt-4 h-2 bg-red-400/30 rounded-full">
                            <div className="h-full bg-white rounded-full" style={{ width: `${stats.totalParametres > 0 ? ((stats.totalParametres - stats.parametresEnAttente) / stats.totalParametres) * 100 : 0}%` }}></div>
                        </div>
                        <p className="text-red-100 text-sm mt-2">sur {stats.totalParametres} total</p>
                    </div>
                </div>

                <div className="grid lg:grid-cols-2 gap-8">
                    {/* Médecins actifs */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Médecins</h2>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{medecins.length} médecins enregistrés</p>
                        </div>
                        <div className="divide-y divide-gray-100 dark:divide-gray-700">
                            {medecins.length === 0 ? (
                                <div className="p-6 text-center text-gray-500 dark:text-gray-400">
                                    Aucun médecin enregistré
                                </div>
                            ) : (
                                medecins.slice(0, 5).map((medecin: Medecin) => (
                                    <div key={medecin.id} className="p-4 flex items-center justify-between">
                                        <div className="flex items-center space-x-3">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${medecin.statut === 'actif'
                                                ? 'bg-gradient-to-br from-green-500 to-green-600'
                                                : 'bg-gray-400'
                                                }`}>
                                                {medecin.prenom?.[0] || ''}{medecin.nom?.[0] || ''}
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
                                ))
                            )}
                        </div>
                    </div>

                    {/* Infirmiers */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Statistiques Globales</h2>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Récapitulatif du système</p>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-xl">
                                <span className="text-gray-700 dark:text-gray-300">Infirmiers actifs</span>
                                <span className="font-bold text-gray-900 dark:text-white">{stats.infirmiersActifs} / {stats.totalInfirmiers}</span>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                                <span className="text-gray-700 dark:text-gray-300">Dispositifs actifs</span>
                                <span className="font-bold text-gray-900 dark:text-white">{stats.dispositifsActifs} / {stats.totalDispositifs}</span>
                            </div>
                            {user?.role === 'SUPER_ADMIN' && (
                                <div className="flex items-center justify-between p-3 bg-orange-50 dark:bg-orange-900/20 rounded-xl">
                                    <span className="text-gray-700 dark:text-gray-300">Dispositifs non attribués</span>
                                    <span className="font-bold text-gray-900 dark:text-white">{stats.dispositifsNonAttribue}</span>
                                </div>
                            )}
                            <div className="flex items-center justify-between p-3 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
                                <span className="text-gray-700 dark:text-gray-300">Médecins actifs</span>
                                <span className="font-bold text-gray-900 dark:text-white">{stats.medecinsActifs} / {stats.totalMedecins}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
