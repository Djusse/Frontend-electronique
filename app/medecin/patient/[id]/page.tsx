'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/AuthContext';
import { useToast } from '@/lib/ToastContext';
import { Navigation } from '@/components/Navigation';
import { Patient, Parametres, Diagnostic } from '@/lib/mockData';
import { patientsApi, PatientWithParams, diagnosticApi, aiApi, AIPredictionResponse, feedbackIAApi, parametresLockApi } from '@/lib/medecinApi';
import {
    Heart, Activity, Thermometer, TrendingUp, User, Brain, BarChart3,
    Clock, Send, ChevronLeft, ChevronRight, Lock, AlertTriangle, CheckCircle, Shield,
    Phone, MapPin, History, X, Sparkles, Users, Zap, Loader2, FileText, Droplet, Wind, CalendarDays
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Thresholds, DEFAULT_THRESHOLDS, calculateAlerts, Alert as VitalAlert, seuilsApi } from '@/lib/thresholds';
import AIRatingStars from '@/components/AIRatingStars';
import PatientParametersChart from '@/components/PatientParametersChart';
import PatientSidebar, { PatientTab } from '@/components/PatientSidebar';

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
    const { showToast } = useToast();
    const router = useRouter();
    const params = useParams();
    const patientId = parseInt(params.id as string);

    const [patient, setPatient] = useState<PatientWithParams | null>(null);
    const [patientHistory, setPatientHistory] = useState<Parametres[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [diagnostic, setDiagnostic] = useState('');
    const [existingDiagnosticId, setExistingDiagnosticId] = useState<number | null>(null);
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
    const [aiServiceUnavailable, setAiServiceUnavailable] = useState(false);
    const [thresholds, setThresholds] = useState<Thresholds>(DEFAULT_THRESHOLDS);

    // Navigation state
    const [activeTab, setActiveTab] = useState<PatientTab>('overview');

    useEffect(() => {
        if (!isAuthenticated || user?.role !== 'medecin') {
            router.push('/login');
            return;
        }
        fetchPatientData();
        fetchThresholds();
    }, [isAuthenticated, user, router, patientId]);

    const fetchThresholds = async () => {
        try {
            const data = await seuilsApi.getSeuils();
            setThresholds(data);
        } catch (e) {
            console.error("Failed to fetch thresholds", e);
        }
    };

    const lockIdRef = useRef<number | null>(null);

    // Unlock on unmount
    useEffect(() => {
        return () => {
            if (lockIdRef.current) {
                parametresLockApi.unlock(lockIdRef.current).catch(console.error);
            }
        };
    }, []);

    const fetchPatientData = async () => {
        try {
            setLoading(true);
            setError(null);

            // Fetch patient (includes latestParams)
            const foundPatient = await patientsApi.getById(patientId);
            if (!foundPatient) {
                router.push('/medecin');
                return;
            }

            // Check for existing diagnostic
            if (foundPatient.latestParams?.id) {
                try {
                    const existingDiag = await diagnosticApi.getByParametresId(foundPatient.latestParams.id);
                    if (existingDiag) {
                        setDiagnostic(existingDiag.contenu || '');
                        setExistingDiagnosticId(existingDiag.id);
                    } else {
                        setDiagnostic('');
                        setExistingDiagnosticId(null);
                    }
                } catch (e) {
                    console.error("Error checking existing diagnostic:", e);
                }
            }

            // Try to lock the patient parameters
            if (foundPatient.latestParams?.id && user?.id) {
                try {
                    await parametresLockApi.lock(foundPatient.latestParams.id, user.id);
                    lockIdRef.current = foundPatient.latestParams.id;
                } catch (err: any) {
                    // Check if locked by another doctor
                    if (foundPatient.latestParams?.id && user?.id) {
                        const status = foundPatient.latestParams.verrouilleParMedecinId != null && foundPatient.latestParams.verrouilleParMedecinId !== user.id;
                        if (status) {
                            const drName = foundPatient.latestParams.verrouilleParMedecinNom || "un autre médecin";
                            setError(`LOCK:${drName}`);
                            setLoading(false);
                            return;
                        }
                    }
                    // Fallback to generic message if status check above didn't catch it
                    setError("Ce dossier est temporairement inaccessible.");
                }
            }

            setPatient(foundPatient);

            // Fetch patient history using identifiantPatient (required by backend)
            try {
                const history = await patientsApi.getHistory(foundPatient.identifiantPatient);
                // Ensure descending order (newest first)
                const sortedHistory = [...history].sort((a, b) => b.id - a.id);
                setPatientHistory(sortedHistory);
            } catch (historyErr) {
                // If history fetch fails, use latestParams if available
                if (foundPatient.latestParams) {
                    setPatientHistory([foundPatient.latestParams]);
                } else {
                    setPatientHistory([]);
                }
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erreur lors du chargement');
        } finally {
            setLoading(false);
        }
    };

    if (!isAuthenticated || user?.role !== 'medecin') {
        return null;
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
                <Navigation />
                <div className="max-w-6xl mx-auto px-4 py-20 text-center">
                    <Loader2 className="w-12 h-12 text-primary-600 animate-spin mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">Chargement des données patient...</p>
                </div>
            </div>
        );
    }

    if (error || !patient) {
        const isLockError = error?.startsWith('LOCK:');
        const lockingDoctor = isLockError ? error?.split(':')[1] : '';

        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
                <Navigation />
                <div className="max-w-xl mx-auto px-4 py-20">
                    {isLockError ? (
                        <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-2xl border border-amber-100 dark:border-amber-900/30 text-center relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-1.5 bg-amber-500"></div>
                            <div className="w-20 h-20 bg-amber-100 dark:bg-amber-900/30 rounded-2xl flex items-center justify-center mx-auto mb-6">
                                <Lock className="w-10 h-10 text-amber-600 dark:text-amber-400" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
                                Dossier en cours de consultation
                            </h2>
                            <p className="text-gray-600 dark:text-gray-400 mb-8 leading-relaxed">
                                Ce dossier patient est actuellement ouvert par <span className="font-bold text-amber-600 dark:text-amber-400">{lockingDoctor}</span>.<br />
                                Pour éviter tout conflit de diagnostic, l'accès est temporairement restreint.
                            </p>
                            <div className="flex flex-col space-y-3">
                                <Link
                                    href="/medecin"
                                    className="w-full py-4 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-900 dark:text-white rounded-2xl font-bold transition-all flex items-center justify-center"
                                >
                                    <ChevronLeft className="w-5 h-5 mr-2" />
                                    Retour au tableau de bord
                                </Link>
                                <button
                                    onClick={() => fetchPatientData()}
                                    className="w-full py-4 bg-primary-600 hover:bg-primary-700 text-white rounded-2xl font-bold transition-all flex items-center justify-center shadow-lg shadow-primary-600/20"
                                >
                                    <Zap className="w-5 h-5 mr-2" />
                                    Réessayer maintenant
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-xl border border-red-100 dark:border-red-900/30 text-center">
                            <div className="w-20 h-20 bg-red-100 dark:bg-red-900/30 rounded-2xl flex items-center justify-center mx-auto mb-6">
                                <AlertTriangle className="w-10 h-10 text-red-600 dark:text-red-400" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                                Une erreur est survenue
                            </h2>
                            <p className="text-red-600 dark:text-red-400 mb-8">{error || 'Patient non trouvé'}</p>
                            <Link
                                href="/medecin"
                                className="inline-flex items-center px-8 py-4 bg-primary-600 text-white rounded-2xl font-bold hover:bg-primary-700 transition-all shadow-lg shadow-primary-600/20"
                            >
                                <ChevronLeft className="w-5 h-5 mr-2" />
                                Retour à la liste
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    const latestParams = patientHistory.find(p => p.id === patientId) || patientHistory[0];
    const recentParams = patientHistory.slice(0, 4);
    const olderParams = patientHistory.slice(4);

    const getVitalAlerts = (params: Parametres) => {
        return calculateAlerts(params, thresholds);
    };

    // Lancer la prédiction IA
    const runAIPrediction = async () => {
        if (!latestParams) {
            console.error('No latest params available');
            return;
        }

        // Validate required fields
        if (!patient.age || !latestParams.poidsPatient || !latestParams.taillePatient || !latestParams.temperature ||
            !latestParams.pressionArterielleSystolique || !latestParams.pressionArterielleDiastolique ||
            !latestParams.frequenceFoetale) {
            console.error('Missing required fields:', {
                age: patient.age,
                poidsPatient: latestParams.poidsPatient,
                taillePatient: latestParams.taillePatient,
                temperature: latestParams.temperature,
                pressionArterielleSystolique: latestParams.pressionArterielleSystolique,
                pressionArterielleDiastolique: latestParams.pressionArterielleDiastolique,
                frequenceFoetale: latestParams.frequenceFoetale
            });
            setShowAIPanel(true);
            setAiPrediction({
                classe: 'Erreur',
                confiance: 0,
                shapValues: [],
                recommandation: 'Données patient incomplètes. Veuillez vérifier que tous les paramètres vitaux sont renseignés.'
            });
            return;
        }

        setLoadingAI(true);
        setShowAIPanel(true);

        try {
            // Call real AI API through Spring Boot backend
            // Use Number() to ensure proper type conversion
            const response = await aiApi.predict({
                agePatient: Number(patient.age),
                poidsPatient: Number(latestParams.poidsPatient),
                taillePatient: Number(latestParams.taillePatient),
                temperature: Number(latestParams.temperature),
                pressionArterielleSystolique: Number(latestParams.pressionArterielleSystolique),
                pressionArterielleDiastolique: Number(latestParams.pressionArterielleDiastolique),
                frequenceFoetale: Number(latestParams.frequenceFoetale),
                glycemie: Number(latestParams.glycemie || 5.0),
                includeExplanation: true
            });

            // Parse class from classePredite (e.g., "Normal", "Pre-eclampsie", etc.)
            const classInfo = DIAGNOSES_CLASSES.find(c =>
                c.label.toLowerCase() === response.classePredite?.toLowerCase()
            ) || DIAGNOSES_CLASSES[0];

            // Parse SHAP values from explicationSHAP if available
            let shapValues: { feature: string; value: number; impact: number }[] = [];
            if (response.explicationSHAP) {
                shapValues = Object.entries(response.explicationSHAP).map(([key, value]) => ({
                    feature: key.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
                    value: typeof value === 'number' ? value : 0,
                    impact: typeof value === 'number' ? value : 0
                })).sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact));
            } else {
                // Fallback with static values
                shapValues = [
                    { feature: 'Âge maternel', value: patient.age, impact: 0 },
                    { feature: 'Poids', value: latestParams.poidsPatient, impact: 0 },
                    { feature: 'Taille', value: latestParams.taillePatient, impact: 0 },
                    { feature: 'Température', value: latestParams.temperature, impact: 0 },
                    { feature: 'PA Systolique', value: latestParams.pressionArterielleSystolique, impact: 0 },
                    { feature: 'PA Diastolique', value: latestParams.pressionArterielleDiastolique, impact: 0 },
                    { feature: 'Fréq. Fœtale', value: latestParams.frequenceFoetale, impact: 0 },
                    { feature: 'Glycémie', value: latestParams.glycemie || 5.0, impact: 0 }
                ];
            }

            setAiPrediction({
                classe: response.classePredite || classInfo.label,
                confiance: (response.scoreConfiance || 0) * 100, // Convert to percentage
                shapValues,
                // Use explicationMedecin from backend as the recommendation
                recommandation: response.explicationMedecin || getRecommandation(classInfo.code)
            });

            // Reset service unavailable flag on success
            setAiServiceUnavailable(false);
        } catch (err) {
            // API call failed - service is unavailable
            console.error('AI API error:', err);

            // Show toast notification for AI service unavailable
            showToast('⚠️ Service IA non disponible. Le diagnostic IA sera disponible ultérieurement.', 'error');

            // Set service unavailable flag - DO NOT set a fake prediction
            setAiServiceUnavailable(true);
            setAiPrediction(null);
        }

        setLoadingAI(false);
    };

    const initiateSendDiagnostic = () => {
        if (!diagnostic.trim()) return;
        setShowConfirmSend(true);
    };

    const confirmSendDiagnostic = async () => {
        setShowConfirmSend(false);
        setSending(true);

        try {
            // Send diagnostic to backend
            if (latestParams && user) {
                if (existingDiagnosticId) {
                    await diagnosticApi.update(existingDiagnosticId, {
                        contenu: diagnostic,
                        medecinId: user.id || 1,
                        parametresId: latestParams.id
                    });
                } else {
                    await diagnosticApi.create({
                        contenu: diagnostic,
                        medecinId: user.id || 1,
                        parametresId: latestParams.id
                    });
                }
            }

            setSending(false);
            setSuccess(true);

            setTimeout(() => {
                router.push('/medecin');
            }, 2000);
        } catch (err) {
            setSending(false);
            showToast('Erreur lors de l\'envoi du diagnostic: ' + (err instanceof Error ? err.message : 'Erreur inconnue'), 'error');
        }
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
                            La consultation a été transmise à l'infirmier référent au :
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
                                onClick={() => {
                                    setActiveTab('diagnostic');
                                    runAIPrediction();
                                }}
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

                {/* Main Layout with Sidebar */}
                <div className="flex gap-6">
                    {/* Sidebar Navigation */}
                    <PatientSidebar
                        activeTab={activeTab}
                        onTabChange={setActiveTab}
                        hasAiPrediction={!!aiPrediction}
                        alertCount={alerts.length}
                    />

                    {/* Center Content - changes based on tab */}
                    <div className="flex-1 min-w-0 space-y-6">
                        {/* OVERVIEW TAB */}
                        {activeTab === 'overview' && latestParams && (
                            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-6">
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                                        Paramètres Actuels (7 mesures IA)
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

                                    {/* Poids & Taille */}
                                    <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl">
                                        <div className="flex items-center space-x-2 mb-2">
                                            <Activity className="w-5 h-5 text-green-600 dark:text-green-400" />
                                            <span className="text-sm text-gray-600 dark:text-gray-400">Poids & Taille</span>
                                        </div>
                                        <div className="flex flex-col">
                                            <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                                {latestParams.poidsPatient.toFixed(1)} <span className="text-sm font-normal text-gray-500">kg</span>
                                            </p>
                                            <p className="text-lg font-semibold text-gray-700 dark:text-gray-300">
                                                {latestParams.taillePatient.toFixed(0)} <span className="text-xs font-normal text-gray-500">cm</span>
                                            </p>
                                        </div>
                                    </div>

                                    {/* Température */}
                                    <div className={`p-4 rounded-xl ${latestParams.temperature > thresholds.temperatureMax || latestParams.temperature < thresholds.temperatureMin
                                        ? 'bg-red-50 dark:bg-red-900/20'
                                        : 'bg-primary-50 dark:bg-primary-900/20'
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
                                    <div className={`p-4 rounded-xl ${latestParams.pressionArterielleSystolique > thresholds.pressionSystoliqueMax || latestParams.pressionArterielleDiastolique > thresholds.pressionDiastoliqueMax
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
                                    <div className={`p-4 rounded-xl ${latestParams.frequenceFoetale < thresholds.frequenceFoetaleMin || latestParams.frequenceFoetale > thresholds.frequenceFoetaleMax
                                        ? 'bg-red-50 dark:bg-red-900/20'
                                        : 'bg-rose-50 dark:bg-rose-900/20'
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

                                    {/* Glycémie */}
                                    <div className={`p-4 rounded-xl ${latestParams.glycemie > thresholds.glycemieMax
                                        ? 'bg-red-50 dark:bg-red-900/20'
                                        : 'bg-cyan-50 dark:bg-cyan-900/20'
                                        }`}>
                                        <div className="flex items-center space-x-2 mb-2">
                                            <Droplet className={`w-5 h-5 ${latestParams.glycemie > 7.0
                                                ? 'text-red-600 dark:text-red-400'
                                                : 'text-cyan-600 dark:text-cyan-400'
                                                }`} />
                                            <span className="text-sm text-gray-600 dark:text-gray-400">Glycémie</span>
                                        </div>
                                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                            {latestParams.glycemie ? latestParams.glycemie.toFixed(1) : '-'} <span className="text-sm font-normal">mmol/L</span>
                                        </p>
                                    </div>

                                    {/* Saturation O₂ */}
                                    <div className={`p-4 rounded-xl ${latestParams.saturationOxygene && latestParams.saturationOxygene < thresholds.saturationOxygeneMin
                                        ? 'bg-red-50 dark:bg-red-900/20'
                                        : 'bg-teal-50 dark:bg-teal-900/20'
                                        }`}>
                                        <div className="flex items-center space-x-2 mb-2">
                                            <Wind className={`w-5 h-5 ${latestParams.saturationOxygene && latestParams.saturationOxygene < 95
                                                ? 'text-red-600 dark:text-red-400'
                                                : 'text-teal-600 dark:text-teal-400'
                                                }`} />
                                            <span className="text-sm text-gray-600 dark:text-gray-400">SpO₂</span>
                                        </div>
                                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                            {latestParams.saturationOxygene ? `${latestParams.saturationOxygene}` : '-'} <span className="text-sm font-normal">%</span>
                                        </p>
                                    </div>

                                    {/* Date dernières règles + DPA */}
                                    <div className="p-4 rounded-xl bg-violet-50 dark:bg-violet-900/20 col-span-2">
                                        <div className="flex items-center space-x-2 mb-2">
                                            <CalendarDays className="w-5 h-5 text-violet-600 dark:text-violet-400" />
                                            <span className="text-sm text-gray-600 dark:text-gray-400">Dates Obstétricales</span>
                                        </div>
                                        {latestParams.dateDernieresRegles ? (
                                            <div className="grid grid-cols-2 gap-3">
                                                <div>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">DDR (Dernières règles)</p>
                                                    <p className="text-lg font-bold text-gray-900 dark:text-white">
                                                        {format(new Date(latestParams.dateDernieresRegles), 'dd MMM yyyy', { locale: fr })}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">DPA (Accouchement prévu)</p>
                                                    <p className="text-lg font-bold text-violet-700 dark:text-violet-300">
                                                        {format(new Date(new Date(latestParams.dateDernieresRegles).getTime() + 280 * 24 * 60 * 60 * 1000), 'dd MMM yyyy', { locale: fr })}
                                                    </p>
                                                    {(() => {
                                                        const dpa = new Date(new Date(latestParams.dateDernieresRegles).getTime() + 280 * 24 * 60 * 60 * 1000);
                                                        const today = new Date();
                                                        const diff = Math.ceil((dpa.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                                                        if (diff > 0) {
                                                            return <p className="text-xs mt-1 text-violet-600 dark:text-violet-400">dans {diff} jours</p>;
                                                        } else if (diff === 0) {
                                                            return <p className="text-xs mt-1 text-red-600 dark:text-red-400 font-bold">Aujourd&apos;hui !</p>;
                                                        } else {
                                                            return <p className="text-xs mt-1 text-red-600 dark:text-red-400">Dépassé de {Math.abs(diff)} jours</p>;
                                                        }
                                                    })()}
                                                </div>
                                            </div>
                                        ) : (
                                            <p className="text-2xl font-bold text-gray-900 dark:text-white">-</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}


                        {/* DIAGNOSTIC TAB - AI Panel + Form */}
                        {activeTab === 'diagnostic' && (
                            <div className="space-y-6">
                                {/* AI Service Unavailable Message */}
                                {aiServiceUnavailable && (
                                    <div className="bg-orange-50 dark:bg-orange-900/20 rounded-2xl shadow-lg border border-orange-200 dark:border-orange-800/30 p-8 text-center">
                                        <div className="w-20 h-20 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <AlertTriangle className="w-10 h-10 text-orange-600 dark:text-orange-400" />
                                        </div>
                                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Service IA Temporairement Indisponible</h3>
                                        <p className="text-gray-600 dark:text-gray-400 mb-4">
                                            Le service d'intelligence artificielle n'est pas accessible actuellement.
                                        </p>
                                        <p className="text-sm text-orange-700 dark:text-orange-300 bg-orange-100 dark:bg-orange-900/40 rounded-lg p-3 mb-6">
                                            Le diagnostic IA sera disponible ultérieurement. Vous pouvez continuer à rédiger votre diagnostic manuellement.
                                        </p>
                                        <button
                                            onClick={() => {
                                                setAiServiceUnavailable(false);
                                                runAIPrediction();
                                            }}
                                            disabled={loadingAI}
                                            className="inline-flex items-center space-x-2 px-6 py-3 bg-orange-600 text-white font-semibold rounded-xl shadow-lg hover:bg-orange-700 transition-all disabled:opacity-50"
                                        >
                                            {loadingAI ? (
                                                <Loader2 className="w-5 h-5 animate-spin" />
                                            ) : (
                                                <Brain className="w-5 h-5" />
                                            )}
                                            <span>Réessayer l'analyse IA</span>
                                        </button>
                                    </div>
                                )}

                                {/* AI Trigger Button if no prediction yet and service is available */}
                                {!aiPrediction && !aiServiceUnavailable && (
                                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-8 text-center">
                                        <Brain className="w-16 h-16 text-purple-400 mx-auto mb-4" />
                                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Diagnostic IA</h3>
                                        <p className="text-gray-600 dark:text-gray-400 mb-6">Lancez une analyse intelligente des paramètres du patient</p>
                                        <button
                                            onClick={runAIPrediction}
                                            disabled={loadingAI}
                                            className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all hover:scale-105 disabled:opacity-50"
                                        >
                                            {loadingAI ? (
                                                <Loader2 className="w-5 h-5 animate-spin" />
                                            ) : (
                                                <Brain className="w-5 h-5" />
                                            )}
                                            <span>Lancer l'analyse IA</span>
                                        </button>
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
                                                                {aiPrediction.confiance.toFixed(2)}%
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
                                                            <p className={`font-semibold mb-2 ${classInfo?.color === 'green' ? 'text-green-800 dark:text-green-300' :
                                                                classInfo?.color === 'red' ? 'text-red-800 dark:text-red-300' :
                                                                    'text-orange-800 dark:text-orange-300'
                                                                }`}>Recommandation IA</p>
                                                            <div className={`text-sm leading-relaxed space-y-2 ${classInfo?.color === 'green' ? 'text-green-700 dark:text-green-400' :
                                                                classInfo?.color === 'red' ? 'text-red-700 dark:text-red-400' :
                                                                    'text-orange-700 dark:text-orange-400'
                                                                }`}>
                                                                {/* Parse markdown-like formatting from AI response */}
                                                                {aiPrediction.recommandation.split('\n').map((line, idx) => {
                                                                    // Remove ** markers and make text readable
                                                                    const cleanLine = line
                                                                        .replace(/\*\*([^*]+)\*\*/g, '$1') // Remove bold markers
                                                                        .replace(/\*([^*]+)\*/g, '$1') // Remove italic markers
                                                                        .replace(/^##\s*/, '') // Remove ## headers
                                                                        .replace(/^\*\s*/, '• '); // Replace * bullets with proper bullet

                                                                    // Check if it's a header-like line
                                                                    const isHeader = line.startsWith('**') && line.includes(':');
                                                                    const isBullet = cleanLine.startsWith('•');

                                                                    if (!cleanLine.trim()) return null;

                                                                    return (
                                                                        <p key={idx} className={`${isHeader ? 'font-semibold mt-2' : ''} ${isBullet ? 'ml-2' : ''}`}>
                                                                            {cleanLine}
                                                                        </p>
                                                                    );
                                                                })}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Use AI Suggestion Button */}
                                                <button
                                                    onClick={() => setDiagnostic(prev => prev + (prev ? '\n\n' : '') + `[IA - ${aiPrediction.classe} (${aiPrediction.confiance.toFixed(2)}%)]\n${aiPrediction.recommandation.replace(/\*\*/g, '')}`)}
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
                                                            // Send rating to backend to improve AI model
                                                            try {
                                                                await feedbackIAApi.create({
                                                                    agePatient: patient.age,
                                                                    poidsPatient: latestParams?.poidsPatient || 0,
                                                                    taillePatient: latestParams?.taillePatient || 0,
                                                                    temperature: latestParams?.temperature || 0,
                                                                    pressionSystolique: latestParams?.pressionArterielleSystolique || 0,
                                                                    pressionDiastolique: latestParams?.pressionArterielleDiastolique || 0,
                                                                    frequenceFoetale: latestParams?.frequenceFoetale || 0,
                                                                    glycemie: latestParams?.glycemie,
                                                                    classePredite: aiPrediction.classe,
                                                                    scoreConfiance: aiPrediction.confiance / 100, // Convert back to 0-1
                                                                    explicationMedecin: aiPrediction.recommandation,
                                                                    noteMedecin: rating,
                                                                    medecinId: user?.id || 0,
                                                                    parametresId: latestParams?.id
                                                                });
                                                                console.log('AI feedback saved successfully');
                                                            } catch (err) {
                                                                console.error('Failed to save AI feedback:', err);
                                                            }
                                                        }}
                                                        size="md"
                                                    />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Diagnostic Form Section */}
                                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-6">
                                    <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                                        <Send className="w-5 h-5 text-primary-600" />
                                        {existingDiagnosticId ? "Modifier le Diagnostic" : "Rédiger & Envoyer le Diagnostic"}
                                    </h2>

                                    <textarea
                                        value={diagnostic}
                                        onChange={(e) => setDiagnostic(e.target.value)}
                                        placeholder="Saisissez votre diagnostic et vos recommandations..."
                                        className="w-full h-48 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-none"
                                    />

                                    <div className="flex items-center justify-between mt-3 mb-4">
                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                            {(diagnostic || '').length} caractères
                                        </p>
                                        <p className="text-xs text-gray-400 dark:text-gray-500">
                                            Recommandé: 160-320 pour SMS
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
                                                <span>{existingDiagnosticId ? "Mettre à jour le Diagnostic" : "Transmettre à l'Infirmier"}</span>
                                            </>
                                        )}
                                    </button>

                                    <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                                        <p className="text-sm text-blue-700 dark:text-blue-400">
                                            📱 SMS vers l'Infirmier <strong>{patient.telephone}</strong>
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* CHARTS TAB */}
                        {activeTab === 'charts' && patientHistory.length > 0 && (
                            <PatientParametersChart
                                parametres={patientHistory}
                                patientAge={patient.age}
                            />
                        )}

                        {/* HISTORY TAB */}
                        {activeTab === 'history' && (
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
                                                <th className="pb-3 font-semibold">Poids (kg)</th>
                                                <th className="pb-3 font-semibold">Taille (cm)</th>
                                                <th className="pb-3 font-semibold">TA</th>
                                                <th className="pb-3 font-semibold">FCF</th>
                                                <th className="pb-3 font-semibold">Glycémie</th>
                                                <th className="pb-3 font-semibold">SpO₂</th>
                                                <th className="pb-3 font-semibold">DDR</th>
                                                <th className="pb-3 font-semibold">Diagnostic</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                            {[...patientHistory].sort((a, b) => new Date(b.dateMesure).getTime() - new Date(a.dateMesure).getTime()).slice(0, 5).map((p) => {
                                                const alerts = calculateAlerts(p, thresholds); // Assuming 'thresholds' is available in scope
                                                const hasAlert = (field: string) => alerts.some(a => a.field === field);
                                                const isCritical = (field: string) => alerts.some(a => a.field === field && a.type === 'danger');

                                                return (
                                                    <tr key={p.id} className={p.id === latestParams?.id ? 'bg-primary-50 dark:bg-primary-900/10' : ''}>
                                                        <td className="py-3 text-sm text-gray-600 dark:text-gray-400">
                                                            {format(new Date(p.dateMesure), 'dd/MM/yy', { locale: fr })}
                                                            {p.id === latestParams?.id && <span className="ml-2 text-xs text-primary-600 dark:text-primary-400">(actuel)</span>}
                                                        </td>
                                                        <td className={`py-3 text-sm font-medium ${hasAlert('temperature')
                                                            ? (isCritical('temperature') ? 'text-red-600 dark:text-red-400' : 'text-orange-500 dark:text-orange-400')
                                                            : 'text-gray-900 dark:text-white'
                                                            }`}>{p.temperature.toFixed(1)}</td>
                                                        <td className="py-3 text-sm text-gray-900 dark:text-white">{p.poidsPatient.toFixed(1)}</td>
                                                        <td className="py-3 text-sm text-gray-900 dark:text-white">{p.taillePatient.toFixed(0)}</td>
                                                        <td className={`py-3 text-sm font-medium ${hasAlert('pressionArterielleSystolique') || hasAlert('pressionArterielleDiastolique')
                                                            ? 'text-red-600 dark:text-red-400'
                                                            : 'text-gray-900 dark:text-white'
                                                            }`}>{p.pressionArterielleSystolique}/{p.pressionArterielleDiastolique}</td>
                                                        <td className={`py-3 text-sm font-medium ${hasAlert('frequenceFoetale')
                                                            ? (isCritical('frequenceFoetale') ? 'text-red-600 dark:text-red-400' : 'text-orange-500 dark:text-orange-400')
                                                            : 'text-gray-900 dark:text-white'
                                                            }`}>{p.frequenceFoetale}</td>
                                                        <td className={`py-3 text-sm font-medium ${hasAlert('glycemie')
                                                            ? (isCritical('glycemie') ? 'text-red-600 dark:text-red-400' : 'text-orange-500 dark:text-orange-400')
                                                            : 'text-gray-900 dark:text-white'
                                                            }`}>{p.glycemie?.toFixed(1) || '-'}</td>
                                                        <td className={`py-3 text-sm font-medium ${hasAlert('saturationOxygene')
                                                            ? (isCritical('saturationOxygene') ? 'text-red-600 dark:text-red-400' : 'text-orange-500 dark:text-orange-400')
                                                            : 'text-gray-900 dark:text-white'
                                                            }`}>{p.saturationOxygene ? `${p.saturationOxygene}%` : '-'}</td>
                                                        <td className="py-3 text-sm text-gray-600 dark:text-gray-400">
                                                            {p.dateDernieresRegles
                                                                ? format(new Date(p.dateDernieresRegles), 'dd/MM/yy', { locale: fr })
                                                                : '-'}
                                                        </td>
                                                        <td className="py-3 text-sm">
                                                            {p.diagnostic ? (
                                                                <button
                                                                    onClick={() => setSelectedDiagnostic(p.diagnostic!)}
                                                                    className="flex items-center text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300 transition-colors"
                                                                    title={`Diagnostic par ${p.diagnostic.medecinNom || 'médecin'}`}
                                                                >
                                                                    <FileText className="w-4 h-4 mr-1" />
                                                                    <span className="hidden md:inline">Voir</span>
                                                                </button>
                                                            ) : p.statut === 'archive' ? (
                                                                <span className="text-gray-400 text-xs italic">Archivé (obsolète)</span>
                                                            ) : (
                                                                <span className="text-orange-500 text-xs font-medium">En attente</span>
                                                            )}
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                    </div>


                </div>
            </div>

            {/* Full History Modal */}
            {
                showFullHistory && (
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
                                            <th className="pb-3 font-semibold">Taille</th>
                                            <th className="pb-3 font-semibold">Sys.</th>
                                            <th className="pb-3 font-semibold">Dia.</th>
                                            <th className="pb-3 font-semibold">FCF</th>
                                            <th className="pb-3 font-semibold">Glyc.</th>
                                            <th className="pb-3 font-semibold">SpO₂</th>
                                            <th className="pb-3 font-semibold">DDR</th>
                                            <th className="pb-3 font-semibold">Diagnostic</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                        {[...patientHistory].sort((a, b) => new Date(b.dateMesure).getTime() - new Date(a.dateMesure).getTime()).map((p) => {
                                            const alerts = calculateAlerts(p, thresholds);
                                            const hasAlert = (field: string) => alerts.some(a => a.field === field);
                                            const isCritical = (field: string) => alerts.some(a => a.field === field && a.type === 'danger');

                                            return (
                                                <tr key={p.id} className={p.id === patientId ? 'bg-primary-50 dark:bg-primary-900/10' : ''}>
                                                    <td className="py-3 text-sm text-gray-600 dark:text-gray-400">
                                                        {format(new Date(p.dateMesure), 'dd/MM/yyyy HH:mm', { locale: fr })}
                                                    </td>
                                                    <td className="py-3 text-sm text-gray-900 dark:text-white">{p.semaineGrossesse || '-'}</td>
                                                    <td className={`py-3 text-sm font-medium ${hasAlert('temperature')
                                                        ? (isCritical('temperature') ? 'text-red-600 dark:text-red-400' : 'text-orange-500 dark:text-orange-400')
                                                        : 'text-gray-900 dark:text-white'
                                                        }`}>{p.temperature.toFixed(1)}°C</td>
                                                    <td className="py-3 text-sm text-gray-900 dark:text-white">{p.poidsPatient.toFixed(1)} kg</td>
                                                    <td className="py-3 text-sm text-gray-900 dark:text-white">{p.taillePatient.toFixed(0)} cm</td>
                                                    <td className={`py-3 text-sm font-medium ${hasAlert('pressionArterielleSystolique')
                                                        ? 'text-red-600 dark:text-red-400'
                                                        : 'text-gray-900 dark:text-white'
                                                        }`}>{p.pressionArterielleSystolique}</td>
                                                    <td className={`py-3 text-sm font-medium ${hasAlert('pressionArterielleDiastolique')
                                                        ? 'text-red-600 dark:text-red-400'
                                                        : 'text-gray-900 dark:text-white'
                                                        }`}>{p.pressionArterielleDiastolique}</td>
                                                    <td className={`py-3 text-sm font-medium ${hasAlert('frequenceFoetale')
                                                        ? (isCritical('frequenceFoetale') ? 'text-red-600 dark:text-red-400' : 'text-orange-500 dark:text-orange-400')
                                                        : 'text-gray-900 dark:text-white'
                                                        }`}>{p.frequenceFoetale} bpm</td>
                                                    <td className={`py-3 text-sm font-medium ${hasAlert('glycemie')
                                                        ? (isCritical('glycemie') ? 'text-red-600 dark:text-red-400' : 'text-orange-500 dark:text-orange-400')
                                                        : 'text-gray-900 dark:text-white'
                                                        }`}>{p.glycemie?.toFixed(1) || '-'}</td>
                                                    <td className={`py-3 text-sm font-medium ${hasAlert('saturationOxygene')
                                                        ? (isCritical('saturationOxygene') ? 'text-red-600 dark:text-red-400' : 'text-orange-500 dark:text-orange-400')
                                                        : 'text-gray-900 dark:text-white'
                                                        }`}>{p.saturationOxygene ? `${p.saturationOxygene}%` : '-'}</td>
                                                    <td className="py-3 text-sm text-gray-600 dark:text-gray-400">
                                                        {p.dateDernieresRegles
                                                            ? format(new Date(p.dateDernieresRegles), 'dd/MM/yy', { locale: fr })
                                                            : '-'}
                                                    </td>
                                                    <td className="py-3 text-sm">
                                                        {p.diagnostic ? (
                                                            <button
                                                                onClick={() => setSelectedDiagnostic(p.diagnostic!)}
                                                                className="p-1 text-green-600 hover:bg-green-50 rounded dark:text-green-400 dark:hover:bg-green-900/20 transition-colors"
                                                                title={`Par Dr. ${p.diagnostic.medecinNom || 'médecin'}`}
                                                            >
                                                                <FileText className="w-4 h-4" />
                                                            </button>
                                                        ) : p.statut === 'archive' ? (
                                                            <span className="text-gray-400 text-xs italic">Archivé</span>
                                                        ) : (
                                                            <span className="text-orange-500 text-xs font-medium">En attente</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )
            }

            {/* Confirmation Modal for Sending */}
            {
                showConfirmSend && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[70] p-4">
                        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md animate-in fade-in zoom-in duration-200 p-6">
                            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Send className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                            </div>
                            <h3 className="text-xl font-bold text-center text-gray-900 dark:text-white mb-2">Confirmer l'envoi ?</h3>
                            <p className="text-center text-gray-500 dark:text-gray-400 mb-6">
                                Le diagnostic sera transmis à l'infirmier local par SMS et enregistré définitivement. Cette action est irréversible.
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
                )
            }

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
