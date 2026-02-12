'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { AdminSidebar } from '@/components/AdminSidebar';
import { Medecin, Dispositif } from '@/lib/mockData';
import {
    BarChart3, TrendingUp, Users, Activity,
    Calendar, Clock, CheckCircle, Heart, Loader2, AlertTriangle,
    PieChart as PieIcon, BarChart as BarIcon, LineChart as LineIcon, MapPin
} from 'lucide-react';
import {
    ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
    BarChart, Bar, PieChart, Pie, Cell, Legend, LineChart, Line
} from 'recharts';
import { statistiquesApi, medecinsApi, dispositifsApi, TrendData } from '@/lib/adminApi';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface Stats {
    totalDiagnostics: number;
    tauxReponse: number;
    totalPatients: number;
    diagnosticsAujourdHui: number;
    diagnosticsCetteSemaine: number;
    diagnosticsCeMois: number;
    parametresEnAttente: number;
    totalParametres: number;
}

export default function StatistiquesPage() {
    const { user, isAuthenticated } = useAuth();
    const router = useRouter();
    const [stats, setStats] = useState<Stats | null>(null);
    const [trendData, setTrendData] = useState<TrendData | null>(null);
    const [medecins, setMedecins] = useState<Medecin[]>([]);
    const [dispositifs, setDispositifs] = useState<Dispositif[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [period, setPeriod] = useState<'week' | 'month' | 'quarter' | 'year'>('month');

    useEffect(() => {
        if (!isAuthenticated || user?.role !== 'ADMIN') {
            router.push('/login');
            return;
        }
        fetchData();
    }, [isAuthenticated, user, router]);

    const fetchData = async () => {
        try {
            setLoading(true);
            setError(null);
            const adminId = typeof user?.id === 'string' ? parseInt(user.id) : user?.id;

            const [statsData, medecinsList, dispositifsList] = await Promise.all([
                statistiquesApi.getAll(adminId),
                medecinsApi.getAll(adminId),
                dispositifsApi.getAll(adminId)
            ]);

            setStats(statsData);
            setMedecins(medecinsList);
            setDispositifs(dispositifsList);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erreur lors du chargement');
        } finally {
            setLoading(false);
        }
    };

    if (!isAuthenticated || user?.role !== 'ADMIN') {
        return null;
    }

    if (loading || !stats) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
                <AdminSidebar />
                <main className="ml-64 p-8 flex items-center justify-center">
                    <div className="flex flex-col items-center space-y-4">
                        <Loader2 className="w-12 h-12 text-primary-600 animate-spin" />
                        <p className="text-gray-600 dark:text-gray-400">Chargement des statistiques...</p>
                    </div>
                </main>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
                <AdminSidebar />
                <main className="ml-64 p-8">
                    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6 text-center">
                        <p className="text-red-700 dark:text-red-400 mb-4">{error}</p>
                        <button onClick={fetchData} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
                            Réessayer
                        </button>
                    </div>
                </main>
            </div>
        );
    }

    // Classement des médecins
    const topMedecins = [...medecins]
        .sort((a, b) => b.nombreDiagnostics - a.nombreDiagnostics)
        .slice(0, 5);

    // Dispositifs par statut
    const dispositifsParStatut = {
        actif: dispositifs.filter(d => d.statut === 'actif').length,
        maintenance: dispositifs.filter(d => d.statut === 'maintenance').length,
        inactif: dispositifs.filter(d => d.statut === 'inactif').length
    };

    const totalDispositifs = dispositifs.length || 1; // Avoid division by zero


    // ... (rest of code)

    // Data transformations for Recharts with Period Logic
    const getChartData = () => {
        if (!trendData) return [];

        let dataMap: Record<string, number> = trendData.monthlyTrends; // Default
        let dateFormat = 'dd MMM';

        switch (period) {
            case 'week':
                dataMap = trendData.weeklyTrends;
                dateFormat = 'EEEE dd';
                break;
            case 'month':
                dataMap = trendData.monthlyTrends;
                dateFormat = 'dd MMM';
                break;
            case 'quarter':
                dataMap = trendData.quarterlyTrends;
                dateFormat = 'dd MMM';
                break;
            case 'year':
                dataMap = trendData.yearlyTrends;
                dateFormat = 'MMM yyyy';
                break;
        }

        return Object.entries(dataMap || {}).map(([day, count]) => ({
            day: format(new Date(day), dateFormat, { locale: fr }),
            originalDate: day, // for sorting if needed
            count
        })).sort((a, b) => new Date(a.originalDate).getTime() - new Date(b.originalDate).getTime());
    };

    const lineData = getChartData();

    const pieData = trendData ? Object.entries(trendData.emergencyDistribution).map(([name, value]) => ({
        name: name === 'CRITIQUE' ? 'Critique' : name === 'URGENT' ? 'Urgent' : 'Normal',
        value
    })) : [];

    const barDataSpecialty = trendData ? Object.entries(trendData.specialtyDistribution).map(([name, value]) => ({
        name: name.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase()),
        value
    })).sort((a, b) => b.value - a.value).slice(0, 5) : [];

    const barDataCentre = trendData ? Object.entries(trendData.centreActivity).map(([name, value]) => ({
        name,
        value
    })).sort((a, b) => b.value - a.value).slice(0, 6) : [];

    const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <AdminSidebar />

            <main className="ml-64 p-8">
                <div className="mb-8 flex justify-between items-end">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Statistiques</h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Analyse détaillée des performances de la plateforme
                        </p>
                    </div>

                </div>

                {/* Vue d'ensemble */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700 transition-transform hover:scale-[1.02]">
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

                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700 transition-transform hover:scale-[1.02]">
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

                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700 transition-transform hover:scale-[1.02]">
                        <div className="flex items-center space-x-4">
                            <div className="w-14 h-14 bg-purple-100 dark:bg-purple-900/30 rounded-2xl flex items-center justify-center">
                                <CheckCircle className="w-7 h-7 text-purple-600 dark:text-purple-400" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Ce Mois</p>
                                <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.diagnosticsCeMois}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700 transition-transform hover:scale-[1.02]">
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



                {/* Objectifs de Période (Ancien design mais épuré) */}
                <div className="grid md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-3xl p-6 text-white shadow-lg shadow-blue-500/20">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold">Aujourd&apos;hui</h3>
                            <div className="p-2 bg-white/20 rounded-xl">
                                <Calendar className="w-5 h-5" />
                            </div>
                        </div>
                        <p className="text-5xl font-bold">{stats.diagnosticsAujourdHui}</p>
                        <p className="text-blue-100 mt-2 text-sm">Diagnostics effectués</p>
                        <div className="mt-4 h-2 bg-white/20 rounded-full overflow-hidden">
                            <div className="h-full bg-white rounded-full" style={{ width: `${Math.min((stats.diagnosticsAujourdHui / 20) * 100, 100)}%` }}></div>
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl p-6 text-white shadow-lg shadow-indigo-500/20">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold">Semaine</h3>
                            <div className="p-2 bg-white/20 rounded-xl">
                                <TrendingUp className="w-5 h-5" />
                            </div>
                        </div>
                        <p className="text-5xl font-bold">{stats.diagnosticsCetteSemaine}</p>
                        <p className="text-indigo-100 mt-2 text-sm">Performance hebdo</p>
                        <div className="mt-4 h-2 bg-white/20 rounded-full overflow-hidden">
                            <div className="h-full bg-white rounded-full" style={{ width: `${Math.min((stats.diagnosticsCetteSemaine / 100) * 100, 100)}%` }}></div>
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl p-6 text-white shadow-lg shadow-emerald-500/20">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold">Mois</h3>
                            <div className="p-2 bg-white/20 rounded-xl">
                                <CheckCircle className="w-5 h-5" />
                            </div>
                        </div>
                        <p className="text-5xl font-bold">{stats.diagnosticsCeMois}</p>
                        <p className="text-emerald-100 mt-2 text-sm">Volume mensuel</p>
                        <div className="mt-4 h-2 bg-white/20 rounded-full overflow-hidden">
                            <div className="h-full bg-white rounded-full" style={{ width: `${Math.min((stats.diagnosticsCeMois / 400) * 100, 100)}%` }}></div>
                        </div>
                    </div>
                </div>

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Top Médecins - Large */}
                    <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden">
                        <div className="p-8 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
                                    <Users className="w-6 h-6 mr-3 text-primary-500" />
                                    Performances par Médecins
                                </h2>
                                <p className="text-sm text-gray-500 mt-1">Classement basé sur le nombre de diagnostics effectués</p>
                            </div>
                        </div>
                        <div className="p-8">
                            <div className="space-y-6">
                                {topMedecins.length > 0 ? topMedecins.map((medecin, index) => {
                                    const maxDiag = topMedecins[0]?.nombreDiagnostics || 1;
                                    const percentage = (medecin.nombreDiagnostics / maxDiag) * 100;

                                    return (
                                        <div key={medecin.id} className="relative group">
                                            <div className="flex items-center justify-between mb-3">
                                                <div className="flex items-center space-x-4">
                                                    <div className={`w-10 h-10 flex items-center justify-center rounded-2xl font-bold transition-colors ${index === 0 ? 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30' :
                                                        index === 1 ? 'bg-gray-100 text-gray-500 dark:bg-gray-700' :
                                                            index === 2 ? 'bg-orange-100 text-orange-600 dark:bg-orange-900/30' :
                                                                'bg-gray-50 text-gray-400 dark:bg-gray-800'
                                                        }`}>
                                                        {index + 1}
                                                    </div>
                                                    <div>
                                                        <span className="font-bold text-gray-900 dark:text-white block group-hover:text-primary-600 transition-colors">
                                                            Dr. {medecin.prenom} {medecin.nom}
                                                        </span>
                                                        <span className="text-xs text-gray-500 font-medium">{medecin.specialite || 'Généraliste'}</span>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <span className="text-xl font-black text-gray-900 dark:text-white">
                                                        {medecin.nombreDiagnostics}
                                                    </span>
                                                    <span className="text-[10px] text-gray-400 uppercase font-bold block">Diagnostics</span>
                                                </div>
                                            </div>
                                            <div className="h-3 bg-gray-50 dark:bg-gray-800 rounded-full overflow-hidden p-0.5">
                                                <div
                                                    className={`h-full rounded-full transition-all duration-1000 ease-out ${index === 0 ? 'bg-gradient-to-r from-yellow-400 to-orange-500' :
                                                        index === 1 ? 'bg-gradient-to-r from-gray-400 to-gray-600' :
                                                            index === 2 ? 'bg-gradient-to-r from-orange-400 to-red-500' :
                                                                'bg-gradient-to-r from-primary-400 to-primary-600'
                                                        }`}
                                                    style={{ width: `${percentage}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    );
                                }) : (
                                    <div className="text-center py-10">
                                        <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                                        <p className="text-gray-500">Aucune donnée de performance disponible</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
