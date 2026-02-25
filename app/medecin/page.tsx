'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/AuthContext';
import { Navigation } from '@/components/Navigation';
import { Parametres } from '@/lib/mockData';
import { patientsApi, PatientWithParams, diagnosticApi } from '@/lib/medecinApi';
import {
    Heart, User, MapPin, Clock, AlertTriangle, ChevronRight, Loader2, Lock, FileText
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Thresholds, DEFAULT_THRESHOLDS, calculateAlerts, seuilsApi } from '@/lib/thresholds';

export default function MedecinDashboard() {
    const { user, isAuthenticated } = useAuth();
    const router = useRouter();
    const [patients, setPatients] = useState<PatientWithParams[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [diagnosesCount, setDiagnosesCount] = useState<number>(0);
    const [thresholds, setThresholds] = useState<Thresholds>(DEFAULT_THRESHOLDS);

    useEffect(() => {
        if (!isAuthenticated || user?.role !== 'medecin') {
            router.push('/login');
            return;
        }
        fetchPatients();
        fetchStats();
        fetchThresholds();

        // Configuration du Temps Réel via SSE
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:9080/api';
        const eventSource = new EventSource(`${API_URL}/sse/subscribe`);

        eventSource.addEventListener('NEW_PATIENT_DATA', (event) => {
            console.log('Nouveaux paramètres reçus:', event.data);
            fetchPatients();
            fetchStats();
        });

        eventSource.addEventListener('LOCK_UPDATE', () => {
            fetchPatients(true);
        });

        eventSource.addEventListener('LOCK_RELEASED', () => {
            // Un dossier vient d'être libéré automatiquement → rafraîchir la liste
            fetchPatients(true);
        });

        eventSource.addEventListener('INIT', (event) => {
            console.log('SSE Connecté:', event.data);
        });

        eventSource.onerror = (error) => {
            console.error('Erreur SSE:', error);
            eventSource.close();
        };

        return () => {
            eventSource.close();
        };
    }, [isAuthenticated, user, router]);

    const fetchThresholds = async () => {
        try {
            const data = await seuilsApi.getSeuils();
            setThresholds(data);
        } catch (e) {
            console.error("Failed to fetch thresholds", e);
        }
    };

    const fetchStats = async () => {
        try {
            if (user?.id) {
                const diagnostics = await diagnosticApi.getByMedecinId(user.id);
                setDiagnosesCount(diagnostics.length);
            }
        } catch (e) {
            console.error("Failed to fetch diagnostics count", e);
        }
    };

    const fetchPatients = async (silent = false) => {
        try {
            if (!silent) setLoading(true);
            setError(null);

            const adminId = user?.role === 'medecin' ? user.administrateurId : undefined;
            const patientsData = await patientsApi.getPendingDiagnosis(adminId);

            // Regrouper par patient et ne garder que la mesure la plus récente
            const patientsGrouped = patientsData.reduce((acc: PatientWithParams[], current) => {
                const existing = acc.find(p => p.identifiantPatient === current.identifiantPatient);
                if (!existing) {
                    acc.push(current);
                } else {
                    const existingDate = new Date(existing.latestParams?.dateMesure || 0);
                    const currentDate = new Date(current.latestParams?.dateMesure || 0);
                    if (currentDate > existingDate) {
                        // Remplacer l'ancienne mesure par la plus récente
                        const idx = acc.indexOf(existing);
                        acc[idx] = current;
                    }
                }
                return acc;
            }, []);

            setPatients(patientsGrouped);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erreur lors du chargement');
        } finally {
            setLoading(false);
        }
    };

    if (!isAuthenticated || user?.role !== 'medecin') {
        return null;
    }

    const getPatientAlertCount = (patient: PatientWithParams) => {
        const params = patient.latestParams;
        if (!params) return 0;
        return calculateAlerts(params, thresholds).length;
    };

    const getLatestParams = (patient: PatientWithParams): Parametres | null => {
        return patient.latestParams || null;
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
                <Navigation />
                <div className="max-w-6xl mx-auto px-4 py-20 text-center">
                    <Loader2 className="w-12 h-12 text-primary-600 animate-spin mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">Chargement des patients...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
                <Navigation />
                <div className="max-w-6xl mx-auto px-4 py-8">
                    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6 text-center">
                        <p className="text-red-700 dark:text-red-400 mb-4">{error}</p>
                        <button onClick={() => fetchPatients()} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
                            Réessayer
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <Navigation />

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                            Espace Médecin
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Bienvenue, Dr. {user?.prenom} {user?.nom}
                        </p>
                    </div>
                    <Link
                        href="/medecin/historique"
                        className="inline-flex items-center px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-medium transition-colors shadow-lg shadow-primary-600/20"
                    >
                        <Clock className="w-5 h-5 mr-2" />
                        Historique des diagnostics
                    </Link>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-6 mb-8">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center space-x-4">
                            <div className="w-14 h-14 bg-orange-100 dark:bg-orange-900/30 rounded-2xl flex items-center justify-center">
                                <Heart className="w-7 h-7 text-orange-600 dark:text-orange-400" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">En Attente</p>
                                <p className="text-3xl font-bold text-gray-900 dark:text-white">{patients.length}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center space-x-4">
                            <div className="w-14 h-14 bg-red-100 dark:bg-red-900/30 rounded-2xl flex items-center justify-center">
                                <AlertTriangle className="w-7 h-7 text-red-600 dark:text-red-400" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Avec Alertes</p>
                                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                                    {patients.filter(p => getPatientAlertCount(p) > 0).length}
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center space-x-4">
                            <div className="w-14 h-14 bg-blue-100 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center">
                                <FileText className="w-7 h-7 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Mes Diagnostics</p>
                                <p className="text-3xl font-bold text-gray-900 dark:text-white">{diagnosesCount}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Patient List */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
                    <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                            Patients en Attente de Diagnostic
                        </h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            Cliquez sur un patient pour voir ses informations détaillées
                        </p>
                    </div>

                    {patients.length === 0 ? (
                        <div className="p-12 text-center">
                            <Heart className="w-20 h-20 text-green-200 dark:text-green-900 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                                Tous les patients ont été diagnostiqués !
                            </h3>
                            <p className="text-gray-600 dark:text-gray-400">
                                Aucun patient en attente pour le moment.
                            </p>
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-100 dark:divide-gray-700">
                            {patients.map((patient) => {
                                const alertCount = getPatientAlertCount(patient);
                                const latestParams = getLatestParams(patient);
                                // Un dossier n'est verrouillé QUE si :
                                //   1. Un autre médecin est enregistré comme détenteur, ET
                                //   2. Le verrou n'a pas encore expiré côté client
                                const isLockExpiredClientSide = (() => {
                                    if (!latestParams?.verrouilleAt) return true;
                                    const timeoutMs = (latestParams.lockTimeoutMinutes ?? 30) * 60 * 1000;
                                    return Date.now() > new Date(latestParams.verrouilleAt).getTime() + timeoutMs;
                                })();
                                const isLocked = latestParams?.verrouilleParMedecinId != null
                                    && latestParams.verrouilleParMedecinId !== user?.id
                                    && !isLockExpiredClientSide;

                                return (
                                    <div key={patient.id} className="relative">
                                        <Link
                                            href={isLocked ? '#' : `/medecin/patient/${patient.id}`}
                                            className={`flex items-center justify-between p-6 transition-colors group
                                                ${isLocked
                                                    ? 'bg-gray-50 dark:bg-gray-800/50 opacity-60 cursor-not-allowed'
                                                    : 'hover:bg-gray-50 dark:hover:bg-gray-700/50'
                                                }`}
                                            onClick={(e) => isLocked && e.preventDefault()}
                                        >
                                            <div className="flex items-center space-x-4">
                                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${isLocked ? 'bg-gray-200 dark:bg-gray-700' :
                                                    alertCount > 0
                                                        ? 'bg-red-100 dark:bg-red-900/30'
                                                        : 'bg-blue-100 dark:bg-blue-900/30'
                                                    }`}>
                                                    {isLocked ? (
                                                        <Lock className="w-7 h-7 text-gray-500" />
                                                    ) : (
                                                        <User className={`w-7 h-7 ${alertCount > 0
                                                            ? 'text-red-600 dark:text-red-400'
                                                            : 'text-blue-600 dark:text-blue-400'
                                                            }`} />
                                                    )}
                                                </div>
                                                <div>
                                                    <div className="flex items-center space-x-3">
                                                        <p className="font-bold text-gray-900 dark:text-white text-lg">
                                                            {patient.identifiantPatient}
                                                        </p>
                                                        {isLocked && (
                                                            <span className="px-3 py-1 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 text-xs rounded-full font-semibold border border-amber-200 dark:border-amber-800/50 flex items-center shadow-sm">
                                                                <Lock className="w-3.5 h-3.5 mr-1.5" />
                                                                En consultation par {latestParams?.verrouilleParMedecinNom || 'un autre médecin'}
                                                            </span>
                                                        )}
                                                        {!isLocked && alertCount > 0 && (
                                                            <span className="px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-xs rounded-full font-medium">
                                                                {alertCount} alerte{alertCount > 1 ? 's' : ''}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="flex items-center space-x-4 mt-1 text-sm text-gray-500 dark:text-gray-400">
                                                        <span>{patient.age} ans</span>
                                                        <span>•</span>
                                                        <span>{patient.semaineGrossesse} SA</span>
                                                        <span>•</span>
                                                        <span className="flex items-center">
                                                            <MapPin className="w-3 h-3 mr-1" />
                                                            {patient.dispositif.nomCentreDeSante}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center space-x-6">
                                                {/* Mini vitals */}
                                                {!isLocked && latestParams && (
                                                    <div className="hidden md:flex space-x-4 text-sm">
                                                        <div className={`px-3 py-1 rounded-lg ${latestParams.temperature > thresholds.temperatureMax || latestParams.temperature < thresholds.temperatureMin
                                                            ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                                                            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                                                            }`}>
                                                            {latestParams.temperature.toFixed(1)}°C
                                                        </div>
                                                        <div className={`px-3 py-1 rounded-lg ${latestParams.pressionArterielleSystolique > thresholds.pressionSystoliqueMax || latestParams.pressionArterielleDiastolique > thresholds.pressionDiastoliqueMax
                                                            ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                                                            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                                                            }`}>
                                                            {latestParams.pressionArterielleSystolique}/{latestParams.pressionArterielleDiastolique}
                                                        </div>
                                                        <div className={`px-3 py-1 rounded-lg ${latestParams.frequenceFoetale < thresholds.frequenceFoetaleMin || latestParams.frequenceFoetale > thresholds.frequenceFoetaleMax
                                                            ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                                                            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                                                            }`}>
                                                            {latestParams.frequenceFoetale} bpm
                                                        </div>
                                                    </div>
                                                )}

                                                <ChevronRight className={`w-5 h-5 transition-colors ${isLocked ? 'text-gray-300' : 'text-gray-400 group-hover:text-gray-600'}`} />
                                            </div>
                                        </Link>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
