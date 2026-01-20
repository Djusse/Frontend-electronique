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
    Calendar, Wifi, WifiOff, Wrench, Trash2, Cpu, User, Loader2, Clock, CheckCircle, Pencil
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
    const [newInfirmier, setNewInfirmier] = useState({
        nom: '',
        prenom: '',
        telephone1: '',
        telephone2: '',
        zoneAffectation: ''
    });
    const [creatingInfirmier, setCreatingInfirmier] = useState(false);
    const [newDispositif, setNewDispositif] = useState({
        codeDispositif: '',
        devEUI: '',
        infirmierId: '',
        nomCentreDeSante: '',
        localisation: '',
        contact: ''
    });
    const [showEditModal, setShowEditModal] = useState(false);
    const [editFormData, setEditFormData] = useState({
        codeDispositif: '',
        devEUI: '',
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
            const [disposData, infData] = await Promise.all([
                dispositifsApi.getAll(adminId),
                infirmiersApi.getAll(adminId)
            ]);
            setDispositifs(disposData);
            setInfirmiers(infData);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erreur lors du chargement');
        } finally {
            setLoading(false);
        }
    };

    if (!isAuthenticated || (user?.role !== 'ADMIN' && user?.role !== 'SUPER_ADMIN')) {
        return null;
    }

    const filteredDispositifs = dispositifs.filter(d =>
        `${d.codeDispositif} ${d.nomCentreDeSante} ${d.localisation}`.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getStatusIcon = (statut: string) => {
        switch (statut) {
            case 'actif': return <Wifi className="w-5 h-5 text-green-500" />;
            case 'inactif': return <WifiOff className="w-5 h-5 text-gray-500" />;
            case 'maintenance': return <Wrench className="w-5 h-5 text-yellow-500" />;
            case 'en_attente': return <Clock className="w-5 h-5 text-blue-500" />;
            default: return <Activity className="w-5 h-5" />;
        }
    };

    const getStatusColor = (statut: string) => {
        switch (statut) {
            case 'actif': return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400';
            case 'inactif': return 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400';
            case 'maintenance': return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400';
            case 'en_attente': return 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400';
            default: return 'bg-gray-100 text-gray-600';
        }
    };

    const changeStatus = async (id: number, newStatus: 'actif' | 'inactif' | 'maintenance' | 'en_attente') => {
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
            codeDispositif: dispositif.codeDispositif,
            devEUI: dispositif.devEUI || '',
            infirmierId: dispositif.infirmierId?.toString() || '',
            nomCentreDeSante: dispositif.nomCentreDeSante,
            localisation: dispositif.localisation,
            contact: dispositif.contact
        });
        setShowEditModal(true);
    };

    const updateDispositif = async () => {
        if (!selectedDispositif) return;
        if (!editFormData.codeDispositif || !editFormData.nomCentreDeSante) {
            showToast('Veuillez remplir les champs obligatoires', 'warning');
            return;
        }

        try {
            setSaving(true);
            const updated = await dispositifsApi.update(selectedDispositif.id, {
                codeDispositif: editFormData.codeDispositif,
                devEUI: editFormData.devEUI || undefined,
                infirmierLocalId: editFormData.infirmierId ? parseInt(editFormData.infirmierId) : undefined,
                nomCentreDeSante: editFormData.nomCentreDeSante,
                localisation: editFormData.localisation,
                contact: editFormData.contact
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
        if (!newDispositif.codeDispositif || !newDispositif.nomCentreDeSante) {
            showToast('Veuillez remplir les champs obligatoires', 'warning');
            return;
        }

        try {
            setSaving(true);
            const adminId = user?.role === 'ADMIN' ? (typeof user.id === 'string' ? parseInt(user.id) : user.id) : undefined;
            const created = await dispositifsApi.create({
                codeDispositif: newDispositif.codeDispositif,
                devEUI: newDispositif.devEUI || undefined,
                nomCentreDeSante: newDispositif.nomCentreDeSante,
                localisation: newDispositif.localisation,
                contact: newDispositif.contact,
                infirmierLocalId: newDispositif.infirmierId ? parseInt(newDispositif.infirmierId) : undefined,
                administrateurId: adminId
            });
            setDispositifs(prev => [...prev, created]);
            setNewDispositif({ codeDispositif: '', devEUI: '', infirmierId: '', nomCentreDeSante: '', localisation: '', contact: '' });
            setShowAddModal(false);
            showToast('Dispositif ajouté avec succès', 'success');
        } catch (err) {
            showToast('Erreur: ' + (err instanceof Error ? err.message : 'Erreur inconnue'), 'error');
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

        // Validation Format International (+237)
        const phoneRegex = /^\+237[0-9]{9}$/;
        // Simple check: starts with +237
        if (!newInfirmier.telephone1.startsWith('+237')) {
            showToast('Le numéro de téléphone doit commencer par +237 (ex: +237612345678)', 'warning');
            return;
        }
        if (newInfirmier.telephone1.length < 13) { // +237 + 9 digits = 13 chars
            showToast('Le numéro de téléphone semble trop court (format: +237XXXXXXXXX)', 'warning');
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

            // Add to list and auto-select
            setInfirmiers(prev => [...prev, created]);

            // Auto-fill and select
            setNewDispositif(prev => ({
                ...prev,
                infirmierId: String(created.id),
                contact: created.telephone1 // Auto-fill contact
            }));

            // Reset form and hide
            setNewInfirmier({ nom: '', prenom: '', telephone1: '', telephone2: '', zoneAffectation: '' });
            setShowCreateInfirmier(false);
            showToast('Infirmier créé et assigné', 'success');
        } catch (err) {
            showToast('Erreur: ' + (err instanceof Error ? err.message : 'Erreur lors de la création'), 'error');
        } finally {
            setCreatingInfirmier(false);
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
                            Gérez les dispositifs IoT déployés
                        </p>
                    </div>
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="flex items-center space-x-2 px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors shadow-lg"
                    >
                        <Plus className="w-5 h-5" />
                        <span>Ajouter un dispositif</span>
                    </button>
                </div>

                {/* Stats rapides */}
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
                            <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-xl flex items-center justify-center">
                                <Wrench className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {dispositifs.filter(d => d.statut === 'maintenance').length}
                                </p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">En maintenance</p>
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
                    <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Rechercher un dispositif..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-12 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none text-gray-900 dark:text-white"
                            />
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-gray-700/50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Dispositif
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Centre / Localisation
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Infirmier
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Patients
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Statut
                                    </th>
                                    <th className="px-6 py-4 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                {filteredDispositifs.map((dispositif) => (
                                    <tr key={dispositif.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                                        {/* Dispositif */}
                                        <td className="px-6 py-4">
                                            <div className="flex items-center space-x-4">
                                                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                                                    <Activity className="w-6 h-6 text-white" />
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-gray-900 dark:text-white">
                                                        {dispositif.codeDispositif}
                                                    </p>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                                        <Cpu className="w-3 h-3" />
                                                        {dispositif.devEUI || 'DevEUI non défini'}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        {/* Centre */}
                                        <td className="px-6 py-4">
                                            <div className="space-y-1">
                                                <p className="text-sm font-medium text-gray-900 dark:text-white">{dispositif.nomCentreDeSante}</p>
                                                <div className="flex items-center space-x-1 text-xs text-gray-500 dark:text-gray-400">
                                                    <MapPin className="w-3 h-3" />
                                                    <span>{dispositif.localisation}</span>
                                                </div>
                                            </div>
                                        </td>
                                        {/* Infirmier */}
                                        <td className="px-6 py-4">
                                            <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                                                <User className="w-4 h-4" />
                                                <span>{dispositif.infirmierNom || getInfirmierName(dispositif.infirmierId)}</span>
                                            </div>
                                        </td>
                                        {/* Patients */}
                                        <td className="px-6 py-4">
                                            <span className="text-xl font-bold text-gray-900 dark:text-white">{dispositif.nombrePatients}</span>
                                        </td>
                                        {/* Statut */}
                                        <td className="px-6 py-4">
                                            <select
                                                value={dispositif.statut}
                                                onChange={(e) => changeStatus(dispositif.id, e.target.value as 'actif' | 'inactif' | 'maintenance' | 'en_attente')}
                                                className={`px-3 py-1.5 rounded-full text-xs font-medium border-0 cursor-pointer focus:ring-2 focus:ring-offset-2 ${getStatusColor(dispositif.statut)}`}
                                            >
                                                <option value="actif">Actif</option>
                                                <option value="en_attente">En attente</option>
                                                <option value="maintenance">Maintenance</option>
                                                <option value="inactif">Inactif</option>
                                            </select>
                                        </td>
                                        {/* Actions */}
                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-center space-x-2">
                                                {/* Activate if en_attente */}
                                                {dispositif.statut === 'en_attente' && (
                                                    <button
                                                        onClick={() => handleRunActivation(dispositif)}
                                                        className="w-9 h-9 rounded-lg flex items-center justify-center bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"
                                                        title="Activer le dispositif"
                                                    >
                                                        <CheckCircle className="w-4 h-4" />
                                                    </button>
                                                )}
                                                {/* Edit */}
                                                <button
                                                    onClick={() => openEditModal(dispositif)}
                                                    className="w-9 h-9 rounded-lg flex items-center justify-center bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-900/40 transition-colors"
                                                    title="Modifier"
                                                >
                                                    <Pencil className="w-4 h-4" />
                                                </button>
                                                {/* Delete */}
                                                <button
                                                    onClick={() => confirmDelete(dispositif.id)}
                                                    className="w-9 h-9 rounded-lg flex items-center justify-center bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
                                                    title="Supprimer"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Empty state */}
                    {filteredDispositifs.length === 0 && (
                        <div className="p-12 text-center">
                            <Activity className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                            <p className="text-gray-500 dark:text-gray-400">
                                {searchTerm ? 'Aucun dispositif trouvé pour cette recherche' : 'Aucun dispositif enregistré'}
                            </p>
                        </div>
                    )}
                </div>
            </main>

            {/* Modal Ajouter */}
            {showAddModal && (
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
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Code du Dispositif</label>
                                <input
                                    type="text"
                                    value={newDispositif.codeDispositif}
                                    onChange={(e) => setNewDispositif({ ...newDispositif, codeDispositif: e.target.value })}
                                    placeholder="DISP-XXX-000"
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">DevEUI (LoRaWAN)</label>
                                <input
                                    type="text"
                                    value={newDispositif.devEUI}
                                    onChange={(e) => setNewDispositif({ ...newDispositif, devEUI: e.target.value })}
                                    placeholder="A84041..."
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Infirmier Local <span className="text-gray-400 text-xs font-normal">(Optionnel pour mise en attente)</span>
                                </label>
                                <div className="flex gap-2">
                                    <select
                                        value={newDispositif.infirmierId}
                                        onChange={(e) => {
                                            const selectedId = e.target.value;
                                            const selectedInf = infirmiers.find(i => String(i.id) === selectedId);
                                            setNewDispositif({
                                                ...newDispositif,
                                                infirmierId: selectedId,
                                                contact: selectedInf ? selectedInf.telephone1 : newDispositif.contact
                                            });
                                        }}
                                        className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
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
                                        {showCreateInfirmier ? 'Annuler' : '+ Nouveau'}
                                    </button>
                                </div>

                                {/* Inline Infirmier Creation Form */}
                                {showCreateInfirmier && (
                                    <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                                        <h4 className="font-medium text-green-800 dark:text-green-300 mb-3 flex items-center gap-2">
                                            <User className="w-4 h-4" />
                                            Créer un nouvel infirmier
                                        </h4>
                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Prénom *</label>
                                                <input
                                                    type="text"
                                                    value={newInfirmier.prenom}
                                                    onChange={(e) => setNewInfirmier({ ...newInfirmier, prenom: e.target.value })}
                                                    className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                                    placeholder="Prénom"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Nom *</label>
                                                <input
                                                    type="text"
                                                    value={newInfirmier.nom}
                                                    onChange={(e) => setNewInfirmier({ ...newInfirmier, nom: e.target.value })}
                                                    className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                                    placeholder="Nom"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Téléphone 1 *</label>
                                                <input
                                                    type="tel"
                                                    value={newInfirmier.telephone1}
                                                    onChange={(e) => setNewInfirmier({ ...newInfirmier, telephone1: e.target.value })}
                                                    className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                                    placeholder="+237..."
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Téléphone 2</label>
                                                <input
                                                    type="tel"
                                                    value={newInfirmier.telephone2}
                                                    onChange={(e) => setNewInfirmier({ ...newInfirmier, telephone2: e.target.value })}
                                                    className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                                    placeholder="Optionnel"
                                                />
                                            </div>
                                            <div className="col-span-2">
                                                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Zone d'affectation *</label>
                                                <input
                                                    type="text"
                                                    value={newInfirmier.zoneAffectation}
                                                    onChange={(e) => setNewInfirmier({ ...newInfirmier, zoneAffectation: e.target.value })}
                                                    className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                                    placeholder="Ex: Village Bamendjou"
                                                />
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={createInlineInfirmier}
                                            disabled={creatingInfirmier}
                                            className="mt-3 w-full py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 text-sm font-medium flex items-center justify-center gap-2"
                                        >
                                            {creatingInfirmier ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                    Création...
                                                </>
                                            ) : (
                                                'Créer et sélectionner'
                                            )}
                                        </button>
                                    </div>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Centre de Santé</label>
                                <input
                                    type="text"
                                    value={newDispositif.nomCentreDeSante}
                                    onChange={(e) => setNewDispositif({ ...newDispositif, nomCentreDeSante: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Localisation</label>
                                <input
                                    type="text"
                                    value={newDispositif.localisation}
                                    onChange={(e) => setNewDispositif({ ...newDispositif, localisation: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Contact Centre</label>
                                <input
                                    type="tel"
                                    value={newDispositif.contact}
                                    onChange={(e) => setNewDispositif({ ...newDispositif, contact: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                                />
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
            )}

            {/* Edit Dispositif Modal */}
            {showEditModal && selectedDispositif && (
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
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Code Dispositif</label>
                                <input
                                    type="text"
                                    value={editFormData.codeDispositif}
                                    onChange={(e) => setEditFormData({ ...editFormData, codeDispositif: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">DevEUI (LoRaWAN)</label>
                                <input
                                    type="text"
                                    value={editFormData.devEUI}
                                    onChange={(e) => setEditFormData({ ...editFormData, devEUI: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                                    placeholder="Optionnel"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Infirmier responsable</label>
                                <select
                                    value={editFormData.infirmierId}
                                    onChange={(e) => setEditFormData({ ...editFormData, infirmierId: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                                >
                                    <option value="">Sélectionner un infirmier</option>
                                    {infirmiers.map(inf => (
                                        <option key={inf.id} value={inf.id}>
                                            {inf.prenom} {inf.nom}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Centre de Santé</label>
                                <input
                                    type="text"
                                    value={editFormData.nomCentreDeSante}
                                    onChange={(e) => setEditFormData({ ...editFormData, nomCentreDeSante: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Localisation</label>
                                <input
                                    type="text"
                                    value={editFormData.localisation}
                                    onChange={(e) => setEditFormData({ ...editFormData, localisation: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Contact Centre</label>
                                <input
                                    type="tel"
                                    value={editFormData.contact}
                                    onChange={(e) => setEditFormData({ ...editFormData, contact: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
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
            )}

            {/* Modal Activation */}
            {showActivateModal && (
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
                                Pour activer le dispositif <strong>{deviceToActivate?.codeDispositif}</strong>, vous devez lui assigner un infirmier responsable.
                            </p>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Infirmier Responsable <span className="text-red-500">*</span>
                                </label>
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
                            </div>
                        </div>
                        <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3">
                            <button onClick={() => setShowActivateModal(false)} className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                                Annuler
                            </button>
                            <button
                                onClick={confirmActivation}
                                disabled={!activationInfirmierId}
                                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <CheckCircle className="w-4 h-4" />
                                <span>Confirmer l'activation</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-sm">
                        <div className="p-6 text-center">
                            <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Trash2 className="w-6 h-6 text-red-600 dark:text-red-400" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Confirmer la suppression</h3>
                            <p className="text-gray-500 dark:text-gray-400 mb-6">
                                Êtes-vous sûr de vouloir supprimer ce dispositif ? Cette action est irréversible et supprimera toutes les données associées.
                            </p>
                            <div className="flex justify-center space-x-3">
                                <button
                                    onClick={() => setShowDeleteModal(false)}
                                    className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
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
            )}
        </div>
    );
}
