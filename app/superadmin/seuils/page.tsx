'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { SuperAdminSidebar } from '@/components/SuperAdminSidebar';
import { useToast } from '@/lib/ToastContext';
import { seuilsApi, Thresholds } from '@/lib/thresholds';
import {
    Thermometer,
    Heart,
    Activity,
    Save,
    RefreshCcw,
    AlertTriangle,
    Settings,
    Info,
    Loader2,
    Droplet,
    Wind,
    X
} from 'lucide-react';

export default function SeuilsPage() {
    const { user, isAuthenticated } = useAuth();
    const router = useRouter();
    const { showToast } = useToast();
    const [thresholds, setThresholds] = useState<Thresholds | null>(null);
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [showResetModal, setShowResetModal] = useState(false);

    useEffect(() => {
        if (!isAuthenticated || user?.role !== 'SUPER_ADMIN') {
            router.push('/login');
            return;
        }
        fetchSeuils();
    }, [isAuthenticated, user, router]);

    const fetchSeuils = async () => {
        try {
            setLoading(true);
            const data = await seuilsApi.getSeuils();
            setThresholds(data);
        } catch (err) {
            showToast('Erreur lors du chargement des seuils', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!thresholds) return;
        try {
            setIsSaving(true);
            const updated = await seuilsApi.updateSeuils(thresholds);
            setThresholds(updated);
            showToast('Seuils mis à jour avec succès', 'success');
        } catch (err) {
            showToast('Erreur lors de la sauvegarde des seuils', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    const handleReset = () => {
        setShowResetModal(true);
    };

    const confirmReset = async () => {
        try {
            setShowResetModal(false);
            setIsSaving(true);
            const defaults = await seuilsApi.resetSeuils();
            setThresholds(defaults);
            showToast('Valeurs réinitialisées avec succès', 'success');
        } catch (err) {
            showToast('Erreur lors de la réinitialisation', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    if (!isAuthenticated || user?.role !== 'SUPER_ADMIN') {
        return null;
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
                <SuperAdminSidebar />
                <main className="ml-64 p-8 flex items-center justify-center">
                    <div className="flex flex-col items-center space-y-4">
                        <Loader2 className="w-12 h-12 text-primary-600 animate-spin" />
                        <p className="text-gray-600 dark:text-gray-400">Chargement des seuils...</p>
                    </div>
                </main>
            </div>
        );
    }

    if (!thresholds) {
        return null;
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <SuperAdminSidebar />

            <main className="ml-64 p-8">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                            <Settings className="w-8 h-8 text-primary-600" />
                            Seuils de Maintenance
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Configurez les limites déclenchant l&apos;état &quot;Maint. Requise&quot; des dispositifs
                        </p>
                    </div>
                    <div className="flex space-x-3">
                        <button
                            onClick={handleReset}
                            disabled={isSaving}
                            className="flex items-center space-x-2 px-4 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors disabled:opacity-50"
                        >
                            <RefreshCcw className="w-4 h-4" />
                            <span>Réinitialiser</span>
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={isSaving}
                            className="flex items-center space-x-2 px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors shadow-lg disabled:opacity-50"
                        >
                            {isSaving ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <Save className="w-5 h-5" />
                            )}
                            <span>{isSaving ? 'Enregistrement...' : 'Enregistrer les seuils'}</span>
                        </button>
                    </div>
                </div>

                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-2xl p-6 mb-8 flex items-start space-x-4">
                    <Info className="w-6 h-6 text-blue-600 dark:text-blue-400 mt-0.5" />
                    <div>
                        <h3 className="font-bold text-blue-900 dark:text-blue-300">Comment ça marche ?</h3>
                        <p className="text-blue-800 dark:text-blue-400/80 text-sm mt-1">
                            Lorsqu&apos;une mesure transmise par un dispositif dépasse l&apos;un de ces seuils (trop haute ou trop basse),
                            le dispositif est automatiquement basculé en statut <span className="font-bold">&quot;Maint. Requise&quot;</span> pour alerter l&apos;équipe technique.
                            Les seuils sont stockés de manière centralisée sur le serveur et appliqués à tous les utilisateurs.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {/* Température */}
                    <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-xl border border-gray-100 dark:border-gray-700 transition-all hover:shadow-2xl group">
                        <div className="flex items-center space-x-4 mb-6">
                            <div className="w-14 h-14 bg-red-100 dark:bg-red-900/30 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                <Thermometer className="w-7 h-7 text-red-600 dark:text-red-400" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Température</h3>
                        </div>
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-2 underline decoration-red-500/30">Seuil Minimal (°C)</label>
                                <input
                                    type="number"
                                    step="0.1"
                                    value={thresholds.temperatureMin}
                                    onChange={(e) => setThresholds({ ...thresholds, temperatureMin: parseFloat(e.target.value) })}
                                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-red-500 outline-none text-gray-900 dark:text-white font-mono text-lg"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-2 underline decoration-red-500/30">Seuil Maximal (°C)</label>
                                <input
                                    type="number"
                                    step="0.1"
                                    value={thresholds.temperatureMax}
                                    onChange={(e) => setThresholds({ ...thresholds, temperatureMax: parseFloat(e.target.value) })}
                                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-red-500 outline-none text-gray-900 dark:text-white font-mono text-lg"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Fréquence Foetale */}
                    <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-xl border border-gray-100 dark:border-gray-700 transition-all hover:shadow-2xl group">
                        <div className="flex items-center space-x-4 mb-6">
                            <div className="w-14 h-14 bg-pink-100 dark:bg-pink-900/30 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                <Heart className="w-7 h-7 text-pink-600 dark:text-pink-400" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Rythme Fœtal</h3>
                        </div>
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-2 underline decoration-pink-500/30">Seuil Minimal (bpm)</label>
                                <input
                                    type="number"
                                    value={thresholds.frequenceFoetaleMin}
                                    onChange={(e) => setThresholds({ ...thresholds, frequenceFoetaleMin: parseInt(e.target.value) })}
                                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none text-gray-900 dark:text-white font-mono text-lg"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-2 underline decoration-pink-500/30">Seuil Maximal (bpm)</label>
                                <input
                                    type="number"
                                    value={thresholds.frequenceFoetaleMax}
                                    onChange={(e) => setThresholds({ ...thresholds, frequenceFoetaleMax: parseInt(e.target.value) })}
                                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none text-gray-900 dark:text-white font-mono text-lg"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Fréquence Cardiaque Mère */}
                    <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-xl border border-gray-100 dark:border-gray-700 transition-all hover:shadow-2xl group">
                        <div className="flex items-center space-x-4 mb-6">
                            <div className="w-14 h-14 bg-rose-100 dark:bg-rose-900/30 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                <Activity className="w-7 h-7 text-rose-600 dark:text-rose-400" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Fréq. Maternelle</h3>
                        </div>
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-2 underline decoration-rose-500/30">Seuil Minimal (bpm)</label>
                                <input
                                    type="number"
                                    value={thresholds.frequenceCardiaqueMereMin}
                                    onChange={(e) => setThresholds({ ...thresholds, frequenceCardiaqueMereMin: parseInt(e.target.value) })}
                                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none text-gray-900 dark:text-white font-mono text-lg"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-2 underline decoration-rose-500/30">Seuil Maximal (bpm)</label>
                                <input
                                    type="number"
                                    value={thresholds.frequenceCardiaqueMereMax}
                                    onChange={(e) => setThresholds({ ...thresholds, frequenceCardiaqueMereMax: parseInt(e.target.value) })}
                                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none text-gray-900 dark:text-white font-mono text-lg"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Tension Artérielle */}
                    <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-xl border border-gray-100 dark:border-gray-700 transition-all hover:shadow-2xl group">
                        <div className="flex items-center space-x-4 mb-6">
                            <div className="w-14 h-14 bg-orange-100 dark:bg-orange-900/30 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                <Activity className="w-7 h-7 text-orange-600 dark:text-orange-400" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Pression Artér.</h3>
                        </div>
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-2 underline decoration-orange-500/30">Systolique Max (mmHg)</label>
                                <input
                                    type="number"
                                    value={thresholds.pressionSystoliqueMax}
                                    onChange={(e) => setThresholds({ ...thresholds, pressionSystoliqueMax: parseInt(e.target.value) })}
                                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none text-gray-900 dark:text-white font-mono text-lg"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-2 underline decoration-orange-500/30">Diastolique Max (mmHg)</label>
                                <input
                                    type="number"
                                    value={thresholds.pressionDiastoliqueMax}
                                    onChange={(e) => setThresholds({ ...thresholds, pressionDiastoliqueMax: parseInt(e.target.value) })}
                                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none text-gray-900 dark:text-white font-mono text-lg"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Glycémie */}
                    <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-xl border border-gray-100 dark:border-gray-700 transition-all hover:shadow-2xl group">
                        <div className="flex items-center space-x-4 mb-6">
                            <div className="w-14 h-14 bg-purple-100 dark:bg-purple-900/30 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                <Droplet className="w-7 h-7 text-purple-600 dark:text-purple-400" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Glycémie</h3>
                        </div>
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-2 underline decoration-purple-500/30">Seuil Maximal (mmol/L)</label>
                                <input
                                    type="number"
                                    step="0.1"
                                    value={thresholds.glycemieMax}
                                    onChange={(e) => setThresholds({ ...thresholds, glycemieMax: parseFloat(e.target.value) })}
                                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none text-gray-900 dark:text-white font-mono text-lg"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Saturation en Oxygène */}
                    <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-xl border border-gray-100 dark:border-gray-700 transition-all hover:shadow-2xl group">
                        <div className="flex items-center space-x-4 mb-6">
                            <div className="w-14 h-14 bg-cyan-100 dark:bg-cyan-900/30 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                <Wind className="w-7 h-7 text-cyan-600 dark:text-cyan-400" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Saturation O₂</h3>
                        </div>
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-2 underline decoration-cyan-500/30">Seuil Minimal (%)</label>
                                <input
                                    type="number"
                                    value={thresholds.saturationOxygeneMin}
                                    onChange={(e) => setThresholds({ ...thresholds, saturationOxygeneMin: parseInt(e.target.value) })}
                                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-cyan-500 outline-none text-gray-900 dark:text-white font-mono text-lg"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-12 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-3xl p-8">
                    <div className="flex items-center space-x-4 mb-4">
                        <AlertTriangle className="w-8 h-8 text-yellow-600 dark:text-yellow-400" />
                        <h2 className="text-xl font-bold text-yellow-900 dark:text-yellow-300">Attention</h2>
                    </div>
                    <p className="text-yellow-800 dark:text-yellow-400/80">
                        La modification de ces seuils affecte immédiatement l&apos;analyse automatique de tous les dispositifs en service.
                        Des seuils trop stricts pourraient générer une surcharge d&apos;alertes de maintenance non justifiées,
                        tandis que des seuils trop larges pourraient masquer des pannes réelles.
                    </p>
                </div>
            </main>

            {/* Modal Confirmation Réinitialisation */}
            {showResetModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-6 text-center border-b border-gray-100 dark:border-gray-700">
                            <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4 scale-110">
                                <RefreshCcw className="w-8 h-8 text-red-600 dark:text-red-400" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Réinitialiser les seuils ?</h3>
                            <p className="text-gray-500 dark:text-gray-400 text-sm">
                                Êtes-vous sûr de vouloir réinitialiser tous les seuils aux valeurs d'usine ?
                                <span className="block mt-2 font-semibold text-red-600 dark:text-red-400">Cette action écrasera vos réglages actuels.</span>
                            </p>
                        </div>
                        <div className="p-4 bg-gray-50 dark:bg-gray-900/50 flex flex-col space-y-2">
                            <button
                                onClick={confirmReset}
                                className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-red-500/20 flex items-center justify-center gap-2"
                            >
                                <RefreshCcw className="w-4 h-4" />
                                Confirmer la réinitialisation
                            </button>
                            <button
                                onClick={() => setShowResetModal(false)}
                                className="w-full py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium hover:bg-gray-100 dark:hover:bg-gray-700 transition-all"
                            >
                                Annuler
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
