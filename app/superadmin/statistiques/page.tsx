'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { SuperAdminSidebar } from '@/components/SuperAdminSidebar';
import { Medecin, Dispositif } from '@/lib/mockData';
import {
    BarChart3, TrendingUp, Users, Activity,
    Calendar, Clock, CheckCircle, Heart, Loader2, AlertTriangle,
    PieChart as PieIcon, BarChart as BarIcon, LineChart as LineIcon, MapPin, Download
} from 'lucide-react';
import {
    ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
    BarChart, Bar, PieChart, Pie, Cell, Legend, LineChart, Line
} from 'recharts';
import { statistiquesApi, medecinsApi, dispositifsApi, TrendData } from '@/lib/adminApi';
import { diagnosticApi, feedbackIAApi } from '@/lib/medecinApi';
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
    const [avgTime, setAvgTime] = useState<string>('~');
    const [period, setPeriod] = useState<'week' | 'month' | 'quarter' | 'year'>('month');
    const [isExporting, setIsExporting] = useState(false);

    useEffect(() => {
        if (!isAuthenticated || (user?.role !== 'ADMIN' && user?.role !== 'SUPER_ADMIN')) {
            router.push('/login');
            return;
        }
        fetchData();
    }, [isAuthenticated, user, router]);

    const fetchData = async () => {
        try {
            setLoading(true);
            setError(null);
            const adminId = user?.role === 'ADMIN' ? (typeof user.id === 'string' ? parseInt(user.id) : user.id) : undefined;

            const promises: Promise<any>[] = [
                statistiquesApi.getAll(adminId),
                medecinsApi.getAll(adminId),
                dispositifsApi.getAll(adminId)
            ];

            if (user?.role === 'SUPER_ADMIN') {
                promises.push(statistiquesApi.getTrends());
            }

            const results = await Promise.all(promises);

            setStats(results[0]);
            setMedecins(results[1]);
            setDispositifs(results[2]);

            if (user?.role === 'SUPER_ADMIN') {
                setTrendData(results[3]);
            }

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
        } finally {
            setLoading(false);
        }
    };

    const handleExportCSV = async () => {
        try {
            setIsExporting(true);
            const blob = await feedbackIAApi.exportCsv();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `feedbacks_medecins_${format(new Date(), 'yyyy-MM-dd')}.csv`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (err) {
            console.error('Export failed:', err);
            alert('Erreur lors de l\'export du fichier CSV');
        } finally {
            setIsExporting(false);
        }
    };

    if (!isAuthenticated || (user?.role !== 'ADMIN' && user?.role !== 'SUPER_ADMIN')) {
        return null;
    }

    if (loading || !stats) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
                <SuperAdminSidebar />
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
                <SuperAdminSidebar />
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
            <SuperAdminSidebar />

            <main className="ml-64 p-8">
                <div className="mb-8 flex justify-between items-end">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Statistiques</h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Analyse détaillée des performances de la plateforme
                        </p>
                    </div>
                    {user?.role === 'SUPER_ADMIN' && (
                        <div className="flex space-x-3">
                            <button
                                onClick={handleExportCSV}
                                disabled={isExporting}
                                className="flex items-center space-x-2 px-4 py-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 text-sm font-medium text-primary-600 dark:text-primary-400 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
                                title="Télécharger les feedbacks médecins pour réentraînement IA"
                            >
                                {isExporting ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <Download className="w-4 h-4" />
                                )}
                                <span>{isExporting ? 'Export...' : 'Export Feedbacks IA'}</span>
                            </button>
                            <div className="px-4 py-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center">
                                <Calendar className="w-4 h-4 mr-2 text-primary-500" />
                                Derniers 30 jours
                            </div>
                        </div>
                    )}
                </div>

                {/* Vue d'ensemble */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700 transition-transform hover:scale-[1.02]">
                        <div className="flex items-center space-x-4">
                            <div className="w-14 h-14 bg-blue-100 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center">
                                <BarChart3 className="w-7 h-7 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Total des Diagnostics</p>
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
                                <p className="text-sm text-gray-500 dark:text-gray-400">Taux de Réponse Médicale</p>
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
                                <p className="text-sm text-gray-500 dark:text-gray-400">Volume du Mois</p>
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

                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700 transition-transform hover:scale-[1.02]">
                        <div className="flex items-center space-x-4">
                            <div className="w-14 h-14 bg-red-100 dark:bg-red-900/30 rounded-2xl flex items-center justify-center">
                                <AlertTriangle className="w-7 h-7 text-red-600 dark:text-red-400" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Dossiers en Attente</p>
                                <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.parametresEnAttente}</p>
                                <p className="text-[10px] text-gray-400 font-medium">sur {stats.totalParametres} total</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700 transition-transform hover:scale-[1.02]">
                        <div className="flex items-center space-x-4">
                            <div className="w-14 h-14 bg-yellow-100 dark:bg-yellow-900/30 rounded-2xl flex items-center justify-center">
                                <Clock className="w-7 h-7 text-yellow-600 dark:text-yellow-400" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Traitement Moyen</p>
                                <p className="text-3xl font-bold text-gray-900 dark:text-white">{avgTime}</p>
                                <p className="text-[10px] text-gray-400 font-medium">par diagnostic</p>
                            </div>
                        </div>
                    </div>
                </div>

                {user?.role === 'SUPER_ADMIN' && (
                    <>
                        {/* Graphiques Principaux */}
                        <div className="grid lg:grid-cols-2 gap-8 mb-8">
                            {/* Évolution temporelle */}
                            <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-xl border border-gray-100 dark:border-gray-700">
                                <div className="flex flex-col md:flex-row items-center justify-between mb-8 space-y-4 md:space-y-0">
                                    <div>
                                        <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
                                            <LineIcon className="w-6 h-6 mr-3 text-blue-500" />
                                            Volume des Diagnostics
                                        </h2>
                                        <p className="text-sm text-gray-500 mt-1">
                                            {period === 'week' ? "7 derniers jours" :
                                                period === 'month' ? "30 derniers jours" :
                                                    period === 'quarter' ? "90 derniers jours" : "12 derniers mois"}
                                        </p>
                                    </div>
                                    <div className="flex bg-gray-100 dark:bg-gray-700/50 p-1 rounded-xl">
                                        {(['week', 'month', 'quarter', 'year'] as const).map((p) => (
                                            <button
                                                key={p}
                                                onClick={() => setPeriod(p)}
                                                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${period === p
                                                    ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                                                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                                                    }`}
                                            >
                                                {p === 'week' ? 'Semaine' :
                                                    p === 'month' ? 'Mois' :
                                                        p === 'quarter' ? 'Trimestre' : 'Année'}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="h-[350px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={lineData}>
                                            <defs>
                                                <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
                                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                            <XAxis
                                                dataKey="day"
                                                axisLine={false}
                                                tickLine={false}
                                                tick={{ fill: '#9ca3af', fontSize: 12 }}
                                                minTickGap={30}
                                                interval={period === 'week' ? 0 : 'preserveStartEnd'}
                                            />
                                            <YAxis
                                                axisLine={false}
                                                tickLine={false}
                                                tick={{ fill: '#9ca3af', fontSize: 12 }}
                                            />
                                            <Tooltip
                                                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)', backgroundColor: 'rgba(255, 255, 255, 0.95)' }}
                                            />
                                            <Area
                                                type="monotone"
                                                dataKey="count"
                                                name="Diagnostics"
                                                stroke="#3b82f6"
                                                strokeWidth={4}
                                                fillOpacity={1}
                                                fill="url(#colorCount)"
                                                animationDuration={1500}
                                            />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            {/* Répartition Urgence */}
                            <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-xl border border-gray-100 dark:border-gray-700">
                                <div className="flex items-center justify-between mb-8">
                                    <div>
                                        <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
                                            <PieIcon className="w-6 h-6 mr-3 text-red-500" />
                                            Niveaux d&apos;Urgence
                                        </h2>
                                        <p className="text-sm text-gray-500 mt-1">Répartition des diagnostics par urgence</p>
                                    </div>
                                </div>
                                <div className="h-[350px] w-full flex items-center">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={pieData}
                                                innerRadius={85}
                                                outerRadius={120}
                                                paddingAngle={8}
                                                dataKey="value"
                                                animationDuration={1000}
                                            >
                                                {pieData.map((entry, index) => {
                                                    const color = entry.name === 'Critique' ? '#ef4444' :
                                                        entry.name === 'Urgent' ? '#f59e0b' : '#10b981';
                                                    return <Cell key={`cell-${index}`} fill={color} />;
                                                })}
                                            </Pie>
                                            <Tooltip
                                                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                                            />
                                            <Legend verticalAlign="bottom" height={36} iconType="circle" />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>

                        <div className="grid lg:grid-cols-3 gap-8 mb-8">
                            {/* Spécialités */}
                            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-xl border border-gray-100 dark:border-gray-700">
                                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                                    <Activity className="w-5 h-5 mr-2 text-purple-500" />
                                    Diagnostics par Spécialité
                                </h3>
                                <div className="h-64">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={barDataSpecialty} layout="vertical">
                                            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f3f4f6" />
                                            <XAxis type="number" hide />
                                            <YAxis
                                                dataKey="name"
                                                type="category"
                                                axisLine={false}
                                                tickLine={false}
                                                width={100}
                                                tick={{ fill: '#4b5563', fontSize: 11 }}
                                            />
                                            <Tooltip cursor={{ fill: 'transparent' }} />
                                            <Bar dataKey="value" fill="#8b5cf6" radius={[0, 4, 4, 0]} name="Diagnostics" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            {/* Centres de Santé */}
                            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-xl border border-gray-100 dark:border-gray-700">
                                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                                    <MapPin className="w-5 h-5 mr-2 text-green-500" />
                                    Activité par Centre de Santé
                                </h3>
                                <div className="h-64">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={barDataCentre}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                            <XAxis
                                                dataKey="name"
                                                axisLine={false}
                                                tickLine={false}
                                                tick={{ fill: '#4b5563', fontSize: 10 }}
                                                interval={0}
                                                angle={-15}
                                                textAnchor="end"
                                            />
                                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                                            <Tooltip />
                                            <Bar dataKey="value" fill="#10b981" radius={[4, 4, 0, 0]} name="Diagnostics" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            {/* Dispositifs */}
                            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-xl border border-gray-100 dark:border-gray-700">
                                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                                    <Activity className="w-5 h-5 mr-2 text-blue-500" />
                                    État du Parc IoT
                                </h3>
                                <div className="flex justify-center mb-6">
                                    <div className="relative w-40 h-40">
                                        <svg className="w-full h-full" viewBox="0 0 100 100">
                                            <circle cx="50" cy="50" r="40" fill="none" stroke="#f3f4f6" strokeWidth="10" className="dark:stroke-gray-700" />
                                            <circle
                                                cx="50" cy="50" r="40"
                                                fill="none"
                                                stroke="#10b981"
                                                strokeWidth="10"
                                                strokeDasharray={`${(dispositifsParStatut.actif / totalDispositifs) * 251.2} 251.2`}
                                                strokeDashoffset="0"
                                                strokeLinecap="round"
                                                transform="rotate(-90 50 50)"
                                            />
                                        </svg>
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <div className="text-center">
                                                <p className="text-3xl font-bold text-gray-900 dark:text-white">{totalDispositifs}</p>
                                                <p className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold">Total</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-600 dark:text-gray-400">Actifs</span>
                                        <span className="font-bold text-green-600">{dispositifsParStatut.actif}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-600 dark:text-gray-400">Maint. Requise</span>
                                        <span className="font-bold text-yellow-500">{dispositifsParStatut.maintenance}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-600 dark:text-gray-400">Inactifs</span>
                                        <span className="font-bold text-gray-400">{dispositifsParStatut.inactif}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>
                )}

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
                    {/* Top Administrateurs - Large */}
                    <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden">
                        <div className="p-8 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
                                    <Users className="w-6 h-6 mr-3 text-primary-500" />
                                    Activité par Administrateur
                                </h2>
                                <p className="text-sm text-gray-500 mt-1">Classement basé sur le volume d&apos;activité des médecins supervisés</p>
                            </div>
                        </div>
                        <div className="p-8">
                            <div className="space-y-6">
                                {trendData?.adminPerformance?.slice(0, 5).map((admin, index) => {
                                    const maxDiag = trendData.adminPerformance[0]?.totalDiagnostics || 1;
                                    const percentage = (admin.totalDiagnostics / maxDiag) * 100;

                                    return (
                                        <div key={admin.id} className="relative group">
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
                                                            {admin.nom}
                                                        </span>
                                                        <span className="text-xs text-gray-500 font-medium">{admin.email}</span>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <span className="text-xl font-black text-gray-900 dark:text-white">
                                                        {admin.totalDiagnostics}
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
                                }) || <p className="text-gray-500 text-center">Aucune donnée disponible</p>}
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
