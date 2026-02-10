'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { AdminSidebar } from '@/components/AdminSidebar';
import { useToast } from '@/lib/ToastContext';
import { Dispositif, Infirmier } from '@/lib/mockData';
import { dispositifsApi, infirmiersApi } from '@/lib/adminApi';
import {
    Plus, X, Save, Search, Activity, MapPin, Phone,
    Calendar, Wifi, WifiOff, Wrench, Trash2, Cpu, User, Loader2, Clock, CheckCircle, Pencil, RefreshCw
} from 'lucide-react';

export default function DispositifsPage() {
    const { user, isAuthenticated } = useAuth();
    const { showToast } = useToast();
    const router = useRouter();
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
        localisation: 'Non défini',
        contact: 'Non défini'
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
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erreur lors du chargement');
        } finally {
            setLoading(false);
        }
    };

    if (!isAuthenticated || (user?.role !== 'ADMIN' && user?.role !== 'SUPER_ADMIN')) {
        return null;
    }

    const filteredDispositifs = dispositifs.filter(d => {
        const matchesSearch = `${d.devEUI} ${d.nomCentreDeSante} ${d.localisation} ${d.administrateurNom || ''}`.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || d.statut === statusFilter;
        const matchesAdmin = adminFilter === 'all' || d.administrateurId?.toString() === adminFilter;
        return matchesSearch && matchesStatus && matchesAdmin;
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
        setSelectedDispositif(dispositif);
        setEditFormData({
            devEUI: dispositif.devEUI || '',
            appEUI: dispositif.appEUI || '',
            appKey: dispositif.appKey || '',
            infirmierId: dispositif.infirmierId?.toString() || '',
            nomCentreDeSante: dispositif.nomCentreDeSante,
            localisation: dispositif.localisation,
            contact: dispositif.contact
        });
        setShowEditModal(true);
    };

    const updateDispositif = async () => {
        if (!selectedDispositif) return;
        if (!editFormData.devEUI || !editFormData.nomCentreDeSante || !editFormData.appEUI || !editFormData.appKey) {
            showToast('Veuillez remplir les champs obligatoires (DevEUI, AppEUI, AppKey, Centre)', 'warning');
            return;
        }

        if (editFormData.devEUI.length !== 16) {
            showToast('Le DevEUI doit contenir exactement 16 caractères hexadécimaux', 'warning');
            return;
        }

        if (editFormData.appEUI.length !== 16) {
            showToast('L\'AppEUI doit contenir exactement 16 caractères hexadécimaux', 'warning');
            return;
        }

        const hexRegex = /^[0-9A-Fa-f]+$/;
        if (!hexRegex.test(editFormData.devEUI) || !hexRegex.test(editFormData.appEUI) || !hexRegex.test(editFormData.appKey)) {
            showToast('Les champs DevEUI, AppEUI et AppKey doivent uniquement contenir des caractères hexadécimaux (0-9, A-F)', 'warning');
            return;
        }

        if (editFormData.contact && editFormData.contact !== 'Non défini' && !editFormData.contact.startsWith('+')) {
            showToast('Le numéro de contact doit être au format international (commençant par +)', 'warning');
            return;
        }

        try {
            setSaving(true);
            const updated = await dispositifsApi.update(selectedDispositif.id, {
                devEUI: editFormData.devEUI,
                appEUI: editFormData.appEUI,
                appKey: editFormData.appKey,
                nomCentreDeSante: editFormData.nomCentreDeSante,
                localisation: editFormData.localisation,
                contact: editFormData.contact,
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
        if (!newDispositif.devEUI || !newDispositif.appEUI || !newDispositif.appKey) {
            showToast('Veuillez remplir les champs DevEUI, AppEUI et AppKey', 'warning');
            return;
        }

        if (newDispositif.devEUI.length !== 16) {
            showToast('Le DevEUI doit faire 16 caractères', 'warning');
            return;
        }

        if (newDispositif.appEUI.length !== 16) {
            showToast('L\'AppEUI doit faire 16 caractères', 'warning');
            return;
        }

        if (newDispositif.appKey.length !== 32) {
            showToast('L\'AppKey doit faire 32 caractères', 'warning');
            return;
        }

        const hexRegex = /^[0-9A-Fa-f]+$/;
        if (!hexRegex.test(newDispositif.devEUI) || !hexRegex.test(newDispositif.appEUI) || !hexRegex.test(newDispositif.appKey)) {
            showToast('Les identifiants LoRaWAN doivent être en hexadécimal (0-9, A-F)', 'warning');
            return;
        }

        try {
            setSaving(true);
            const created = await dispositifsApi.create({
                devEUI: newDispositif.devEUI,
                appEUI: newDispositif.appEUI,
                appKey: newDispositif.appKey,
                nomCentreDeSante: newDispositif.nomCentreDeSante,
                localisation: newDispositif.localisation,
                contact: newDispositif.contact
            });
            setDispositifs(prev => [...prev, created]);
            setNewDispositif({
                devEUI: '',
                appEUI: '0000000000000000',
                appKey: '',
                nomCentreDeSante: 'Non défini',
                localisation: 'Non défini',
                contact: 'Non défini'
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
            showToast('Veuillez sélectionner un administrateur', 'warning');
            return;
        }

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
        setDeviceToActivate(dispositif);
        setShowActivateModal(true);
    };

    const confirmActivation = async () => {
        if (!deviceToActivate || !activationInfirmierId) return;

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
        if (!newInfirmier.nom || !newInfirmier.prenom || !newInfirmier.telephone1 || !newInfirmier.zoneAffectation) {
            showToast('Veuillez remplir tous les champs obligatoires de l\'infirmier', 'warning');
            return;
        }

        if (!newInfirmier.telephone1.startsWith('+237')) {
            showToast('Le numéro de téléphone doit commencer par +237', 'warning');
            return;
        }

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
                <AdminSidebar />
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

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <AdminSidebar />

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
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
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
                                <option value="maintenance">Maintenance</option>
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
                                                    <span className="capitalize">{dispositif.statut.replace('_', ' ')}</span>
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
                                            onChange={(e) => setNewDispositif({ ...newDispositif, devEUI: e.target.value })}
                                            placeholder="A84041..."
                                            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                                        />
                                        <button
                                            onClick={() => setNewDispositif({ ...newDispositif, devEUI: generateDevEUI() })}
                                            className="p-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors group"
                                            title="Générer automatiquement"
                                        >
                                            <RefreshCw className="w-5 h-5 text-primary-600 group-hover:rotate-180 transition-transform duration-500" />
                                        </button>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">AppEUI</label>
                                    <input
                                        type="text"
                                        value={newDispositif.appEUI}
                                        onChange={(e) => setNewDispositif({ ...newDispositif, appEUI: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">AppKey</label>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={newDispositif.appKey}
                                            onChange={(e) => setNewDispositif({ ...newDispositif, appKey: e.target.value })}
                                            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                                        />
                                        <button
                                            onClick={() => setNewDispositif({ ...newDispositif, appKey: generateAppKey() })}
                                            className="p-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors group"
                                            title="Générer automatiquement"
                                        >
                                            <RefreshCw className="w-5 h-5 text-primary-600 group-hover:rotate-180 transition-transform duration-500" />
                                        </button>
                                    </div>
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
                                        onChange={(e) => setEditFormData({ ...editFormData, devEUI: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">AppEUI</label>
                                    <input
                                        type="text"
                                        value={editFormData.appEUI}
                                        onChange={(e) => setEditFormData({ ...editFormData, appEUI: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">AppKey</label>
                                    <input
                                        type="text"
                                        value={editFormData.appKey}
                                        onChange={(e) => setEditFormData({ ...editFormData, appKey: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                                    />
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
                                                <input
                                                    type="text"
                                                    placeholder="Prénom"
                                                    value={newInfirmier.prenom}
                                                    onChange={(e) => setNewInfirmier({ ...newInfirmier, prenom: e.target.value })}
                                                    className="px-3 py-2 text-sm border rounded-lg dark:bg-gray-700"
                                                />
                                                <input
                                                    type="text"
                                                    placeholder="Nom"
                                                    value={newInfirmier.nom}
                                                    onChange={(e) => setNewInfirmier({ ...newInfirmier, nom: e.target.value })}
                                                    className="px-3 py-2 text-sm border rounded-lg dark:bg-gray-700"
                                                />
                                            </div>
                                            <input
                                                type="tel"
                                                placeholder="Téléphone (+237...)"
                                                value={newInfirmier.telephone1}
                                                onChange={(e) => setNewInfirmier({ ...newInfirmier, telephone1: e.target.value })}
                                                className="w-full px-3 py-2 text-sm border rounded-lg dark:bg-gray-700"
                                            />
                                            <input
                                                type="text"
                                                placeholder="Zone d'affectation"
                                                value={newInfirmier.zoneAffectation}
                                                onChange={(e) => setNewInfirmier({ ...newInfirmier, zoneAffectation: e.target.value })}
                                                className="w-full px-3 py-2 text-sm border rounded-lg dark:bg-gray-700"
                                            />
                                            <button
                                                type="button"
                                                onClick={createInlineInfirmier}
                                                disabled={creatingInfirmier}
                                                className="w-full py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium disabled:opacity-50"
                                            >
                                                {creatingInfirmier ? 'Création...' : 'Créer et Assigné'}
                                            </button>
                                        </div>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Centre de Santé</label>
                                    <input
                                        type="text"
                                        value={editFormData.nomCentreDeSante}
                                        onChange={(e) => setEditFormData({ ...editFormData, nomCentreDeSante: e.target.value })}
                                        disabled={user?.role === 'SUPER_ADMIN'}
                                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none disabled:opacity-50 disabled:bg-gray-100"
                                    />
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
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Contact Centre</label>
                                    <input
                                        type="tel"
                                        value={editFormData.contact}
                                        onChange={(e) => setEditFormData({ ...editFormData, contact: e.target.value })}
                                        disabled={user?.role === 'SUPER_ADMIN'}
                                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none disabled:opacity-50 disabled:bg-gray-100"
                                    />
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
                                    <div className="flex gap-2">
                                        <select
                                            value={activationInfirmierId}
                                            onChange={(e) => setActivationInfirmierId(e.target.value)}
                                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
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
                                            onClick={() => setShowCreateInfirmier(!showCreateInfirmier)}
                                            className="px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm whitespace-nowrap"
                                        >
                                            {showCreateInfirmier ? 'Annuler' : 'Créer nouveau'}
                                        </button>
                                    </div>
                                    {showCreateInfirmier && (
                                        <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg space-y-3">
                                            <div className="grid grid-cols-2 gap-2">
                                                <input
                                                    type="text"
                                                    placeholder="Prénom"
                                                    value={newInfirmier.prenom}
                                                    onChange={(e) => setNewInfirmier({ ...newInfirmier, prenom: e.target.value })}
                                                    className="px-3 py-2 text-sm border rounded-lg dark:bg-gray-700"
                                                />
                                                <input
                                                    type="text"
                                                    placeholder="Nom"
                                                    value={newInfirmier.nom}
                                                    onChange={(e) => setNewInfirmier({ ...newInfirmier, nom: e.target.value })}
                                                    className="px-3 py-2 text-sm border rounded-lg dark:bg-gray-700"
                                                />
                                            </div>
                                            <input
                                                type="tel"
                                                placeholder="Téléphone (+237...)"
                                                value={newInfirmier.telephone1}
                                                onChange={(e) => setNewInfirmier({ ...newInfirmier, telephone1: e.target.value })}
                                                className="w-full px-3 py-2 text-sm border rounded-lg dark:bg-gray-700"
                                            />
                                            <input
                                                type="text"
                                                placeholder="Zone d'affectation"
                                                value={newInfirmier.zoneAffectation}
                                                onChange={(e) => setNewInfirmier({ ...newInfirmier, zoneAffectation: e.target.value })}
                                                className="w-full px-3 py-2 text-sm border rounded-lg dark:bg-gray-700"
                                            />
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
                                        onChange={(e) => setAttribuerAdminId(e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                                    >
                                        <option value="">Choisir un administrateur...</option>
                                        {administrateurs.map(admin => (
                                            <option key={admin.id} value={admin.id}>
                                                {admin.nom} ({admin.email})
                                            </option>
                                        ))}
                                    </select>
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
        </div >
    );
}
