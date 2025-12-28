'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/AuthContext';
import { Navigation } from '@/components/Navigation';
import { mockPatients, generatePatientHistory, Patient } from '@/lib/mockData';
import {
    Heart, User, MapPin, Clock, AlertTriangle, ChevronRight
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function MedecinDashboard() {
    const { user, isAuthenticated } = useAuth();
    const router = useRouter();
    const [patients, setPatients] = useState<Patient[]>(mockPatients.filter(p => p.statut === 'en_attente'));

    useEffect(() => {
        if (!isAuthenticated || user?.role !== 'medecin') {
            router.push('/login');
        }
    }, [isAuthenticated, user, router]);

    if (!isAuthenticated || user?.role !== 'medecin') {
        return null;
    }

    const getPatientAlertCount = (patientId: number) => {
        const params = generatePatientHistory(patientId, 1)[0];
        let alerts = 0;
        if (params.temperature < 36.5 || params.temperature > 37.5) alerts++;
        if (params.pressionArterielleSystolique > 140) alerts++;
        if (params.frequenceFoetale < 110 || params.frequenceFoetale > 160) alerts++;
        return alerts;
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <Navigation />

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                        Espace Médecin
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                        Bienvenue, Dr. {user?.prenom} {user?.nom}
                    </p>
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
                                    {patients.filter(p => getPatientAlertCount(p.id) > 0).length}
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center space-x-4">
                            <div className="w-14 h-14 bg-green-100 dark:bg-green-900/30 rounded-2xl flex items-center justify-center">
                                <Clock className="w-7 h-7 text-green-600 dark:text-green-400" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Temps Moyen</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">~2h</p>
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
                                const alertCount = getPatientAlertCount(patient.id);
                                const latestParams = generatePatientHistory(patient.id, 1)[0];

                                return (
                                    <Link
                                        key={patient.id}
                                        href={`/medecin/patient/${patient.id}`}
                                        className="flex items-center justify-between p-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors group"
                                    >
                                        <div className="flex items-center space-x-4">
                                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${alertCount > 0
                                                    ? 'bg-red-100 dark:bg-red-900/30'
                                                    : 'bg-blue-100 dark:bg-blue-900/30'
                                                }`}>
                                                <User className={`w-7 h-7 ${alertCount > 0
                                                        ? 'text-red-600 dark:text-red-400'
                                                        : 'text-blue-600 dark:text-blue-400'
                                                    }`} />
                                            </div>
                                            <div>
                                                <div className="flex items-center space-x-3">
                                                    <p className="font-bold text-gray-900 dark:text-white text-lg">
                                                        {patient.identifiantPatient}
                                                    </p>
                                                    {alertCount > 0 && (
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
                                            <div className="hidden md:flex space-x-4 text-sm">
                                                <div className={`px-3 py-1 rounded-lg ${latestParams.temperature > 37.5 || latestParams.temperature < 36.5
                                                        ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                                                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                                                    }`}>
                                                    {latestParams.temperature.toFixed(1)}°C
                                                </div>
                                                <div className={`px-3 py-1 rounded-lg ${latestParams.pressionArterielleSystolique > 140
                                                        ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                                                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                                                    }`}>
                                                    {latestParams.pressionArterielleSystolique}/{latestParams.pressionArterielleDiastolique}
                                                </div>
                                                <div className={`px-3 py-1 rounded-lg ${latestParams.frequenceFoetale < 110 || latestParams.frequenceFoetale > 160
                                                        ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                                                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                                                    }`}>
                                                    {latestParams.frequenceFoetale} bpm
                                                </div>
                                            </div>

                                            <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-200 transition-colors" />
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
