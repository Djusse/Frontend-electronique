'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/AuthContext';
import { Navigation } from '@/components/Navigation';
import { mockPatients, generatePatientHistory, Patient, Parametres } from '@/lib/mockData';
import {
    Heart, Activity, Thermometer, TrendingUp, User,
    Clock, Send, ChevronLeft, AlertTriangle, CheckCircle,
    Phone, MapPin, History, X
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function PatientDetailPage() {
    const { user, isAuthenticated } = useAuth();
    const router = useRouter();
    const params = useParams();
    const patientId = parseInt(params.id as string);

    const [patient, setPatient] = useState<Patient | null>(null);
    const [patientHistory, setPatientHistory] = useState<Parametres[]>([]);
    const [diagnostic, setDiagnostic] = useState('');
    const [sending, setSending] = useState(false);
    const [success, setSuccess] = useState(false);
    const [showFullHistory, setShowFullHistory] = useState(false);

    useEffect(() => {
        if (!isAuthenticated || user?.role !== 'medecin') {
            router.push('/login');
            return;
        }

        const foundPatient = mockPatients.find(p => p.id === patientId);
        if (foundPatient) {
            setPatient(foundPatient);
            setPatientHistory(generatePatientHistory(patientId, 10));
        } else {
            router.push('/medecin');
        }
    }, [isAuthenticated, user, router, patientId]);

    if (!isAuthenticated || user?.role !== 'medecin' || !patient) {
        return null;
    }

    const latestParams = patientHistory[0];
    const recentParams = patientHistory.slice(0, 4); // 4 derniers paramètres visibles
    const olderParams = patientHistory.slice(4); // Le reste accessible via bouton

    const getVitalAlerts = (params: Parametres) => {
        const alerts: { type: string; message: string }[] = [];
        if (params.temperature < 36.5) {
            alerts.push({ type: 'warning', message: 'Température basse' });
        } else if (params.temperature > 37.5) {
            alerts.push({ type: 'danger', message: 'Température élevée' });
        }
        if (params.pressionArterielleSystolique > 140) {
            alerts.push({ type: 'danger', message: 'Tension artérielle élevée' });
        }
        if (params.frequenceFoetale < 110) {
            alerts.push({ type: 'warning', message: 'Fréquence fœtale basse' });
        } else if (params.frequenceFoetale > 160) {
            alerts.push({ type: 'danger', message: 'Fréquence fœtale élevée' });
        }
        return alerts;
    };

    const handleSendDiagnostic = async () => {
        if (!diagnostic.trim()) return;

        setSending(true);
        await new Promise(resolve => setTimeout(resolve, 1500));
        setSending(false);
        setSuccess(true);

        setTimeout(() => {
            router.push('/medecin');
        }, 2000);
    };

    const alerts = latestParams ? getVitalAlerts(latestParams) : [];

    if (success) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
                <Navigation />
                <div className="max-w-2xl mx-auto px-4 py-20 text-center">
                    <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-12">
                        <div className="w-24 h-24 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                            <CheckCircle className="w-14 h-14 text-green-600 dark:text-green-400" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                            Diagnostic Envoyé avec Succès !
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400 mb-2">
                            La consultation sera transmise par SMS au numéro :
                        </p>
                        <p className="text-xl font-semibold text-primary-600 dark:text-primary-400 mb-6">
                            {patient.telephone}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-500">
                            Redirection vers la liste des patients...
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <Navigation />

            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Back button */}
                <Link
                    href="/medecin"
                    className="inline-flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-6 transition-colors"
                >
                    <ChevronLeft className="w-5 h-5 mr-1" />
                    Retour à la liste
                </Link>

                {/* Patient Header */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-6 mb-6">
                    <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-4">
                            <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-accent-500 rounded-2xl flex items-center justify-center">
                                <User className="w-10 h-10 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {patient.identifiantPatient}
                                </h1>
                                <div className="flex items-center space-x-4 mt-2 text-gray-600 dark:text-gray-400">
                                    <span className="flex items-center">
                                        <User className="w-4 h-4 mr-1" />
                                        {patient.age} ans
                                    </span>
                                    <span>•</span>
                                    <span>{patient.semaineGrossesse} SA</span>
                                    <span>•</span>
                                    <span className="flex items-center">
                                        <Phone className="w-4 h-4 mr-1" />
                                        {patient.telephone}
                                    </span>
                                </div>
                                <div className="flex items-center mt-2 text-sm text-gray-500 dark:text-gray-500">
                                    <MapPin className="w-4 h-4 mr-1" />
                                    {patient.dispositif.nomCentreDeSante} - {patient.dispositif.localisation}
                                </div>
                            </div>
                        </div>

                        {alerts.length > 0 && (
                            <div className="flex items-center px-4 py-2 bg-red-50 dark:bg-red-900/20 rounded-xl">
                                <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 mr-2" />
                                <span className="text-red-700 dark:text-red-400 font-medium">
                                    {alerts.length} alerte{alerts.length > 1 ? 's' : ''}
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                <div className="grid lg:grid-cols-2 gap-6">
                    {/* Left Column - Vitals & History */}
                    <div className="space-y-6">
                        {/* Current Vitals */}
                        {latestParams && (
                            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-6">
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                                        Paramètres Actuels
                                    </h2>
                                    <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                                        <Clock className="w-4 h-4 mr-1" />
                                        {format(new Date(latestParams.dateMesure), 'dd MMM yyyy à HH:mm', { locale: fr })}
                                    </div>
                                </div>

                                {/* Alerts */}
                                {alerts.length > 0 && (
                                    <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800/30">
                                        <p className="font-semibold text-red-700 dark:text-red-400 mb-2">⚠️ Alertes détectées</p>
                                        <ul className="space-y-1">
                                            {alerts.map((alert, i) => (
                                                <li key={i} className={`text-sm ${alert.type === 'danger' ? 'text-red-600 dark:text-red-400' : 'text-orange-600 dark:text-orange-400'
                                                    }`}>
                                                    • {alert.message}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                <div className="grid grid-cols-2 gap-4">
                                    <div className={`p-4 rounded-xl ${latestParams.temperature > 37.5 || latestParams.temperature < 36.5
                                            ? 'bg-red-50 dark:bg-red-900/20'
                                            : 'bg-blue-50 dark:bg-blue-900/20'
                                        }`}>
                                        <div className="flex items-center space-x-2 mb-2">
                                            <Thermometer className={`w-5 h-5 ${latestParams.temperature > 37.5 || latestParams.temperature < 36.5
                                                    ? 'text-red-600 dark:text-red-400'
                                                    : 'text-blue-600 dark:text-blue-400'
                                                }`} />
                                            <span className="text-sm text-gray-600 dark:text-gray-400">Température</span>
                                        </div>
                                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                            {latestParams.temperature.toFixed(1)}°C
                                        </p>
                                    </div>

                                    <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
                                        <div className="flex items-center space-x-2 mb-2">
                                            <Activity className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                                            <span className="text-sm text-gray-600 dark:text-gray-400">Poids</span>
                                        </div>
                                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                            {latestParams.poidsPatient.toFixed(1)} kg
                                        </p>
                                    </div>

                                    <div className={`p-4 rounded-xl ${latestParams.pressionArterielleSystolique > 140
                                            ? 'bg-red-50 dark:bg-red-900/20'
                                            : 'bg-green-50 dark:bg-green-900/20'
                                        }`}>
                                        <div className="flex items-center space-x-2 mb-2">
                                            <TrendingUp className={`w-5 h-5 ${latestParams.pressionArterielleSystolique > 140
                                                    ? 'text-red-600 dark:text-red-400'
                                                    : 'text-green-600 dark:text-green-400'
                                                }`} />
                                            <span className="text-sm text-gray-600 dark:text-gray-400">Tension</span>
                                        </div>
                                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                            {latestParams.pressionArterielleSystolique}/{latestParams.pressionArterielleDiastolique}
                                        </p>
                                    </div>

                                    <div className={`p-4 rounded-xl ${latestParams.frequenceFoetale < 110 || latestParams.frequenceFoetale > 160
                                            ? 'bg-red-50 dark:bg-red-900/20'
                                            : 'bg-pink-50 dark:bg-pink-900/20'
                                        }`}>
                                        <div className="flex items-center space-x-2 mb-2">
                                            <Heart className={`w-5 h-5 ${latestParams.frequenceFoetale < 110 || latestParams.frequenceFoetale > 160
                                                    ? 'text-red-600 dark:text-red-400'
                                                    : 'text-pink-600 dark:text-pink-400'
                                                }`} />
                                            <span className="text-sm text-gray-600 dark:text-gray-400">Fréq. Fœtale</span>
                                        </div>
                                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                            {latestParams.frequenceFoetale} bpm
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Recent History (4 last) */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                                    Dernières Mesures
                                </h2>
                                {olderParams.length > 0 && (
                                    <button
                                        onClick={() => setShowFullHistory(true)}
                                        className="flex items-center space-x-2 text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
                                    >
                                        <History className="w-4 h-4" />
                                        <span>Voir tout l&apos;historique ({patientHistory.length})</span>
                                    </button>
                                )}
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="text-left text-xs text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
                                            <th className="pb-3 font-semibold">Date</th>
                                            <th className="pb-3 font-semibold">T°C</th>
                                            <th className="pb-3 font-semibold">Poids</th>
                                            <th className="pb-3 font-semibold">TA</th>
                                            <th className="pb-3 font-semibold">FCF</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                        {recentParams.map((p, idx) => (
                                            <tr key={p.id} className={idx === 0 ? 'bg-primary-50 dark:bg-primary-900/10' : ''}>
                                                <td className="py-3 text-sm text-gray-600 dark:text-gray-400">
                                                    {format(new Date(p.dateMesure), 'dd/MM/yy', { locale: fr })}
                                                    {idx === 0 && <span className="ml-2 text-xs text-primary-600 dark:text-primary-400">(actuel)</span>}
                                                </td>
                                                <td className={`py-3 text-sm font-medium ${p.temperature > 37.5 || p.temperature < 36.5
                                                        ? 'text-red-600 dark:text-red-400'
                                                        : 'text-gray-900 dark:text-white'
                                                    }`}>{p.temperature.toFixed(1)}</td>
                                                <td className="py-3 text-sm text-gray-900 dark:text-white">{p.poidsPatient.toFixed(1)}</td>
                                                <td className={`py-3 text-sm font-medium ${p.pressionArterielleSystolique > 140
                                                        ? 'text-red-600 dark:text-red-400'
                                                        : 'text-gray-900 dark:text-white'
                                                    }`}>{p.pressionArterielleSystolique}/{p.pressionArterielleDiastolique}</td>
                                                <td className={`py-3 text-sm font-medium ${p.frequenceFoetale < 110 || p.frequenceFoetale > 160
                                                        ? 'text-red-600 dark:text-red-400'
                                                        : 'text-gray-900 dark:text-white'
                                                    }`}>{p.frequenceFoetale}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Diagnostic Form */}
                    <div>
                        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-6 sticky top-8">
                            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">
                                Établir le Diagnostic
                            </h2>

                            <textarea
                                value={diagnostic}
                                onChange={(e) => setDiagnostic(e.target.value)}
                                placeholder="Saisissez votre diagnostic et vos recommandations. Ce message sera envoyé par SMS au propriétaire du dispositif..."
                                className="w-full h-64 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-none"
                            />

                            <div className="flex items-center justify-between mt-4 mb-6">
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    {diagnostic.length} caractères
                                </p>
                                <p className="text-xs text-gray-400 dark:text-gray-500">
                                    Recommandé: 160-320 caractères pour SMS
                                </p>
                            </div>

                            <button
                                onClick={handleSendDiagnostic}
                                disabled={sending || !diagnostic.trim()}
                                className="w-full flex items-center justify-center space-x-2 px-6 py-4 bg-gradient-to-r from-primary-600 to-accent-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                            >
                                {sending ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        <span>Envoi en cours...</span>
                                    </>
                                ) : (
                                    <>
                                        <Send className="w-5 h-5" />
                                        <span>Envoyer le Diagnostic</span>
                                    </>
                                )}
                            </button>

                            <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                                <p className="text-sm text-blue-700 dark:text-blue-400">
                                    ℹ️ Le diagnostic sera envoyé par SMS au numéro <strong>{patient.telephone}</strong>.
                                    Le patient sera marqué comme diagnostiqué.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Full History Modal */}
            {showFullHistory && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[80vh] overflow-hidden">
                        <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Historique Complet</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">{patientHistory.length} mesures enregistrées</p>
                            </div>
                            <button
                                onClick={() => setShowFullHistory(false)}
                                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                            >
                                <X className="w-5 h-5 text-gray-500" />
                            </button>
                        </div>
                        <div className="p-6 overflow-y-auto max-h-[60vh]">
                            <table className="w-full">
                                <thead className="sticky top-0 bg-white dark:bg-gray-800">
                                    <tr className="text-left text-xs text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
                                        <th className="pb-3 font-semibold">Date</th>
                                        <th className="pb-3 font-semibold">SA</th>
                                        <th className="pb-3 font-semibold">Temp.</th>
                                        <th className="pb-3 font-semibold">Poids</th>
                                        <th className="pb-3 font-semibold">Tension</th>
                                        <th className="pb-3 font-semibold">FCF</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                    {patientHistory.map((p, idx) => (
                                        <tr key={p.id} className={idx === 0 ? 'bg-primary-50 dark:bg-primary-900/10' : ''}>
                                            <td className="py-3 text-sm text-gray-600 dark:text-gray-400">
                                                {format(new Date(p.dateMesure), 'dd/MM/yyyy HH:mm', { locale: fr })}
                                            </td>
                                            <td className="py-3 text-sm text-gray-900 dark:text-white">{p.semaineGrossesse}</td>
                                            <td className={`py-3 text-sm font-medium ${p.temperature > 37.5 || p.temperature < 36.5
                                                    ? 'text-red-600 dark:text-red-400'
                                                    : 'text-gray-900 dark:text-white'
                                                }`}>{p.temperature.toFixed(1)}°C</td>
                                            <td className="py-3 text-sm text-gray-900 dark:text-white">{p.poidsPatient.toFixed(1)} kg</td>
                                            <td className={`py-3 text-sm font-medium ${p.pressionArterielleSystolique > 140
                                                    ? 'text-red-600 dark:text-red-400'
                                                    : 'text-gray-900 dark:text-white'
                                                }`}>{p.pressionArterielleSystolique}/{p.pressionArterielleDiastolique}</td>
                                            <td className={`py-3 text-sm font-medium ${p.frequenceFoetale < 110 || p.frequenceFoetale > 160
                                                    ? 'text-red-600 dark:text-red-400'
                                                    : 'text-gray-900 dark:text-white'
                                                }`}>{p.frequenceFoetale} bpm</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
