'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { SuperAdminSidebar } from '@/components/SuperAdminSidebar';
import { medecinsApi, dispositifsApi, infirmiersApi, statistiquesApi, DashboardStats } from '@/lib/adminApi';
import { diagnosticApi } from '@/lib/medecinApi';
import { Medecin, Dispositif } from '@/lib/mockData';
import Link from 'next/link';
import {
    Users, Activity, FileText, Settings, LogOut,
    MoreVertical, Search, Bell, Menu, X, Shield, Clock,
    Loader2, CheckCircle, TrendingUp, Heart, AlertTriangle,
    UserPlus, PlusCircle, Zap
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';



export default function SuperAdminDashboard() {
    const { user, isAuthenticated, logout } = useAuth();
    const router = useRouter();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [medecins, setMedecins] = useState<Medecin[]>([]);
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [avgTime, setAvgTime] = useState<string>('~');

    useEffect(() => {
        if (!isAuthenticated || user?.role !== 'SUPER_ADMIN') {
            router.push('/login');
            return;
        }
        fetchDashboardData();
    }, [isAuthenticated, user, router]);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);

            // SUPER_ADMIN sees all data (no adminId filter)
            const data = await statistiquesApi.getAll();
            setStats(data);

            const medecinsList = await medecinsApi.getAll();
            setMedecins(medecinsList);

            const avgSeconds = await diagnosticApi.getAverageProcessingTime();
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

    if (!isAuthenticated || user?.role !== 'SUPER_ADMIN') {
        return null;
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
                <SuperAdminSidebar />
                <main className="ml-64 p-8 flex items-center justify-center h-screen">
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
                <SuperAdminSidebar />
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
            <SuperAdminSidebar />

            <main className="ml-64 p-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                        Bienvenue, {user?.prenom || user?.username || 'Super Admin'}
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                        Vue d&apos;overview globale de la plateforme MaterniCare
                    </p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Dispositifs Actifs</p>
                                <div className="flex items-baseline space-x-1">
                                    <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{stats.dispositifsActifs}</p>
                                    <p className="text-lg text-gray-400 font-medium whitespace-nowrap">/ {stats.totalDispositifs}</p>
                                </div>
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
                                <div className="flex items-baseline space-x-1">
                                    <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{stats.medecinsActifs}</p>
                                    <p className="text-lg text-gray-400 font-medium whitespace-nowrap">/ {stats.totalMedecins}</p>
                                </div>
                            </div>
                            <div className="w-14 h-14 bg-purple-100 dark:bg-purple-900/30 rounded-2xl flex items-center justify-center">
                                <Users className="w-7 h-7 text-purple-600 dark:text-purple-400" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Infirmiers Actifs</p>
                                <div className="flex items-baseline space-x-1">
                                    <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{stats.infirmiersActifs}</p>
                                    <p className="text-lg text-gray-400 font-medium whitespace-nowrap">/ {stats.totalInfirmiers}</p>
                                </div>
                            </div>
                            <div className="w-14 h-14 bg-teal-100 dark:bg-teal-900/30 rounded-2xl flex items-center justify-center">
                                <Heart className="w-7 h-7 text-teal-600 dark:text-teal-400" />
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
                            <FileText className="w-6 h-6" />
                            <h3 className="font-semibold">Total Diagnostics</h3>
                        </div>
                        <p className="text-4xl font-bold">{stats.totalDiagnostics}</p>
                        <p className="text-purple-100 text-sm mt-4">Tous les diagnostics</p>
                    </div>
                </div>

                {/* Actions Rapides */}
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                    <Zap className="w-5 h-5 mr-2 text-yellow-500" />
                    Actions Rapides
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Link href="/superadmin/administrateurs?create=true" className="group p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 hover:border-primary-500 transition-all">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                <UserPlus className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-900 dark:text-white">Créer un Admin</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Gestion des accès districts</p>
                            </div>
                        </div>
                    </Link>

                    <Link href="/superadmin/dispositifs?create=true" className="group p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 hover:border-blue-500 transition-all">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                <PlusCircle className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-900 dark:text-white">Créer un Dispositif</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Ajouter du matériel au parc</p>
                            </div>
                        </div>
                    </Link>

                    <Link href="/superadmin/seuils" className="group p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 hover:border-orange-500 transition-all">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                <Settings className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-900 dark:text-white">Seuils d&apos;Alerte</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Paramétrer les limites IA</p>
                            </div>
                        </div>
                    </Link>
                </div>
            </main>
        </div>
    );
}
