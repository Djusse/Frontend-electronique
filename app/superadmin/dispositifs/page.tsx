'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { SuperAdminSidebar } from '@/components/SuperAdminSidebar';
import { useToast } from '@/lib/ToastContext';
import { Dispositif, Infirmier } from '@/lib/mockData';
import { dispositifsApi, infirmiersApi, medecinsApi } from '@/lib/adminApi';
import { parametresApi } from '@/lib/medecinApi';
import { seuilsApi } from '@/lib/thresholds';
import {
    Plus, X, Save, Search, Activity, MapPin, Phone,
    Calendar, Wifi, WifiOff, Wrench, Trash2, Cpu, User, Loader2, Clock, CheckCircle, Pencil, RefreshCw, AlertTriangle, Play
} from 'lucide-react';

export default function DispositifsPage() {
    const { user, isAuthenticated } = useAuth();
    const { showToast } = useToast();
    const router = useRouter();
    const searchParams = useSearchParams();
    const createParam = searchParams.get('create');
    const [dispositifs, setDispositifs] = useState<Dispositif[]>([]);
    const [infirmiers, setInfirmiers] = useState<Infirmier[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [selectedDispositif, setSelectedDispositif] = useState<Dispositif | null>(null);
    const [saving, setSaving] = useState(false);
    const [showCreateInfirmier, setShowCreateInfirmier] = useState(false);
    const [showActivateModal, setShowActivateModal] = useState(false);
    const [activationInfirmierId, setActivationInfirmierId] = useState('');
    const [deviceToActivate, setDeviceToActivate] = useState<Dispositif | null>(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteId, setDeleteId] = useState<number | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
    const [fieldHints, setFieldHints] = useState<Record<string, string>>({});
    const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);
    const [deviceToMaintenance, setDeviceToMaintenance] = useState<Dispositif | null>(null);

    // Attribution state
    const [showAttribuerModal, setShowAttribuerModal] = useState(false);
    const [attribuerAdminId, setAttribuerAdminId] = useState<string>('');
    const [administrateurs, setAdministrateurs] = useState<any[]>([]);

    const [statusFilter, setStatusFilter] = useState('all');
    const [adminFilter, setAdminFilter] = useState('all');

    const [newInfirmier, setNewInfirmier] = useState({
        nom: '',
        prenom: '',
        telephone1: '',
        telephone2: '',
        zoneAffectation: ''
    });
    const [creatingInfirmier, setCreatingInfirmier] = useState(false);

    const [newDispositif, setNewDispositif] = useState({
        devEUI: '',
        appEUI: '0000000000000000',
        appKey: '',
        nomCentreDeSante: 'Non défini',
        localisation: 'Non défini'
    });

    const generateDevEUI = () => {
        const chars = '0123456789ABCDEF';
        let result = '';
        for (let i = 0; i < 16; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    };

    const generateAppKey = () => {
        const chars = '0123456789ABCDEF';
        let result = '';
        for (let i = 0; i < 32; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    };

    const hexRegex = /^[0-9A-Fa-f]*$/;

    const validateLoRaField = (field: 'devEUI' | 'appEUI' | 'appKey', value: string): { error: string, hint: string } => {
        const expectedLength = field === 'appKey' ? 32 : 16;
        const label = field === 'devEUI' ? 'DevEUI' : field === 'appEUI' ? 'AppEUI' : 'AppKey';
        if (!value) return { error: '', hint: '' };
        if (!hexRegex.test(value)) return { error: `${label} : caractères hexadécimaux uniquement (0-9, A-F)`, hint: '' };
        if (value.length > expectedLength) return { error: `${label} : ${expectedLength} caractères max (actuellement ${value.length})`, hint: '' };
        if (value.length > 0 && value.length < expectedLength) return { error: '', hint: `${value.length}/${expectedLength} caractères` };
        return { error: '', hint: '' };
    };

    const validateInfirmierField = (field: string, value: string): string => {
        if (field === 'inf_tel' && value && !value.startsWith('+237')) return 'Doit commencer par +237';
        return '';
    };

    const [showEditModal, setShowEditModal] = useState(false);
    const [editFormData, setEditFormData] = useState({
        devEUI: '',
        appEUI: '',
        appKey: '',
        infirmierId: '',
        nomCentreDeSante: '',
        localisation: '',
        contact: ''
    });

    useEffect(() => {
        if (!isAuthenticated || (user?.role !== 'ADMIN' && user?.role !== 'SUPER_ADMIN')) {
            router.push('/login');
            return;
        }
        fetchData();
    }, [isAuthenticated, user, router]);

    useEffect(() => {
        if (createParam === 'true' && !loading) {
            setShowAddModal(true);
        }
    }, [createParam, loading]);

    const fetchData = async () => {
        try {
            setLoading(true);
            setError(null);
            const adminId = user?.role === 'ADMIN' ? (typeof user.id === 'string' ? parseInt(user.id) : user.id) : undefined;

            const promises: any[] = [
                dispositifsApi.getAll(adminId),
                infirmiersApi.getAll(adminId)
            ];

            if (user?.role === 'SUPER_ADMIN') {
                const { adminManagementApi } = await import('@/lib/adminApi');
                promises.push(adminManagementApi.getAll());
            }

            const results = await Promise.all(promises);
            setDispositifs(results[0]);
            setInfirmiers(results[1]);
            if (user?.role === 'SUPER_ADMIN' && results[2]) {
                setAdministrateurs(results[2].filter((a: any) => a.role === 'ADMIN'));
            }

            // Automatic health check for active devices
            if (results[0]) {
                checkDevicesHealth(results[0]);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erreur lors du chargement');
        } finally {
            setLoading(false);
        }
    };

    const checkDevicesHealth = async (devices: Dispositif[]) => {
        const t = await seuilsApi.getSeuils();
        const isAberrant = (p: any) => {
            return (
                p.temperature > t.temperatureMax ||
                p.temperature < t.temperatureMin ||
                p.frequenceFoetale < t.frequenceFoetaleMin ||
                p.frequenceFoetale > t.frequenceFoetaleMax ||
                p.pressionArterielleSystolique > t.pressionSystoliqueMax ||
                p.pressionArterielleDiastolique > t.pressionDiastoliqueMax ||
                (p.glycemie && p.glycemie > t.glycemieMax) ||
                (p.saturationOxygene && p.saturationOxygene < t.saturationOxygeneMin)
            );
        };

        const activeDevices = devices.filter(d => d.statut === 'actif');

        for (const device of activeDevices) {
            try {
                const params = await parametresApi.getByDispositifId(device.id);
                if (params && params.length > 0) {
                    const latest = params.sort((a, b) =>
                        new Date(b.dateMesure).getTime() - new Date(a.dateMesure).getTime()
                    )[0];

                    if (isAberrant(latest)) {
                        await dispositifsApi.updateStatut(device.id, 'maintenance');
                        setDispositifs(prev => prev.map(d =>
                            d.id === device.id ? { ...d, statut: 'maintenance' } : d
                        ));
                    }
                }
            } catch (err) {
                console.error("Health check failed for device:", device.id, err);
            }
        }
    };

    if (!isAuthenticated || (user?.role !== 'ADMIN' && user?.role !== 'SUPER_ADMIN')) {
        return null;
    }

    const statusPriority: Record<string, number> = {
        'maintenance': 1,
        'actif': 2,
        'inactif': 3,
        'en_attente': 4,
        'non_attribue': 5
    };

    const filteredDispositifs = dispositifs
        .filter(d => {
            const matchesSearch = `${d.devEUI} ${d.nomCentreDeSante} ${d.localisation} ${d.administrateurNom || ''}`.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesStatus = statusFilter === 'all' || d.statut === statusFilter;
            const matchesAdmin = adminFilter === 'all' || d.administrateurId?.toString() === adminFilter;
            return matchesSearch && matchesStatus && matchesAdmin;
        })
        .sort((a, b) => {
            const priorityA = statusPriority[a.statut] || 99;
            const priorityB = statusPriority[b.statut] || 99;
            return priorityA - priorityB;
        });

    const getStatusIcon = (statut: string) => {
        switch (statut) {
            case 'actif': return <Wifi className="w-5 h-5 text-green-500" />;
            case 'inactif': return <WifiOff className="w-5 h-5 text-gray-500" />;
            case 'maintenance': return <Wrench className="w-5 h-5 text-yellow-500" />;
            case 'en_attente': return <Clock className="w-5 h-5 text-blue-500" />;
            case 'non_attribue': return <Plus className="w-5 h-5 text-orange-500" />;
            default: return <Activity className="w-5 h-5" />;
        }
    };

    const getStatusLabel = (statut: string) => {
        switch (statut) {
            case 'actif': return 'Actif';
            case 'inactif': return 'Inactif';
            case 'maintenance': return 'Maint. Requise';
            case 'en_attente': return 'En attente';
            case 'non_attribue': return 'Non attribué';
            default: return statut.replace('_', ' ');
        }
    };

    const getStatusColor = (statut: string) => {
        switch (statut) {
            case 'actif': return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400';
            case 'inactif': return 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400';
            case 'maintenance': return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400';
            case 'en_attente': return 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400';
            case 'non_attribue': return 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400';
            default: return 'bg-gray-100 text-gray-600';
        }
    };

    const changeStatus = async (id: number, newStatus: any) => {
        try {
            setSaving(true);
            await dispositifsApi.updateStatut(id, newStatus);
            setDispositifs(prev => prev.map(d =>
                d.id === id ? { ...d, statut: newStatus } : d
            ));
            if (selectedDispositif?.id === id) {
                setSelectedDispositif({ ...selectedDispositif, statut: newStatus });
            }
            showToast('Statut mis à jour avec succès', 'success');
        } catch (err) {
            showToast('Erreur: ' + (err instanceof Error ? err.message : 'Erreur inconnue'), 'error');
        } finally {
            setSaving(false);
        }
    };

    const confirmDelete = (id: number) => {
        setDeleteId(id);
        setShowDeleteModal(true);
    };

    const handleDelete = async () => {
        if (!deleteId) return;

        try {
            setSaving(true);
            await dispositifsApi.delete(deleteId);
            setDispositifs(prev => prev.filter(d => d.id !== deleteId));
            setSelectedDispositif(null);
            showToast('Dispositif supprimé avec succès', 'success');
            setShowDeleteModal(false);
            setDeleteId(null);
        } catch (err) {
            showToast('Erreur: ' + (err instanceof Error ? err.message : 'Erreur inconnue'), 'error');
        } finally {
            setSaving(false);
        }
    };

    const openEditModal = (dispositif: Dispositif) => {
        setFieldErrors({});
        setSelectedDispositif(dispositif);
        setEditFormData({
            devEUI: dispositif.devEUI || '',
            appEUI: dispositif.appEUI || '',
            appKey: dispositif.appKey || '',
            infirmierId: dispositif.infirmierId?.toString() || '',
            nomCentreDeSante: dispositif.nomCentreDeSante,
            localisation: dispositif.localisation,
            contact: dispositif.contact || ''
        });
        setShowEditModal(true);
    };

    const updateDispositif = async () => {
        if (!selectedDispositif) return;
        const errors: Record<string, string> = {};

        if (!editFormData.devEUI) errors.devEUI = 'Le DevEUI est obligatoire';
        if (!editFormData.appEUI) errors.appEUI = 'L\'AppEUI est obligatoire';
        if (!editFormData.appKey) errors.appKey = 'L\'AppKey est obligatoire';
        if (!editFormData.nomCentreDeSante) errors.nomCentreDeSante = 'Le centre de santé est obligatoire';

        if (editFormData.devEUI && editFormData.devEUI.length !== 16) {
            errors.devEUI = 'Le DevEUI doit contenir exactement 16 caractères';
        }

        if (editFormData.appEUI && editFormData.appEUI.length !== 16) {
            errors.appEUI = 'L\'AppEUI doit contenir exactement 16 caractères';
        }

        const hexRegex = /^[0-9A-Fa-f]+$/;
        if (editFormData.devEUI && !hexRegex.test(editFormData.devEUI)) errors.devEUI = 'Le DevEUI doit être en hexadécimal';
        if (editFormData.appEUI && !hexRegex.test(editFormData.appEUI)) errors.appEUI = 'L\'AppEUI doit être en hexadécimal';
        if (editFormData.appKey && !hexRegex.test(editFormData.appKey)) errors.appKey = 'L\'AppKey doit être en hexadécimal';

        if (Object.keys(errors).length > 0) {
            setFieldErrors(errors);
            return;
        }

        setFieldErrors({});

        try {
            setSaving(true);
            const updated = await dispositifsApi.update(selectedDispositif.id, {
                devEUI: editFormData.devEUI,
                appEUI: editFormData.appEUI,
                appKey: editFormData.appKey,
                nomCentreDeSante: editFormData.nomCentreDeSante,
                localisation: editFormData.localisation,
                infirmierLocalId: editFormData.infirmierId ? parseInt(editFormData.infirmierId) : undefined,
            });
            setDispositifs(prev => prev.map(d => d.id === updated.id ? updated : d));
            setShowEditModal(false);
            showToast('Dispositif mis à jour avec succès', 'success');
        } catch (err) {
            showToast('Erreur: ' + (err instanceof Error ? err.message : 'Erreur inconnue'), 'error');
        } finally {
            setSaving(false);
        }
    };

    const addDispositif = async () => {
        const errors: Record<string, string> = {};

        if (!newDispositif.devEUI) errors.devEUI = 'Le DevEUI est obligatoire';
        if (!newDispositif.appEUI) errors.appEUI = 'L\'AppEUI est obligatoire';
        if (!newDispositif.appKey) errors.appKey = 'L\'AppKey est obligatoire';

        if (newDispositif.devEUI && newDispositif.devEUI.length !== 16) errors.devEUI = 'Le DevEUI doit faire 16 caractères';
        if (newDispositif.appEUI && newDispositif.appEUI.length !== 16) errors.appEUI = 'L\'AppEUI doit faire 16 caractères';
        if (newDispositif.appKey && newDispositif.appKey.length !== 32) errors.appKey = 'L\'AppKey doit faire 32 caractères';

        const hexRegex = /^[0-9A-Fa-f]+$/;
        if (newDispositif.devEUI && !hexRegex.test(newDispositif.devEUI)) errors.devEUI = 'Format hexadécimal requis';
        if (newDispositif.appEUI && !hexRegex.test(newDispositif.appEUI)) errors.appEUI = 'Format hexadécimal requis';
        if (newDispositif.appKey && !hexRegex.test(newDispositif.appKey)) errors.appKey = 'Format hexadécimal requis';

        if (Object.keys(errors).length > 0) {
            setFieldErrors(errors);
            return;
        }

        setFieldErrors({});

        try {
            setSaving(true);
            const created = await dispositifsApi.create({
                devEUI: newDispositif.devEUI,
                appEUI: newDispositif.appEUI,
                appKey: newDispositif.appKey,
                nomCentreDeSante: newDispositif.nomCentreDeSante,
                localisation: newDispositif.localisation
            });
            setDispositifs(prev => [...prev, created]);
            setNewDispositif({
                devEUI: '',
                appEUI: '0000000000000000',
                appKey: '',
                nomCentreDeSante: 'Non défini',
                localisation: 'Non défini'
            });
            setShowAddModal(false);
            showToast('Dispositif créé avec succès (Non Attribué)', 'success');
        } catch (err) {
            showToast('Erreur: ' + (err instanceof Error ? err.message : 'Erreur inconnue'), 'error');
        } finally {
            setSaving(false);
        }
    };

    const handleAttribuer = async () => {
        if (!selectedDispositif || !attribuerAdminId) {
            setFieldErrors({ attribuerAdminId: 'Veuillez sélectionner un administrateur' });
            return;
        }
        setFieldErrors({});

        try {
            setSaving(true);
            const updated = await dispositifsApi.attribuer(selectedDispositif.id, parseInt(attribuerAdminId));
            setDispositifs(prev => prev.map(d => d.id === updated.id ? updated : d));
            setShowAttribuerModal(false);
            setAttribuerAdminId('');
            setSelectedDispositif(null);
            showToast('Dispositif attribué avec succès', 'success');
        } catch (err) {
            showToast('Erreur: ' + (err instanceof Error ? err.message : 'Erreur inconnue'), 'error');
        } finally {
            setSaving(false);
        }
    };

    const handleRunActivation = (dispositif: Dispositif) => {
        setFieldErrors({});
        setDeviceToActivate(dispositif);
        setShowActivateModal(true);
    };

    const confirmActivation = async () => {
        if (!deviceToActivate) return;
        if (!activationInfirmierId) {
            setFieldErrors({ activationInfirmierId: 'Veuillez sélectionner un infirmier' });
            return;
        }
        setFieldErrors({});

        try {
            setSaving(true);
            const updated = await dispositifsApi.activer(deviceToActivate.id, parseInt(activationInfirmierId));
            setDispositifs(prev => prev.map(d =>
                d.id === updated.id ? updated : d
            ));
            setSelectedDispositif(prev => prev?.id === updated.id ? updated : prev);
            setShowActivateModal(false);
            setActivationInfirmierId('');
            setDeviceToActivate(null);
            showToast('Dispositif activé avec succès', 'success');
        } catch (err) {
            showToast('Erreur lors de l\'activation: ' + (err instanceof Error ? err.message : 'Erreur inconnue'), 'error');
        } finally {
            setSaving(false);
        }
    };

    const getInfirmierName = (id?: number) => {
        if (!id) return 'Non assigné';
        const inf = infirmiers.find(i => i.id === id);
        return inf ? `${inf.prenom} ${inf.nom}` : 'Inconnu';
    };

    const createInlineInfirmier = async () => {
        const errors: Record<string, string> = {};
        if (!newInfirmier.nom) errors.inf_nom = 'Obligatoire';
        if (!newInfirmier.prenom) errors.inf_prenom = 'Obligatoire';
        if (!newInfirmier.telephone1) errors.inf_tel = 'Obligatoire';
        if (!newInfirmier.zoneAffectation) errors.inf_zone = 'Obligatoire';

        if (newInfirmier.telephone1 && !newInfirmier.telephone1.startsWith('+237')) {
            errors.inf_tel = 'Doit commencer par +237';
        }

        if (Object.keys(errors).length > 0) {
            setFieldErrors(errors);
            return;
        }
        setFieldErrors({});

        try {
            setCreatingInfirmier(true);
            const adminId = user?.role === 'ADMIN' ? (typeof user.id === 'string' ? parseInt(user.id) : user.id) : undefined;

            const created = await infirmiersApi.create({
                nom: newInfirmier.nom,
                prenom: newInfirmier.prenom,
                telephone1: newInfirmier.telephone1,
                telephone2: newInfirmier.telephone2 || undefined,
                zoneAffectation: newInfirmier.zoneAffectation,
                administrateurId: adminId
            });

            setInfirmiers(prev => [...prev, created]);

            if (showEditModal) {
                setEditFormData(prev => ({
                    ...prev,
                    infirmierId: String(created.id)
                }));
            }

            if (showActivateModal) {
                setActivationInfirmierId(String(created.id));
            }

            setNewInfirmier({ nom: '', prenom: '', telephone1: '', telephone2: '', zoneAffectation: '' });
            setShowCreateInfirmier(false);
            showToast('Infirmier créé et assigné', 'success');
        } catch (err) {
            showToast('Erreur: ' + (err instanceof Error ? err.message : 'Erreur lors de la création'), 'error');
        } finally {
            setCreatingInfirmier(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
                <SuperAdminSidebar />
                <main className="ml-64 p-8 flex items-center justify-center">
                    <div className="flex flex-col items-center space-y-4">
                        <Loader2 className="w-12 h-12 text-primary-600 animate-spin" />
                        <p className="text-gray-600 dark:text-gray-400">Chargement des dispositifs...</p>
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

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <SuperAdminSidebar />

            <main className="ml-64 p-8">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dispositifs</h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            {user?.role === 'SUPER_ADMIN' ? 'Gérez et attribuez les dispositifs aux administrateurs' : 'Gérez vos dispositifs IoT déployés'}
                        </p>
                    </div>
                    {user?.role === 'SUPER_ADMIN' && (
                        <button
                            onClick={() => setShowAddModal(true)}
                            className="flex items-center space-x-2 px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors shadow-lg"
                        >
                            <Plus className="w-5 h-5" />
                            <span>Ajouter un dispositif</span>
                        </button>
                    )}
                </div>

                {/* Stats rapides */}
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
                                <Wifi className="w-6 h-6 text-green-600 dark:text-green-400" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {dispositifs.filter(d => d.statut === 'actif').length}
                                </p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Actifs</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                                <Clock className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {dispositifs.filter(d => d.statut === 'en_attente').length}
                                </p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">En attente</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-xl flex items-center justify-center">
                                <Plus className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {dispositifs.filter(d => d.statut === 'non_attribue').length}
                                </p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Non Attribués</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-xl flex items-center justify-center">
                                <Wrench className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {dispositifs.filter(d => d.statut === 'maintenance').length}
                                </p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Maint. Requise</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center">
                                <WifiOff className="w-6 h-6 text-gray-600 dark:text-gray-400" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {dispositifs.filter(d => d.statut === 'inactif').length}
                                </p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Inactifs</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Table des dispositifs */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden">
                    {/* Search bar */}
                    <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex flex-col md:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Rechercher par DevEUI, Centre, Localisation ou Admin..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-12 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none text-gray-900 dark:text-white"
                            />
                        </div>
                        <div className="flex gap-4">
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none text-gray-900 dark:text-white"
                            >
                                <option value="all">Tous les statuts</option>
                                <option value="actif">Actif</option>
                                <option value="en_attente">En attente</option>
                                <option value="non_attribue">Non attribué</option>
                                <option value="maintenance">Maint. Requise</option>
                                <option value="inactif">Inactif</option>
                            </select>

                            {user?.role === 'SUPER_ADMIN' && (
                                <select
                                    value={adminFilter}
                                    onChange={(e) => setAdminFilter(e.target.value)}
                                    className="px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none text-gray-900 dark:text-white"
                                >
                                    <option value="all">Tous les administrateurs</option>
                                    {administrateurs.map(admin => (
                                        <option key={admin.id} value={admin.id.toString()}>{admin.nom}</option>
                                    ))}
                                </select>
                            )}
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-gray-700/50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Dispositif</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Centre / Localisation</th>
                                    {user?.role === 'SUPER_ADMIN' && (
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Administrateur</th>
                                    )}
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Infirmier</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Patients</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Statut</th>
                                    <th className="px-6 py-4 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                {filteredDispositifs.map((dispositif) => (
                                    <tr key={dispositif.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center space-x-4">
                                                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                                                    <Activity className="w-6 h-6 text-white" />
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                                        <Cpu className="w-4 h-4 text-primary-500" />
                                                        {dispositif.devEUI}
                                                    </p>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                                        ID: {dispositif.id}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="space-y-1">
                                                <p className="text-sm font-medium text-gray-900 dark:text-white">{dispositif.nomCentreDeSante}</p>
                                                <div className="flex items-center space-x-1 text-xs text-gray-500 dark:text-gray-400">
                                                    <MapPin className="w-3 h-3" />
                                                    <span>{dispositif.localisation}</span>
                                                </div>
                                            </div>
                                        </td>
                                        {user?.role === 'SUPER_ADMIN' && (
                                            <td className="px-6 py-4">
                                                {dispositif.administrateurNom ? (
                                                    <div className="flex items-center space-x-2">
                                                        <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                                                            <User className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                                                        </div>
                                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap">
                                                            {dispositif.administrateurNom}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-orange-500 font-medium italic bg-orange-50 dark:bg-orange-900/10 px-2 py-1 rounded">
                                                        Non attribué
                                                    </span>
                                                )}
                                            </td>
                                        )}
                                        <td className="px-6 py-4">
                                            <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                                                <User className="w-4 h-4" />
                                                <span>{dispositif.infirmierNom || getInfirmierName(dispositif.infirmierId)}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-xl font-bold text-gray-900 dark:text-white">{dispositif.nombrePatients}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center">
                                                <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-full text-xs font-medium ${getStatusColor(dispositif.statut)}`}>
                                                    {getStatusIcon(dispositif.statut)}
                                                    <span className="capitalize">{getStatusLabel(dispositif.statut)}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-center space-x-2">
                                                {user?.role === 'SUPER_ADMIN' && dispositif.statut === 'non_attribue' && (
                                                    <button
                                                        onClick={() => {
                                                            setSelectedDispositif(dispositif);
                                                            setShowAttribuerModal(true);
                                                        }}
                                                        className="flex items-center space-x-2 px-3 py-1.5 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors shadow-sm text-xs"
                                                    >
                                                        <User className="w-4 h-4" />
                                                        <span>Attribuer</span>
                                                    </button>
                                                )}

                                                {user?.role === 'ADMIN' && dispositif.statut === 'en_attente' && (
                                                    <button
                                                        onClick={() => handleRunActivation(dispositif)}
                                                        className="w-9 h-9 rounded-lg flex items-center justify-center bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"
                                                        title="Activer le dispositif"
                                                    >
                                                        <CheckCircle className="w-4 h-4" />
                                                    </button>
                                                )}

                                                {dispositif.statut === 'actif' && (
                                                    <button
                                                        onClick={() => {
                                                            if (user?.role === 'ADMIN') {
                                                                setDeviceToMaintenance(dispositif);
                                                                setShowMaintenanceModal(true);
                                                            } else {
                                                                changeStatus(dispositif.id, 'maintenance');
                                                            }
                                                        }}
                                                        className="w-9 h-9 rounded-lg flex items-center justify-center bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400 hover:bg-yellow-100 dark:hover:bg-yellow-900/40 transition-colors"
                                                        title="Signaler maintenance requise"
                                                    >
                                                        <Wrench className="w-4 h-4" />
                                                    </button>
                                                )}

                                                {user?.role === 'SUPER_ADMIN' && dispositif.statut === 'maintenance' && (
                                                    <button
                                                        onClick={() => changeStatus(dispositif.id, 'actif')}
                                                        className="w-9 h-9 rounded-lg flex items-center justify-center bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/40 transition-colors"
                                                        title="Réactiver le dispositif"
                                                    >
                                                        <Play className="w-4 h-4" />
                                                    </button>
                                                )}

                                                <button
                                                    onClick={() => openEditModal(dispositif)}
                                                    className="w-9 h-9 rounded-lg flex items-center justify-center bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-900/40 transition-colors"
                                                    title="Modifier"
                                                >
                                                    <Pencil className="w-4 h-4" />
                                                </button>

                                                {(!(user?.role === 'SUPER_ADMIN' && dispositif.statut !== 'en_attente' && dispositif.statut !== 'non_attribue')) && (
                                                    <button
                                                        onClick={() => confirmDelete(dispositif.id)}
                                                        className="w-9 h-9 rounded-lg flex items-center justify-center bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
                                                        title="Supprimer"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {
                        filteredDispositifs.length === 0 && (
                            <div className="p-12 text-center">
                                <Activity className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                                <p className="text-gray-500 dark:text-gray-400">
                                    {searchTerm ? 'Aucun dispositif trouvé pour cette recherche' : 'Aucun dispositif enregistré'}
                                </p>
                            </div>
                        )
                    }
                </div >
            </main >

            {/* Modal Ajouter (SuperAdmin only) */}
            {
                showAddModal && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
                            <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Ajouter un Dispositif</h3>
                                <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                                    <X className="w-5 h-5 text-gray-500" />
                                </button>
                            </div>
                            <div className="p-6 space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">DevEUI (LoRaWAN)</label>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={newDispositif.devEUI}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setNewDispositif({ ...newDispositif, devEUI: val });
                                                const { error, hint } = validateLoRaField('devEUI', val);
                                                setFieldErrors(prev => ({ ...prev, devEUI: error }));
                                                setFieldHints(prev => ({ ...prev, devEUI: hint }));
                                            }}
                                            placeholder="A84041..."
                                            className={`flex-1 px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 ${fieldErrors.devEUI ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 dark:border-gray-600 focus:ring-primary-500'}`}
                                        />
                                        <button
                                            onClick={() => {
                                                setNewDispositif({ ...newDispositif, devEUI: generateDevEUI() });
                                                setFieldErrors(prev => ({ ...prev, devEUI: '' }));
                                                setFieldHints(prev => ({ ...prev, devEUI: '' }));
                                            }}
                                            className="p-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors group"
                                            title="Générer automatiquement"
                                        >
                                            <RefreshCw className="w-5 h-5 text-primary-600 group-hover:rotate-180 transition-transform duration-500" />
                                        </button>
                                    </div>
                                    {fieldErrors.devEUI && <p className="mt-1 text-xs text-red-500 font-medium">{fieldErrors.devEUI}</p>}
                                    {!fieldErrors.devEUI && fieldHints.devEUI && <p className="mt-1 text-xs text-gray-400 font-medium">{fieldHints.devEUI}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">AppEUI</label>
                                    <input
                                        type="text"
                                        value={newDispositif.appEUI}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            setNewDispositif({ ...newDispositif, appEUI: val });
                                            const { error, hint } = validateLoRaField('appEUI', val);
                                            setFieldErrors(prev => ({ ...prev, appEUI: error }));
                                            setFieldHints(prev => ({ ...prev, appEUI: hint }));
                                        }}
                                        className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 ${fieldErrors.appEUI ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 dark:border-gray-600 focus:ring-primary-500'}`}
                                    />
                                    {fieldErrors.appEUI && <p className="mt-1 text-xs text-red-500 font-medium">{fieldErrors.appEUI}</p>}
                                    {!fieldErrors.appEUI && fieldHints.appEUI && <p className="mt-1 text-xs text-gray-400 font-medium">{fieldHints.appEUI}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">AppKey</label>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={newDispositif.appKey}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setNewDispositif({ ...newDispositif, appKey: val });
                                                const { error, hint } = validateLoRaField('appKey', val);
                                                setFieldErrors(prev => ({ ...prev, appKey: error }));
                                                setFieldHints(prev => ({ ...prev, appKey: hint }));
                                            }}
                                            className={`flex-1 px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 ${fieldErrors.appKey ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 dark:border-gray-600 focus:ring-primary-500'}`}
                                        />
                                        <button
                                            onClick={() => {
                                                setNewDispositif({ ...newDispositif, appKey: generateAppKey() });
                                                setFieldErrors(prev => ({ ...prev, appKey: '' }));
                                                setFieldHints(prev => ({ ...prev, appKey: '' }));
                                            }}
                                            className="p-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors group"
                                            title="Générer automatiquement"
                                        >
                                            <RefreshCw className="w-5 h-5 text-primary-600 group-hover:rotate-180 transition-transform duration-500" />
                                        </button>
                                    </div>
                                    {fieldErrors.appKey && <p className="mt-1 text-xs text-red-500 font-medium">{fieldErrors.appKey}</p>}
                                </div>
                            </div>
                            <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3">
                                <button onClick={() => setShowAddModal(false)} className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                                    Annuler
                                </button>
                                <button onClick={addDispositif} className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">
                                    <Save className="w-4 h-4" />
                                    <span>Enregistrer</span>
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }

            {/* Modal Modifier */}
            {
                showEditModal && selectedDispositif && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg animate-in fade-in zoom-in duration-200">
                            <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Modifier le dispositif</h3>
                                <button onClick={() => setShowEditModal(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                                    <X className="w-5 h-5 text-gray-500" />
                                </button>
                            </div>
                            <div className="p-6 space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">DevEUI (LoRaWAN)</label>
                                    <input
                                        type="text"
                                        value={editFormData.devEUI}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            setEditFormData({ ...editFormData, devEUI: val });
                                            const { error, hint } = validateLoRaField('devEUI', val);
                                            setFieldErrors(prev => ({ ...prev, devEUI: error }));
                                            setFieldHints(prev => ({ ...prev, devEUI: hint }));
                                        }}
                                        className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 ${fieldErrors.devEUI ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 dark:border-gray-600 focus:ring-primary-500'}`}
                                    />
                                    {fieldErrors.devEUI && <p className="mt-1 text-xs text-red-500 font-medium">{fieldErrors.devEUI}</p>}
                                    {!fieldErrors.devEUI && fieldHints.devEUI && <p className="mt-1 text-xs text-gray-400 font-medium">{fieldHints.devEUI}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">AppEUI</label>
                                    <input
                                        type="text"
                                        value={editFormData.appEUI}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            setEditFormData({ ...editFormData, appEUI: val });
                                            const { error, hint } = validateLoRaField('appEUI', val);
                                            setFieldErrors(prev => ({ ...prev, appEUI: error }));
                                            setFieldHints(prev => ({ ...prev, appEUI: hint }));
                                        }}
                                        className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 ${fieldErrors.appEUI ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 dark:border-gray-600 focus:ring-primary-500'}`}
                                    />
                                    {fieldErrors.appEUI && <p className="mt-1 text-xs text-red-500 font-medium">{fieldErrors.appEUI}</p>}
                                    {!fieldErrors.appEUI && fieldHints.appEUI && <p className="mt-1 text-xs text-gray-400 font-medium">{fieldHints.appEUI}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">AppKey</label>
                                    <input
                                        type="text"
                                        value={editFormData.appKey}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            setEditFormData({ ...editFormData, appKey: val });
                                            const { error, hint } = validateLoRaField('appKey', val);
                                            setFieldErrors(prev => ({ ...prev, appKey: error }));
                                            setFieldHints(prev => ({ ...prev, appKey: hint }));
                                        }}
                                        className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 ${fieldErrors.appKey ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 dark:border-gray-600 focus:ring-primary-500'}`}
                                    />
                                    {fieldErrors.appKey && <p className="mt-1 text-xs text-red-500 font-medium">{fieldErrors.appKey}</p>}
                                    {!fieldErrors.appKey && fieldHints.appKey && <p className="mt-1 text-xs text-gray-400 font-medium">{fieldHints.appKey}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Infirmier responsable</label>
                                    <div className="flex gap-2">
                                        <select
                                            value={editFormData.infirmierId}
                                            onChange={(e) => setEditFormData({ ...editFormData, infirmierId: e.target.value })}
                                            disabled={user?.role === 'SUPER_ADMIN'}
                                            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none disabled:opacity-50 disabled:bg-gray-100"
                                        >
                                            <option value="">Sélectionner un infirmier</option>
                                            {infirmiers.map(inf => (
                                                <option key={inf.id} value={inf.id}>
                                                    {inf.prenom} {inf.nom}
                                                </option>
                                            ))}
                                        </select>
                                        {user?.role !== 'SUPER_ADMIN' && (
                                            <button
                                                type="button"
                                                onClick={() => setShowCreateInfirmier(!showCreateInfirmier)}
                                                className="px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
                                            >
                                                {showCreateInfirmier ? 'Annuler' : '+'}
                                            </button>
                                        )}
                                    </div>
                                    {showCreateInfirmier && (
                                        <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg space-y-3">
                                            <div className="grid grid-cols-2 gap-2">
                                                <div>
                                                    <input
                                                        type="text"
                                                        placeholder="Prénom"
                                                        value={newInfirmier.prenom}
                                                        onChange={(e) => {
                                                            setNewInfirmier({ ...newInfirmier, prenom: e.target.value });
                                                            if (fieldErrors.inf_prenom) setFieldErrors({ ...fieldErrors, inf_prenom: '' });
                                                        }}
                                                        className={`w-full px-3 py-2 text-sm border rounded-lg dark:bg-gray-700 outline-none ${fieldErrors.inf_prenom ? 'border-red-500' : 'border-gray-300'}`}
                                                    />
                                                    {fieldErrors.inf_prenom && <p className="text-[10px] text-red-500 mt-0.5">{fieldErrors.inf_prenom}</p>}
                                                </div>
                                                <div>
                                                    <input
                                                        type="text"
                                                        placeholder="Nom"
                                                        value={newInfirmier.nom}
                                                        onChange={(e) => {
                                                            setNewInfirmier({ ...newInfirmier, nom: e.target.value });
                                                            if (fieldErrors.inf_nom) setFieldErrors({ ...fieldErrors, inf_nom: '' });
                                                        }}
                                                        className={`w-full px-3 py-2 text-sm border rounded-lg dark:bg-gray-700 outline-none ${fieldErrors.inf_nom ? 'border-red-500' : 'border-gray-300'}`}
                                                    />
                                                    {fieldErrors.inf_nom && <p className="text-[10px] text-red-500 mt-0.5">{fieldErrors.inf_nom}</p>}
                                                </div>
                                            </div>
                                            <div>
                                                <input
                                                    type="tel"
                                                    placeholder="Téléphone (+237...)"
                                                    value={newInfirmier.telephone1}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        setNewInfirmier({ ...newInfirmier, telephone1: val });
                                                        const err = validateInfirmierField('inf_tel', val);
                                                        setFieldErrors(prev => ({ ...prev, inf_tel: err }));
                                                    }}
                                                    className={`w-full px-3 py-2 text-sm border rounded-lg dark:bg-gray-700 outline-none ${fieldErrors.inf_tel ? 'border-red-500' : 'border-gray-300'}`}
                                                />
                                                {fieldErrors.inf_tel && <p className="text-[10px] text-red-500 mt-0.5">{fieldErrors.inf_tel}</p>}
                                            </div>
                                            <div>
                                                <input
                                                    type="text"
                                                    placeholder="Zone d'affectation"
                                                    value={newInfirmier.zoneAffectation}
                                                    onChange={(e) => {
                                                        setNewInfirmier({ ...newInfirmier, zoneAffectation: e.target.value });
                                                        if (fieldErrors.inf_zone) setFieldErrors({ ...fieldErrors, inf_zone: '' });
                                                    }}
                                                    className={`w-full px-3 py-2 text-sm border rounded-lg dark:bg-gray-700 outline-none ${fieldErrors.inf_zone ? 'border-red-500' : 'border-gray-300'}`}
                                                />
                                                {fieldErrors.inf_zone && <p className="text-[10px] text-red-500 mt-0.5">{fieldErrors.inf_zone}</p>}
                                            </div>
                                            <button
                                                type="button"
                                                onClick={createInlineInfirmier}
                                                disabled={creatingInfirmier}
                                                className="w-full py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium disabled:opacity-50"
                                            >
                                                {creatingInfirmier ? 'Création...' : 'Créer et Assigner'}
                                            </button>
                                        </div>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Centre de Santé</label>
                                    <input
                                        type="text"
                                        value={editFormData.nomCentreDeSante}
                                        onChange={(e) => {
                                            setEditFormData({ ...editFormData, nomCentreDeSante: e.target.value });
                                            if (fieldErrors.nomCentreDeSante) setFieldErrors({ ...fieldErrors, nomCentreDeSante: '' });
                                        }}
                                        disabled={user?.role === 'SUPER_ADMIN'}
                                        className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 ${fieldErrors.nomCentreDeSante ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 dark:border-gray-600 focus:ring-primary-500'} disabled:opacity-50 disabled:bg-gray-100`}
                                    />
                                    {fieldErrors.nomCentreDeSante && <p className="mt-1 text-xs text-red-500 font-medium">{fieldErrors.nomCentreDeSante}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Localisation</label>
                                    <input
                                        type="text"
                                        value={editFormData.localisation}
                                        onChange={(e) => setEditFormData({ ...editFormData, localisation: e.target.value })}
                                        disabled={user?.role === 'SUPER_ADMIN'}
                                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none disabled:opacity-50 disabled:bg-gray-100"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Contact Centre</label>
                                    <input
                                        type="tel"
                                        value={editFormData.contact}
                                        readOnly
                                        disabled
                                        className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 outline-none cursor-not-allowed"
                                    />
                                    <p className="mt-1 text-[10px] text-gray-400 italic">
                                        Rempli automatiquement par le numéro de l'infirmier responsable.
                                    </p>
                                </div>
                            </div>
                            <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3">
                                <button onClick={() => setShowEditModal(false)} className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                                    Annuler
                                </button>
                                <button onClick={updateDispositif} disabled={saving} className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50">
                                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                    <span>Enregistrer</span>
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }

            {/* Modal Activation (Admin only) */}
            {
                showActivateModal && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md">
                            <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Activer le Dispositif</h3>
                                <button onClick={() => setShowActivateModal(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                                    <X className="w-5 h-5 text-gray-500" />
                                </button>
                            </div>
                            <div className="p-6 space-y-4">
                                <p className="text-gray-600 dark:text-gray-300">
                                    Pour activer le dispositif <strong>{deviceToActivate?.devEUI}</strong>, vous devez lui assigner un infirmier responsable.
                                </p>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Infirmier Responsable <span className="text-red-500">*</span>
                                    </label>
                                    <div className="flex flex-col gap-1">
                                        <div className="flex gap-2">
                                            <select
                                                value={activationInfirmierId}
                                                onChange={(e) => {
                                                    setActivationInfirmierId(e.target.value);
                                                    if (fieldErrors.activationInfirmierId) setFieldErrors({ ...fieldErrors, activationInfirmierId: '' });
                                                }}
                                                className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 outline-none ${fieldErrors.activationInfirmierId ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 dark:border-gray-600 focus:ring-primary-500'}`}
                                            >
                                                <option value="">Sélectionner un infirmier...</option>
                                                {infirmiers.map((inf: Infirmier) => (
                                                    <option key={inf.id} value={inf.id}>
                                                        {inf.prenom} {inf.nom} ({inf.zoneAffectation})
                                                    </option>
                                                ))}
                                            </select>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setShowCreateInfirmier(!showCreateInfirmier);
                                                    setFieldErrors({});
                                                }}
                                                className="px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm whitespace-nowrap"
                                            >
                                                {showCreateInfirmier ? 'Annuler' : 'Créer nouveau'}
                                            </button>
                                        </div>
                                        {fieldErrors.activationInfirmierId && <p className="text-xs text-red-500 font-medium">{fieldErrors.activationInfirmierId}</p>}
                                    </div>
                                    {showCreateInfirmier && (
                                        <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg space-y-3">
                                            <div className="grid grid-cols-2 gap-2">
                                                <div>
                                                    <input
                                                        type="text"
                                                        placeholder="Prénom"
                                                        value={newInfirmier.prenom}
                                                        onChange={(e) => {
                                                            setNewInfirmier({ ...newInfirmier, prenom: e.target.value });
                                                            if (fieldErrors.inf_prenom) setFieldErrors({ ...fieldErrors, inf_prenom: '' });
                                                        }}
                                                        className={`w-full px-3 py-2 text-sm border rounded-lg dark:bg-gray-700 outline-none ${fieldErrors.inf_prenom ? 'border-red-500' : 'border-gray-300'}`}
                                                    />
                                                    {fieldErrors.inf_prenom && <p className="text-[10px] text-red-500 mt-0.5">{fieldErrors.inf_prenom}</p>}
                                                </div>
                                                <div>
                                                    <input
                                                        type="text"
                                                        placeholder="Nom"
                                                        value={newInfirmier.nom}
                                                        onChange={(e) => {
                                                            setNewInfirmier({ ...newInfirmier, nom: e.target.value });
                                                            if (fieldErrors.inf_nom) setFieldErrors({ ...fieldErrors, inf_nom: '' });
                                                        }}
                                                        className={`w-full px-3 py-2 text-sm border rounded-lg dark:bg-gray-700 outline-none ${fieldErrors.inf_nom ? 'border-red-500' : 'border-gray-300'}`}
                                                    />
                                                    {fieldErrors.inf_nom && <p className="text-[10px] text-red-500 mt-0.5">{fieldErrors.inf_nom}</p>}
                                                </div>
                                            </div>
                                            <div>
                                                <input
                                                    type="tel"
                                                    placeholder="Téléphone (+237...)"
                                                    value={newInfirmier.telephone1}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        setNewInfirmier({ ...newInfirmier, telephone1: val });
                                                        const err = validateInfirmierField('inf_tel', val);
                                                        setFieldErrors(prev => ({ ...prev, inf_tel: err }));
                                                    }}
                                                    className={`w-full px-3 py-2 text-sm border rounded-lg dark:bg-gray-700 outline-none ${fieldErrors.inf_tel ? 'border-red-500' : 'border-gray-300'}`}
                                                />
                                                {fieldErrors.inf_tel && <p className="text-[10px] text-red-500 mt-0.5">{fieldErrors.inf_tel}</p>}
                                            </div>
                                            <div>
                                                <input
                                                    type="text"
                                                    placeholder="Zone d'affectation"
                                                    value={newInfirmier.zoneAffectation}
                                                    onChange={(e) => {
                                                        setNewInfirmier({ ...newInfirmier, zoneAffectation: e.target.value });
                                                        if (fieldErrors.inf_zone) setFieldErrors({ ...fieldErrors, inf_zone: '' });
                                                    }}
                                                    className={`w-full px-3 py-2 text-sm border rounded-lg dark:bg-gray-700 outline-none ${fieldErrors.inf_zone ? 'border-red-500' : 'border-gray-300'}`}
                                                />
                                                {fieldErrors.inf_zone && <p className="text-[10px] text-red-500 mt-0.5">{fieldErrors.inf_zone}</p>}
                                            </div>
                                            <button
                                                type="button"
                                                onClick={createInlineInfirmier}
                                                disabled={creatingInfirmier}
                                                className="w-full py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium disabled:opacity-50"
                                            >
                                                {creatingInfirmier ? 'Création...' : 'Créer et Assigner'}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3">
                                <button onClick={() => setShowActivateModal(false)} className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                                    Annuler
                                </button>
                                <button
                                    onClick={confirmActivation}
                                    disabled={saving || !activationInfirmierId}
                                    className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                                >
                                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                                    <span>Confirmer l'activation</span>
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }

            {/* Modal Attribuer (SuperAdmin only) */}
            {
                showAttribuerModal && selectedDispositif && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md">
                            <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Attribuer un Dispositif</h3>
                                <button onClick={() => setShowAttribuerModal(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                                    <X className="w-5 h-5 text-gray-500" />
                                </button>
                            </div>
                            <div className="p-6 space-y-4">
                                <div className="p-4 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg text-orange-800 dark:text-orange-300 text-sm">
                                    Vous allez attribuer le dispositif <strong>{selectedDispositif.devEUI}</strong> à un administrateur local.
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Sélectionner l'Administrateur</label>
                                    <select
                                        value={attribuerAdminId}
                                        onChange={(e) => {
                                            setAttribuerAdminId(e.target.value);
                                            if (fieldErrors.attribuerAdminId) setFieldErrors({ ...fieldErrors, attribuerAdminId: '' });
                                        }}
                                        className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 ${fieldErrors.attribuerAdminId ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 dark:border-gray-600 focus:ring-primary-500'}`}
                                    >
                                        <option value="">Choisir un administrateur...</option>
                                        {administrateurs.map(admin => (
                                            <option key={admin.id} value={admin.id}>
                                                {admin.nom} ({admin.email})
                                            </option>
                                        ))}
                                    </select>
                                    {fieldErrors.attribuerAdminId && <p className="mt-1 text-xs text-red-500 font-medium">{fieldErrors.attribuerAdminId}</p>}
                                </div>
                            </div>
                            <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3">
                                <button onClick={() => setShowAttribuerModal(false)} className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                                    Annuler
                                </button>
                                <button
                                    onClick={handleAttribuer}
                                    disabled={saving || !attribuerAdminId}
                                    className="flex items-center space-x-2 px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 transition-colors"
                                >
                                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                    <span>Confirmer l'attribution</span>
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }

            {/* Modal Suppression */}
            {
                showDeleteModal && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-sm">
                            <div className="p-6 text-center">
                                <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Trash2 className="w-6 h-6 text-red-600 dark:text-red-400" />
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Confirmer la suppression</h3>
                                <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm">
                                    Êtes-vous sûr de vouloir supprimer ce dispositif ? Cette action est irréversible.
                                </p>
                                <div className="flex justify-center space-x-3">
                                    <button
                                        onClick={() => setShowDeleteModal(false)}
                                        className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                                    >
                                        Annuler
                                    </button>
                                    <button
                                        onClick={handleDelete}
                                        disabled={saving}
                                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
                                    >
                                        {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                                        Supprimer
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )
            }

            {/* Modal Confirmation Maintenance (Admin only) */}
            {
                showMaintenanceModal && deviceToMaintenance && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-sm">
                            <div className="p-6 text-center">
                                <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <AlertTriangle className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Signaler une maintenance</h3>
                                <p className="text-gray-500 dark:text-gray-400 mb-2 text-sm">
                                    Vous êtes sur le point de passer le dispositif <span className="font-bold text-gray-700 dark:text-gray-200">{deviceToMaintenance.devEUI}</span> en statut <span className="font-bold text-yellow-600">&quot;Maint. Requise&quot;</span>.
                                </p>
                                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3 mb-6">
                                    <p className="text-red-700 dark:text-red-400 text-xs font-semibold flex items-center justify-center gap-1">
                                        <AlertTriangle className="w-3.5 h-3.5" />
                                        Action irréversible — Seul le Super Admin pourra réactiver ce dispositif.
                                    </p>
                                </div>
                                <div className="flex justify-center space-x-3">
                                    <button
                                        onClick={() => {
                                            setShowMaintenanceModal(false);
                                            setDeviceToMaintenance(null);
                                        }}
                                        className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                                    >
                                        Annuler
                                    </button>
                                    <button
                                        onClick={async () => {
                                            try {
                                                setSaving(true);
                                                await changeStatus(deviceToMaintenance.id, 'maintenance');
                                                setShowMaintenanceModal(false);
                                                setDeviceToMaintenance(null);
                                            } catch (err) {
                                                showToast('Erreur lors du changement de statut', 'error');
                                            } finally {
                                                setSaving(false);
                                            }
                                        }}
                                        disabled={saving}
                                        className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors flex items-center gap-2"
                                    >
                                        {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                                        Confirmer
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
