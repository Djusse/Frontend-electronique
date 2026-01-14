'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/AuthContext';
import { Navigation } from '@/components/Navigation';
import { mockPatients, generatePatientHistory, Patient, Parametres, Diagnostic } from '@/lib/mockData';
import {
    Heart, Activity, Thermometer, TrendingUp, User, Brain, BarChart3,
    Clock, Send, ChevronLeft, AlertTriangle, CheckCircle, Shield,
    Phone, MapPin, History, X, Sparkles, Users, Zap, Loader2, FileText
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import AIRatingStars from '@/components/AIRatingStars';
import PatientParametersChart from '@/components/PatientParametersChart';

// Simulation de prédiction IA
interface AIPrediction {
    classe: string;
    confiance: number;
    shapValues: {
        feature: string;
        value: number;
        impact: number; // positif = contribue au diagnostic, négatif = contre
    }[];
    recommandation: string;
}

const DIAGNOSES_CLASSES = [
    { code: 0, label: 'Normal', color: 'green', icon: '✓' },
    { code: 1, label: 'Pré-éclampsie', color: 'red', icon: '⚠️' },
    { code: 2, label: 'Diabète gestationnel', color: 'orange', icon: '⚡' },
    { code: 3, label: 'Infection', color: 'red', icon: '🦠' },
    { code: 4, label: 'Souffrance fœtale', color: 'red', icon: '❤️‍🩹' },
    { code: 5, label: 'Travail prématuré', color: 'purple', icon: '⏰' }
];

const getRecommandation = (classeCode: number): string => {
    const recommandations: { [key: number]: string } = {
        0: "Continuer le suivi prénatal régulier. Prochain rendez-vous dans 2 semaines.",
        1: "URGENT: Surveiller étroitement la tension. Réduire sel et stress. Hospitalisation si PA > 160/110.",
        2: "Contrôler la glycémie. Adapter l'alimentation. Consultation diététicienne recommandée.",
        3: "Prescrire des analyses sanguines. Possible antibiothérapie après confirmation.",
        4: "URGENT: Monitoring continu du fœtus recommandé. Préparer césarienne si nécessaire.",
        5: "Repos strict. Tocolytiques si contractions. Corticothérapie pour maturation pulmonaire."
    };
    return recommandations[classeCode] || "Consultation médicale approfondie recommandée.";
};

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
    const [selectedDiagnostic, setSelectedDiagnostic] = useState<Diagnostic | null>(null);
    const [showConfirmSend, setShowConfirmSend] = useState(false);

    // IA States
    const [aiPrediction, setAiPrediction] = useState<AIPrediction | null>(null);
    const [loadingAI, setLoadingAI] = useState(false);
    const [showAIPanel, setShowAIPanel] = useState(false);
    const [aiRating, setAiRating] = useState<number | null>(null);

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
    const recentParams = patientHistory.slice(0, 4);
    const olderParams = patientHistory.slice(4);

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

    // Lancer la prédiction IA
    const runAIPrediction = async () => {
        if (!latestParams) return;

        setLoadingAI(true);
        setShowAIPanel(true);

        // Simulation d'appel API (dans le vrai cas, appeler le backend)
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Simulation de résultat basé sur les paramètres
        let predictedClass = 0;
        const random = Math.random();

        // Logique de simulation basée sur les anomalies
        if (latestParams.pressionArterielleSystolique > 140) {
            predictedClass = random < 0.7 ? 1 : 0; // 70% pré-éclampsie
        } else if (latestParams.temperature > 38) {
            predictedClass = random < 0.6 ? 3 : 0; // 60% infection
        } else if (latestParams.frequenceFoetale < 110 || latestParams.frequenceFoetale > 170) {
            predictedClass = random < 0.5 ? 4 : 0; // 50% souffrance fœtale
        } else {
            predictedClass = 0; // Normal
        }

        const classInfo = DIAGNOSES_CLASSES[predictedClass];
        const confiance = 75 + Math.random() * 20; // 75-95%

        // Simulation des valeurs SHAP
        const shapValues = [
            { feature: 'Âge maternel', value: patient.age, impact: (patient.age > 35 ? 0.15 : -0.05) },
            { feature: 'Poids', value: latestParams.poidsPatient, impact: latestParams.poidsPatient > 80 ? 0.08 : -0.03 },
            { feature: 'Température', value: latestParams.temperature, impact: latestParams.temperature > 37.5 ? 0.25 : -0.1 },
            { feature: 'PA Systolique', value: latestParams.pressionArterielleSystolique, impact: latestParams.pressionArterielleSystolique > 140 ? 0.35 : -0.15 },
            { feature: 'PA Diastolique', value: latestParams.pressionArterielleDiastolique, impact: latestParams.pressionArterielleDiastolique > 90 ? 0.20 : -0.08 },
            { feature: 'Fréq. Fœtale', value: latestParams.frequenceFoetale, impact: (latestParams.frequenceFoetale < 110 || latestParams.frequenceFoetale > 160) ? 0.28 : -0.12 }
        ].sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact));

        setAiPrediction({
            classe: classInfo.label,
            confiance: parseFloat(confiance.toFixed(1)),
            shapValues,
            recommandation: getRecommandation(predictedClass)
        });

        setLoadingAI(false);
    };

    const initiateSendDiagnostic = () => {
        if (!diagnostic.trim()) return;
        setShowConfirmSend(true);
    };

    const confirmSendDiagnostic = async () => {
        setShowConfirmSend(false);
        setSending(true);
        await new Promise(resolve => setTimeout(resolve, 1500));
        setSending(false);
        setSuccess(true);

        setTimeout(() => {
            router.push('/medecin');
        }, 2000);
    };

    const alerts = latestParams ? getVitalAlerts(latestParams) : [];
    const classInfo = aiPrediction ? DIAGNOSES_CLASSES.find(c => c.label === aiPrediction.classe) : null;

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

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
                                        <Users className="w-4 h-4 mr-1" />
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

                        <div className="flex items-center space-x-3">
                            {alerts.length > 0 && (
                                <div className="flex items-center px-4 py-2 bg-red-50 dark:bg-red-900/20 rounded-xl">
                                    <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 mr-2" />
                                    <span className="text-red-700 dark:text-red-400 font-medium">
                                        {alerts.length} alerte{alerts.length > 1 ? 's' : ''}
                                    </span>
                                </div>
                            )}
                            {/* AI Diagnosis Button */}
                            <button
                                onClick={runAIPrediction}
                                disabled={loadingAI}
                                className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all hover:scale-105 disabled:opacity-50"
                            >
                                {loadingAI ? (
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                ) : (
                                    <Brain className="w-5 h-5" />
                                )}
                                <span>Diagnostic IA</span>
                            </button>
                        </div>
                    </div>
                </div>

                <div className="grid lg:grid-cols-2 gap-6">
                    {/* Left Column - Vitals & History */}
                    <div className="space-y-6">
                        {/* Current Vitals - All 6 Parameters */}
                        {latestParams && (
                            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-6">
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                                        Paramètres Actuels (6 mesures IA)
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

                                {/* 6 Parameters Grid */}
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                    {/* Âge maternel */}
                                    <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
                                        <div className="flex items-center space-x-2 mb-2">
                                            <Users className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                                            <span className="text-sm text-gray-600 dark:text-gray-400">Âge</span>
                                        </div>
                                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                            {patient.age} <span className="text-sm font-normal">ans</span>
                                        </p>
                                    </div>

                                    {/* Poids */}
                                    <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl">
                                        <div className="flex items-center space-x-2 mb-2">
                                            <Activity className="w-5 h-5 text-green-600 dark:text-green-400" />
                                            <span className="text-sm text-gray-600 dark:text-gray-400">Poids</span>
                                        </div>
                                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                            {latestParams.poidsPatient.toFixed(1)} <span className="text-sm font-normal">kg</span>
                                        </p>
                                    </div>

                                    {/* Température */}
                                    <div className={`p-4 rounded-xl ${latestParams.temperature > 37.5 || latestParams.temperature < 36.5
                                        ? 'bg-red-50 dark:bg-red-900/20'
                                        : 'bg-orange-50 dark:bg-orange-900/20'
                                        }`}>
                                        <div className="flex items-center space-x-2 mb-2">
                                            <Thermometer className={`w-5 h-5 ${latestParams.temperature > 37.5 || latestParams.temperature < 36.5
                                                ? 'text-red-600 dark:text-red-400'
                                                : 'text-orange-600 dark:text-orange-400'
                                                }`} />
                                            <span className="text-sm text-gray-600 dark:text-gray-400">Température</span>
                                        </div>
                                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                            {latestParams.temperature.toFixed(1)} <span className="text-sm font-normal">°C</span>
                                        </p>
                                    </div>

                                    {/* PA Systolique */}
                                    <div className={`p-4 rounded-xl ${latestParams.pressionArterielleSystolique > 140
                                        ? 'bg-red-50 dark:bg-red-900/20'
                                        : 'bg-blue-50 dark:bg-blue-900/20'
                                        }`}>
                                        <div className="flex items-center space-x-2 mb-2">
                                            <TrendingUp className={`w-5 h-5 ${latestParams.pressionArterielleSystolique > 140
                                                ? 'text-red-600 dark:text-red-400'
                                                : 'text-blue-600 dark:text-blue-400'
                                                }`} />
                                            <span className="text-sm text-gray-600 dark:text-gray-400">PA Systolique</span>
                                        </div>
                                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                            {latestParams.pressionArterielleSystolique} <span className="text-sm font-normal">mmHg</span>
                                        </p>
                                    </div>

                                    {/* PA Diastolique */}
                                    <div className={`p-4 rounded-xl ${latestParams.pressionArterielleDiastolique > 90
                                        ? 'bg-red-50 dark:bg-red-900/20'
                                        : 'bg-indigo-50 dark:bg-indigo-900/20'
                                        }`}>
                                        <div className="flex items-center space-x-2 mb-2">
                                            <Activity className={`w-5 h-5 ${latestParams.pressionArterielleDiastolique > 90
                                                ? 'text-red-600 dark:text-red-400'
                                                : 'text-indigo-600 dark:text-indigo-400'
                                                }`} />
                                            <span className="text-sm text-gray-600 dark:text-gray-400">PA Diastolique</span>
                                        </div>
                                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                            {latestParams.pressionArterielleDiastolique} <span className="text-sm font-normal">mmHg</span>
                                        </p>
                                    </div>

                                    {/* Fréquence Fœtale */}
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
                                            {latestParams.frequenceFoetale} <span className="text-sm font-normal">bpm</span>
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* AI Prediction Panel */}
                        {showAIPanel && (
                            <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-2xl shadow-lg border border-purple-200 dark:border-purple-800/30 p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center space-x-2">
                                        <Brain className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                                        <h2 className="text-lg font-bold text-gray-900 dark:text-white">Résultat Diagnostic IA</h2>
                                    </div>
                                    <button onClick={() => setShowAIPanel(false)} className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg">
                                        <X className="w-4 h-4 text-gray-500" />
                                    </button>
                                </div>

                                {loadingAI ? (
                                    <div className="text-center py-8">
                                        <Loader2 className="w-12 h-12 text-purple-600 animate-spin mx-auto mb-4" />
                                        <p className="text-gray-600 dark:text-gray-400">Analyse des 6 paramètres en cours...</p>
                                        <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">Modèle CNN 1D + SHAP</p>
                                    </div>
                                ) : aiPrediction && (
                                    <div className="space-y-4">
                                        {/* Prediction Result */}
                                        <div className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-xl">
                                            <div>
                                                <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Classification</p>
                                                <p className={`text-xl font-bold ${classInfo?.color === 'green' ? 'text-green-600 dark:text-green-400' :
                                                    classInfo?.color === 'red' ? 'text-red-600 dark:text-red-400' :
                                                        classInfo?.color === 'orange' ? 'text-orange-600 dark:text-orange-400' :
                                                            'text-purple-600 dark:text-purple-400'
                                                    }`}>
                                                    {classInfo?.icon} {aiPrediction.classe}
                                                </p>
                                            </div>
                                            <div className="text-center">
                                                <div className={`w-20 h-20 rounded-full flex items-center justify-center ${classInfo?.color === 'green' ? 'bg-green-100 dark:bg-green-900/30' :
                                                    classInfo?.color === 'red' ? 'bg-red-100 dark:bg-red-900/30' :
                                                        'bg-orange-100 dark:bg-orange-900/30'
                                                    }`}>
                                                    <span className={`text-2xl font-bold ${classInfo?.color === 'green' ? 'text-green-600 dark:text-green-400' :
                                                        classInfo?.color === 'red' ? 'text-red-600 dark:text-red-400' :
                                                            'text-orange-600 dark:text-orange-400'
                                                        }`}>
                                                        {aiPrediction.confiance}%
                                                    </span>
                                                </div>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Confiance</p>
                                            </div>
                                        </div>

                                        {/* SHAP Values */}
                                        <div className="p-4 bg-white dark:bg-gray-800 rounded-xl">
                                            <div className="flex items-center space-x-2 mb-3">
                                                <BarChart3 className="w-5 h-5 text-pink-600 dark:text-pink-400" />
                                                <p className="font-semibold text-gray-900 dark:text-white">Paramètres influents (SHAP)</p>
                                            </div>
                                            <div className="space-y-2">
                                                {aiPrediction.shapValues.map((shap, i) => (
                                                    <div key={i} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                                        <span className="text-sm text-gray-700 dark:text-gray-300">{shap.feature}</span>
                                                        <div className="flex items-center space-x-2">
                                                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                                                                {typeof shap.value === 'number' ? shap.value.toFixed(1) : shap.value}
                                                            </span>
                                                            <span className={`w-16 h-2 rounded-full ${shap.impact > 0 ? 'bg-red-400' : 'bg-green-400'
                                                                }`} style={{ width: `${Math.min(Math.abs(shap.impact) * 200, 64)}px` }}></span>
                                                            <span className={`text-xs font-medium px-2 py-0.5 rounded ${shap.impact > 0 ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                                                }`}>
                                                                {shap.impact > 0 ? '+' : ''}{(shap.impact * 100).toFixed(0)}%
                                                            </span>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Recommandation */}
                                        <div className={`p-4 rounded-xl border ${classInfo?.color === 'green' ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800/30' :
                                            classInfo?.color === 'red' ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800/30' :
                                                'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800/30'
                                            }`}>
                                            <div className="flex items-start gap-3">
                                                <Sparkles className={`w-5 h-5 mt-0.5 ${classInfo?.color === 'green' ? 'text-green-600 dark:text-green-400' :
                                                    classInfo?.color === 'red' ? 'text-red-600 dark:text-red-400' :
                                                        'text-orange-600 dark:text-orange-400'
                                                    }`} />
                                                <div>
                                                    <p className={`font-semibold mb-1 ${classInfo?.color === 'green' ? 'text-green-800 dark:text-green-300' :
                                                        classInfo?.color === 'red' ? 'text-red-800 dark:text-red-300' :
                                                            'text-orange-800 dark:text-orange-300'
                                                        }`}>Recommandation IA</p>
                                                    <p className={`text-sm ${classInfo?.color === 'green' ? 'text-green-700 dark:text-green-400' :
                                                        classInfo?.color === 'red' ? 'text-red-700 dark:text-red-400' :
                                                            'text-orange-700 dark:text-orange-400'
                                                        }`}>{aiPrediction.recommandation}</p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Use AI Suggestion Button */}
                                        <button
                                            onClick={() => setDiagnostic(prev => prev + (prev ? '\n\n' : '') + `[IA - ${aiPrediction.classe} (${aiPrediction.confiance}%)]\n${aiPrediction.recommandation}`)}
                                            className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-colors"
                                        >
                                            <Zap className="w-5 h-5" />
                                            <span>Utiliser cette suggestion dans le diagnostic</span>
                                        </button>

                                        {/* AI Rating Component */}
                                        <div className="mt-4">
                                            <AIRatingStars
                                                currentRating={aiRating}
                                                onRate={async (rating) => {
                                                    setAiRating(rating);
                                                    // TODO: Send rating to backend
                                                    console.log('AI rated:', rating);
                                                }}
                                                size="md"
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Patient Parameters Charts */}
                        {patientHistory.length > 0 && (
                            <PatientParametersChart
                                parametres={patientHistory}
                                patientAge={patient.age}
                            />
                        )}

                        {/* Recent History */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                                    Historique des Mesures
                                </h2>
                                {olderParams.length > 0 && (
                                    <button
                                        onClick={() => setShowFullHistory(true)}
                                        className="flex items-center space-x-2 text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
                                    >
                                        <History className="w-4 h-4" />
                                        <span>Voir tout ({patientHistory.length})</span>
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
                                            <th className="pb-3 font-semibold">Consultation</th>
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
                                                <td className="py-3 text-sm">
                                                    {p.diagnostic ? (
                                                        <button
                                                            onClick={() => setSelectedDiagnostic(p.diagnostic!)}
                                                            className="flex items-center text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 transition-colors"
                                                            title="Voir la consultation"
                                                        >
                                                            <FileText className="w-4 h-4 mr-1" />
                                                            <span className="hidden md:inline">Voir</span>
                                                        </button>
                                                    ) : (
                                                        <span className="text-gray-400">-</span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Diagnostic Form */}
                    <div>
                        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-6 sticky top-24">
                            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">
                                Établir le Diagnostic
                            </h2>

                            <textarea
                                value={diagnostic}
                                onChange={(e) => setDiagnostic(e.target.value)}
                                placeholder="Saisissez votre diagnostic et vos recommandations. Vous pouvez utiliser l'IA pour vous aider en cliquant sur 'Diagnostic IA'..."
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
                                onClick={initiateSendDiagnostic}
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

                            {/* Validation Badge */}
                            <div className="mt-4 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
                                <div className="flex items-center gap-2">
                                    <Shield className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                                    <p className="text-sm text-purple-700 dark:text-purple-400">
                                        <strong>IA assistée</strong> : L'IA propose, le médecin décide. Toute décision finale est de votre responsabilité.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Full History Modal */}
            {showFullHistory && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[80vh] overflow-hidden">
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
                                        <th className="pb-3 font-semibold">Sys.</th>
                                        <th className="pb-3 font-semibold">Dia.</th>
                                        <th className="pb-3 font-semibold">FCF</th>
                                        <th className="pb-3 font-semibold">Cons.</th>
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
                                                }`}>{p.pressionArterielleSystolique}</td>
                                            <td className={`py-3 text-sm font-medium ${p.pressionArterielleDiastolique > 90
                                                ? 'text-red-600 dark:text-red-400'
                                                : 'text-gray-900 dark:text-white'
                                                }`}>{p.pressionArterielleDiastolique}</td>
                                            <td className={`py-3 text-sm font-medium ${p.frequenceFoetale < 110 || p.frequenceFoetale > 160
                                                ? 'text-red-600 dark:text-red-400'
                                                : 'text-gray-900 dark:text-white'
                                                }`}>{p.frequenceFoetale} bpm</td>
                                            <td className="py-3 text-sm">
                                                {p.diagnostic ? (
                                                    <button
                                                        onClick={() => setSelectedDiagnostic(p.diagnostic!)}
                                                        className="p-1 text-primary-600 hover:bg-primary-50 rounded dark:text-primary-400 dark:hover:bg-primary-900/20 transition-colors"
                                                        title="Voir le rapport de consultation"
                                                    >
                                                        <FileText className="w-4 h-4" />
                                                    </button>
                                                ) : (
                                                    <span className="text-gray-400 ml-1">-</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* Confirmation Modal for Sending */}
            {showConfirmSend && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[70] p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md animate-in fade-in zoom-in duration-200 p-6">
                        <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Send className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                        </div>
                        <h3 className="text-xl font-bold text-center text-gray-900 dark:text-white mb-2">Confirmer l'envoi ?</h3>
                        <p className="text-center text-gray-500 dark:text-gray-400 mb-6">
                            Le diagnostic sera envoyé par SMS au patient et enregistré définitivement. Cette action est irréversible.
                        </p>

                        <div className="flex space-x-3">
                            <button
                                onClick={() => setShowConfirmSend(false)}
                                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={confirmSendDiagnostic}
                                disabled={sending}
                                className="flex-1 px-4 py-2 bg-gradient-to-r from-primary-600 to-accent-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all"
                            >
                                {sending ? 'Envoi...' : 'Confirmer'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Consultation Detail Modal */}
            {
                selectedDiagnostic && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
                        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
                            <div className="bg-primary-600 p-6 flex justify-between items-start">
                                <div>
                                    <h3 className="text-xl font-bold text-white flex items-center">
                                        <FileText className="w-5 h-5 mr-2" />
                                        Rapport de Consultation
                                    </h3>
                                    <p className="text-primary-100 mt-1">
                                        {format(new Date(selectedDiagnostic.dateDiagnostic), 'dd MMMM yyyy à HH:mm', { locale: fr })}
                                    </p>
                                </div>
                                <button
                                    onClick={() => setSelectedDiagnostic(null)}
                                    className="p-1 hover:bg-white/10 rounded-lg text-white transition-colors"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            <div className="p-6">
                                <div className="mb-6">
                                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                                        Médecin Responsable
                                    </p>
                                    <div className="flex items-center space-x-3">
                                        <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center">
                                            <User className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                                        </div>
                                        <span className="text-lg font-medium text-gray-900 dark:text-white">
                                            {selectedDiagnostic.medecinNom || "Médecin non spécifié"}
                                        </span>
                                    </div>
                                </div>

                                <div className="bg-gray-50 dark:bg-gray-700/30 rounded-xl p-4 border border-gray-100 dark:border-gray-700">
                                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                                        Observations et Recommandations
                                    </p>
                                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">
                                        {selectedDiagnostic.contenu}
                                    </p>
                                </div>

                                <div className="mt-6 flex justify-end">
                                    <button
                                        onClick={() => setSelectedDiagnostic(null)}
                                        className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                                    >
                                        Fermer
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )
            }
        </div >
    );
}
