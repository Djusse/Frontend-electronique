'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { AdminSidebar } from '@/components/AdminSidebar';
import { useToast } from '@/lib/ToastContext';
import { Infirmier, Genre } from '@/lib/mockData';
import { infirmiersApi, dispositifsApi, smsApi, SmsMessage } from '@/lib/adminApi';
import {
    Plus, X, Save, Search, UserCheck, UserX,
    Phone, MapPin, Trash2, Users, Stethoscope, Loader2,
    MessageSquare, Send, Pencil, History, Clock
} from 'lucide-react';
import { PhoneInput, isValidInternationalPhone } from '@/components/PhoneInput';

export default function InfirmiersPage() {
    const { user, isAuthenticated } = useAuth();
    const { showToast } = useToast();
    const router = useRouter();
    const [infirmiers, setInfirmiers] = useState<Infirmier[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [selectedInfirmier, setSelectedInfirmier] = useState<Infirmier | null>(null);
    const [saving, setSaving] = useState(false);
    const [newInfirmier, setNewInfirmier] = useState({
        nom: '', prenom: '', telephone1: '', telephone2: '', zoneAffectation: '', genre: '' as Genre | ''
    });
    const [showSmsModal, setShowSmsModal] = useState(false);
    const [smsMessage, setSmsMessage] = useState('');
    const [sendingSms, setSendingSms] = useState(false);
    const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editFormData, setEditFormData] = useState({
        nom: '', prenom: '', telephone1: '', telephone2: '', zoneAffectation: '', genre: '' as Genre | ''
    });
    const [showSmsHistoryModal, setShowSmsHistoryModal] = useState(false);
    const [smsHistory, setSmsHistory] = useState<SmsMessage[]>([]);
    const [loadingSmsHistory, setLoadingSmsHistory] = useState(false);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        if (!isAuthenticated || user?.role !== 'ADMIN') {
            router.push('/login');
            return;
        }
        fetchInfirmiers();
    }, [isAuthenticated, user, router]);

    const fetchInfirmiers = async () => {
        try {
            setLoading(true);
            setError(null);
            const adminId = user?.role === 'ADMIN' ? (typeof user.id === 'string' ? parseInt(user.id) : user.id) : undefined;

            const [infirmiersData, dispositifsData] = await Promise.all([
                infirmiersApi.getAll(adminId),
                dispositifsApi.getAll(adminId)
            ]);

            const now = new Date().getTime();
            const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;

            // Vérification de l'état de santé des infirmiers (Règle des 7 jours)
            const updatedInfirmiers = await Promise.all(infirmiersData.map(async (inf) => {
                const myDevices = dispositifsData.filter(d => d.infirmierId === inf.id);

                // Si l'infirmier n'a pas de dispositifs, on ne change pas son statut automatiquement ici
                if (myDevices.length === 0) return inf;

                const hasRecentData = myDevices.some(d => {
                    if (!d.derniereMesure) return false;
                    const lastMs = new Date(d.derniereMesure).getTime();
                    return (now - lastMs) < sevenDaysMs;
                });

                if (hasRecentData && inf.statut !== 'actif') {
                    return await infirmiersApi.updateStatut(inf.id, 'actif');
                } else if (!hasRecentData && inf.statut === 'actif') {
                    // Si aucune donnée depuis 7 jours, il devient inactif
                    return await infirmiersApi.updateStatut(inf.id, 'inactif');
                }

                return inf;
            }));

            setInfirmiers(updatedInfirmiers);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erreur lors du chargement');
        } finally {
            setLoading(false);
        }
    };

    if (!isAuthenticated || user?.role !== 'ADMIN') {
        return null;
    }

    const filteredInfirmiers = infirmiers.filter(i =>
        `${i.nom} ${i.prenom} ${i.zoneAffectation}`.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const toggleStatus = async (id: number) => {
        const infirmier = infirmiers.find(i => i.id === id);
        if (!infirmier) return;

        if (infirmier.statut === 'actif') {
            showToast("Le passage à 'Inactif' est automatique après 7 jours sans données.", "info");
            return;
        }

        // Si on veut forcer le passage à actif manuellement (pourrait être utile)
        try {
            setSaving(true);
            const updated = await infirmiersApi.updateStatut(id, 'actif');
            setInfirmiers(prev => prev.map(i => i.id === id ? updated : i));
            showToast('Infirmier activé manuellement', 'success');
        } catch (err) {
            showToast('Erreur: ' + (err instanceof Error ? err.message : 'Erreur inconnue'), 'error');
        } finally {
            setSaving(false);
        }
    };

    const deleteInfirmier = async (id: number) => {
        try {
            setSaving(true);
            await infirmiersApi.delete(id);
            setInfirmiers(prev => prev.filter(i => i.id !== id));
            setSelectedInfirmier(null);
            setDeleteConfirmId(null);
            showToast('Infirmier supprimé avec succès', 'success');
        } catch (err) {
            showToast('Erreur: ' + (err instanceof Error ? err.message : 'Erreur inconnue'), 'error');
        } finally {
            setSaving(false);
        }
    };

    const handleSendSms = async () => {
        if (!selectedInfirmier || !smsMessage.trim()) return;

        try {
            setSendingSms(true);
            const adminId = user?.id ? (typeof user.id === 'string' ? parseInt(user.id) : user.id) : 0;
            await smsApi.send(selectedInfirmier.id, smsMessage.trim(), adminId);
            showToast(`SMS envoyé à ${selectedInfirmier.prenom} ${selectedInfirmier.nom}`, 'success');
            setSmsMessage('');
            setShowSmsModal(false);
        } catch (err) {
            showToast('Erreur: ' + (err instanceof Error ? err.message : 'Erreur inconnue'), 'error');
        } finally {
            setSendingSms(false);
        }
    };

    const fetchSmsHistory = async (infirmierId: number) => {
        try {
            setLoadingSmsHistory(true);
            const history = await smsApi.getHistory(infirmierId);
            setSmsHistory(history);
            setShowSmsHistoryModal(true);
        } catch (err) {
            showToast('Erreur: ' + (err instanceof Error ? err.message : 'Erreur inconnue'), 'error');
        } finally {
            setLoadingSmsHistory(false);
        }
    };

    const openEditModal = (infirmier: Infirmier) => {
        setEditFormData({
            nom: infirmier.nom,
            prenom: infirmier.prenom,
            telephone1: infirmier.telephone1,
            telephone2: infirmier.telephone2 || '',
            zoneAffectation: infirmier.zoneAffectation,
            genre: infirmier.genre || ''
        });
        setShowEditModal(true);
    };

    const updateInfirmier = async () => {
        if (!selectedInfirmier) return;
        const errors: Record<string, string> = {};
        if (!editFormData.nom) errors.nom = 'Le nom est obligatoire';
        if (!editFormData.prenom) errors.prenom = 'Le prénom est obligatoire';
        if (!editFormData.telephone1) errors.telephone1 = 'Le téléphone est obligatoire';
        else if (!isValidInternationalPhone(editFormData.telephone1)) errors.telephone1 = 'Format international requis (+237...)';

        if (editFormData.telephone2 && !isValidInternationalPhone(editFormData.telephone2)) {
            errors.telephone2 = 'Format international requis (+237...)';
        }

        if (Object.keys(errors).length > 0) {
            setFieldErrors(errors);
            return;
        }

        setFieldErrors({});

        try {
            setSaving(true);
            const updated = await infirmiersApi.update(selectedInfirmier.id, {
                nom: editFormData.nom,
                prenom: editFormData.prenom,
                telephone1: editFormData.telephone1,
                telephone2: editFormData.telephone2 || undefined,
                zoneAffectation: editFormData.zoneAffectation
            });
            setInfirmiers(prev => prev.map(i => i.id === selectedInfirmier.id ? updated : i));
            setSelectedInfirmier(updated);
            setShowEditModal(false);
            showToast('Infirmier mis à jour avec succès', 'success');
        } catch (err) {
            showToast('Erreur: ' + (err instanceof Error ? err.message : 'Erreur inconnue'), 'error');
        } finally {
            setSaving(false);
        }
    };

    const addInfirmier = async () => {
        const errors: Record<string, string> = {};
        if (!newInfirmier.nom) errors.nom = 'Le nom est obligatoire';
        if (!newInfirmier.prenom) errors.prenom = 'Le prénom est obligatoire';
        if (!newInfirmier.zoneAffectation) errors.zoneAffectation = 'La zone est obligatoire';
        if (!newInfirmier.telephone1) errors.telephone1 = 'Le téléphone est obligatoire';
        else if (!isValidInternationalPhone(newInfirmier.telephone1)) errors.telephone1 = 'Format international requis (+237...)';

        if (newInfirmier.telephone2 && !isValidInternationalPhone(newInfirmier.telephone2)) {
            errors.telephone2 = 'Format international requis (+237...)';
        }

        if (Object.keys(errors).length > 0) {
            setFieldErrors(errors);
            return;
        }

        setFieldErrors({});

        try {
            setSaving(true);
            const adminId = user?.role === 'ADMIN' ? (typeof user.id === 'string' ? parseInt(user.id) : user.id) : undefined;
            const created = await infirmiersApi.create({
                nom: newInfirmier.nom,
                prenom: newInfirmier.prenom,
                telephone1: newInfirmier.telephone1,
                telephone2: newInfirmier.telephone2 || undefined,
                zoneAffectation: newInfirmier.zoneAffectation,
                genre: newInfirmier.genre || undefined,
                administrateurId: adminId
            });
            setInfirmiers(prev => [...prev, created]);
            setNewInfirmier({ nom: '', prenom: '', telephone1: '', telephone2: '', zoneAffectation: '', genre: '' });
            setShowAddModal(false);
            showToast('Infirmier ajouté avec succès', 'success');
        } catch (err) {
            showToast('Erreur: ' + (err instanceof Error ? err.message : 'Erreur inconnue'), 'error');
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
                        <p className="text-gray-600 dark:text-gray-400">Chargement des infirmiers...</p>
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
                        <button onClick={fetchInfirmiers} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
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
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Infirmiers</h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Gérez les infirmiers locaux et leurs zones d'affectation
                        </p>
                    </div>
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="flex items-center space-x-2 px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors shadow-lg"
                    >
                        <Plus className="w-5 h-5" />
                        <span>Ajouter un infirmier</span>
                    </button>
                </div>

                {/* Stats rapides */}
                <div className="grid grid-cols-3 gap-6 mb-8">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center">
                                <Users className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {infirmiers.length}
                                </p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Total Infirmiers</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
                                <UserCheck className="w-6 h-6 text-green-600 dark:text-green-400" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {infirmiers.filter(i => i.statut === 'actif').length}
                                </p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Actifs</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center">
                                <UserX className="w-6 h-6 text-gray-600 dark:text-gray-400" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {infirmiers.filter(i => i.statut === 'inactif').length}
                                </p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Inactifs</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Table des infirmiers */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden">
                    {/* Search bar */}
                    <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Rechercher un infirmier..."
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
                                        Infirmier
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Zone d'affectation
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Contact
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
                                {filteredInfirmiers.map((infirmier) => (
                                    <tr key={infirmier.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                                        {/* Infirmier */}
                                        <td className="px-6 py-4">
                                            <div className="flex items-center space-x-4">
                                                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-sm ${infirmier.statut === 'actif'
                                                    ? 'bg-gradient-to-br from-green-500 to-emerald-500'
                                                    : 'bg-gray-400'
                                                    }`}>
                                                    {infirmier.prenom[0]}{infirmier.nom[0]}
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-gray-900 dark:text-white">
                                                        {infirmier.prenom} {infirmier.nom}
                                                    </p>
                                                    <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                                        <Stethoscope className="w-3 h-3" />
                                                        Infirmier Local
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        {/* Zone */}
                                        <td className="px-6 py-4">
                                            <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
                                                <MapPin className="w-4 h-4" />
                                                <span>{infirmier.zoneAffectation}</span>
                                            </div>
                                        </td>
                                        {/* Contact */}
                                        <td className="px-6 py-4">
                                            <div className="space-y-1">
                                                <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                                                    <Phone className="w-4 h-4" />
                                                    <span>{infirmier.telephone1}</span>
                                                </div>
                                                {infirmier.telephone2 && (
                                                    <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-500">
                                                        <Phone className="w-4 h-4" />
                                                        <span>{infirmier.telephone2}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        {/* Statut */}
                                        <td className="px-6 py-4">
                                            <button
                                                onClick={() => toggleStatus(infirmier.id)}
                                                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${infirmier.statut === 'actif'
                                                    ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 hover:bg-green-200'
                                                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200'
                                                    }`}
                                            >
                                                {infirmier.statut === 'actif' ? '✓ Actif' : 'Inactif'}
                                            </button>
                                        </td>
                                        {/* Actions */}
                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-center space-x-2">
                                                {/* SMS */}
                                                <button
                                                    onClick={() => {
                                                        setSelectedInfirmier(infirmier);
                                                        setShowSmsModal(true);
                                                    }}
                                                    className="w-9 h-9 rounded-lg flex items-center justify-center bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"
                                                    title="Envoyer SMS"
                                                >
                                                    <MessageSquare className="w-4 h-4" />
                                                </button>
                                                {/* SMS History */}
                                                <button
                                                    onClick={() => {
                                                        setSelectedInfirmier(infirmier);
                                                        fetchSmsHistory(infirmier.id);
                                                    }}
                                                    disabled={loadingSmsHistory}
                                                    className="w-9 h-9 rounded-lg flex items-center justify-center bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 hover:bg-purple-100 dark:hover:bg-purple-900/40 transition-colors disabled:opacity-50"
                                                    title="Historique SMS"
                                                >
                                                    <History className="w-4 h-4" />
                                                </button>
                                                {/* Edit */}
                                                <button
                                                    onClick={() => {
                                                        setSelectedInfirmier(infirmier);
                                                        openEditModal(infirmier);
                                                    }}
                                                    className="w-9 h-9 rounded-lg flex items-center justify-center bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-900/40 transition-colors"
                                                    title="Modifier"
                                                >
                                                    <Pencil className="w-4 h-4" />
                                                </button>
                                                {/* Delete */}
                                                <button
                                                    onClick={() => setDeleteConfirmId(infirmier.id)}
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
                    {filteredInfirmiers.length === 0 && (
                        <div className="p-12 text-center">
                            <Users className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                            <p className="text-gray-500 dark:text-gray-400">
                                {searchTerm ? 'Aucun infirmier trouvé pour cette recherche' : 'Aucun infirmier enregistré'}
                            </p>
                        </div>
                    )}
                </div>
            </main>

            {/* Modal Ajouter */}
            {showAddModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md">
                        <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Ajouter un Infirmier</h3>
                            <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                                <X className="w-5 h-5 text-gray-500" />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Prénom *</label>
                                    <input
                                        type="text"
                                        value={newInfirmier.prenom}
                                        onChange={(e) => {
                                            setNewInfirmier({ ...newInfirmier, prenom: e.target.value });
                                            const newErrors = { ...fieldErrors };
                                            if (!e.target.value) newErrors.prenom = 'Le prénom est obligatoire';
                                            else delete newErrors.prenom;
                                            setFieldErrors(newErrors);
                                        }}
                                        className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none ${fieldErrors.prenom ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`}
                                    />
                                    {fieldErrors.prenom && <p className="mt-1 text-[10px] text-red-500 font-medium">{fieldErrors.prenom}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Nom *</label>
                                    <input
                                        type="text"
                                        value={newInfirmier.nom}
                                        onChange={(e) => {
                                            setNewInfirmier({ ...newInfirmier, nom: e.target.value });
                                            const newErrors = { ...fieldErrors };
                                            if (!e.target.value) newErrors.nom = 'Le nom est obligatoire';
                                            else delete newErrors.nom;
                                            setFieldErrors(newErrors);
                                        }}
                                        className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none ${fieldErrors.nom ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`}
                                    />
                                    {fieldErrors.nom && <p className="mt-1 text-[10px] text-red-500 font-medium">{fieldErrors.nom}</p>}
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Zone d'Affectation *</label>
                                <input
                                    type="text"
                                    value={newInfirmier.zoneAffectation}
                                    onChange={(e) => {
                                        setNewInfirmier({ ...newInfirmier, zoneAffectation: e.target.value });
                                        const newErrors = { ...fieldErrors };
                                        if (!e.target.value) newErrors.zoneAffectation = 'La zone est obligatoire';
                                        else delete newErrors.zoneAffectation;
                                        setFieldErrors(newErrors);
                                    }}
                                    className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none ${fieldErrors.zoneAffectation ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`}
                                    placeholder="Ex: Yaoundé - Mfoundi"
                                />
                                {fieldErrors.zoneAffectation && <p className="mt-1 text-[10px] text-red-500 font-medium">{fieldErrors.zoneAffectation}</p>}
                            </div>
                            <div>
                                <PhoneInput
                                    label="Téléphone 1 (GSM) *"
                                    value={newInfirmier.telephone1}
                                    onChange={(e) => {
                                        setNewInfirmier({ ...newInfirmier, telephone1: e.target.value });
                                        const newErrors = { ...fieldErrors };
                                        if (!e.target.value) newErrors.telephone1 = 'Le téléphone est obligatoire';
                                        else if (!isValidInternationalPhone(e.target.value)) newErrors.telephone1 = 'Format international requis (+237...)';
                                        else delete newErrors.telephone1;
                                        setFieldErrors(newErrors);
                                    }}
                                    error={fieldErrors.telephone1}
                                />
                            </div>
                            <div>
                                <PhoneInput
                                    label="Téléphone 2 (Optionnel)"
                                    value={newInfirmier.telephone2}
                                    onChange={(e) => {
                                        setNewInfirmier({ ...newInfirmier, telephone2: e.target.value });
                                        if (fieldErrors.telephone2) setFieldErrors({ ...fieldErrors, telephone2: '' });
                                    }}
                                    error={fieldErrors.telephone2}
                                />
                            </div>
                        </div>
                        <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3">
                            <button onClick={() => setShowAddModal(false)} className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                                Annuler
                            </button>
                            <button onClick={addInfirmier} className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">
                                <Save className="w-4 h-4" />
                                <span>Enregistrer</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {/* Modal SMS */}
            {showSmsModal && selectedInfirmier && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md">
                        <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Envoyer un SMS</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    À: {selectedInfirmier.prenom} {selectedInfirmier.nom} ({selectedInfirmier.telephone1})
                                </p>
                            </div>
                            <button onClick={() => setShowSmsModal(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                                <X className="w-5 h-5 text-gray-500" />
                            </button>
                        </div>
                        <div className="p-6">
                            <textarea
                                value={smsMessage}
                                onChange={(e) => setSmsMessage(e.target.value)}
                                placeholder="Rédigez votre message ici..."
                                className="w-full h-32 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white resize-none focus:ring-2 focus:ring-primary-500 outline-none"
                            ></textarea>
                            <div className="mt-4 flex justify-end space-x-3">
                                <button
                                    onClick={() => setShowSmsModal(false)}
                                    className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                                >
                                    Annuler
                                </button>
                                <button
                                    onClick={handleSendSms}
                                    disabled={!smsMessage.trim() || sendingSms}
                                    className="flex items-center space-x-2 px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {sendingSms ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <Send className="w-4 h-4" />
                                    )}
                                    <span>Envoyer</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteConfirmId !== null && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md animate-in fade-in zoom-in duration-200 p-6">
                        <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Trash2 className="w-8 h-8 text-red-600 dark:text-red-400" />
                        </div>
                        <h3 className="text-xl font-bold text-center text-gray-900 dark:text-white mb-2">
                            Confirmer la suppression ?
                        </h3>
                        <p className="text-center text-gray-500 dark:text-gray-400 mb-6">
                            Cette action est irréversible. L'infirmier et toutes ses données associées seront définitivement supprimés.
                        </p>
                        <div className="flex space-x-3">
                            <button
                                onClick={() => setDeleteConfirmId(null)}
                                className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={() => deleteInfirmier(deleteConfirmId)}
                                disabled={saving}
                                className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-colors disabled:opacity-50"
                            >
                                {saving ? 'Suppression...' : 'Supprimer'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Infirmier Modal */}
            {showEditModal && selectedInfirmier && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg animate-in fade-in zoom-in duration-200">
                        <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                Modifier l'infirmier
                            </h3>
                            <button
                                onClick={() => setShowEditModal(false)}
                                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                            >
                                <X className="w-5 h-5 text-gray-500" />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nom *</label>
                                    <input
                                        type="text"
                                        value={editFormData.nom}
                                        onChange={(e) => {
                                            setEditFormData({ ...editFormData, nom: e.target.value });
                                            if (fieldErrors.nom) setFieldErrors({ ...fieldErrors, nom: '' });
                                        }}
                                        className={`w-full px-4 py-2.5 rounded-xl border bg-white dark:bg-gray-700 focus:ring-2 focus:ring-primary-500 dark:text-white transition-all ${fieldErrors.nom ? 'border-red-500 ring-red-500' : 'border-gray-200 dark:border-gray-600'}`}
                                    />
                                    {fieldErrors.nom && <p className="mt-1 text-[10px] text-red-500 font-medium">{fieldErrors.nom}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Prénom *</label>
                                    <input
                                        type="text"
                                        value={editFormData.prenom}
                                        onChange={(e) => {
                                            setEditFormData({ ...editFormData, prenom: e.target.value });
                                            if (fieldErrors.prenom) setFieldErrors({ ...fieldErrors, prenom: '' });
                                        }}
                                        className={`w-full px-4 py-2.5 rounded-xl border bg-white dark:bg-gray-700 focus:ring-2 focus:ring-primary-500 dark:text-white transition-all ${fieldErrors.prenom ? 'border-red-500 ring-red-500' : 'border-gray-200 dark:border-gray-600'}`}
                                    />
                                    {fieldErrors.prenom && <p className="mt-1 text-[10px] text-red-500 font-medium">{fieldErrors.prenom}</p>}
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <PhoneInput
                                        label="Téléphone 1 *"
                                        value={editFormData.telephone1}
                                        onChange={(e) => {
                                            setEditFormData({ ...editFormData, telephone1: e.target.value });
                                            if (fieldErrors.telephone1) setFieldErrors({ ...fieldErrors, telephone1: '' });
                                        }}
                                        error={fieldErrors.telephone1}
                                    />
                                </div>
                                <div>
                                    <PhoneInput
                                        label="Téléphone 2"
                                        value={editFormData.telephone2}
                                        onChange={(e) => {
                                            setEditFormData({ ...editFormData, telephone2: e.target.value });
                                            if (fieldErrors.telephone2) setFieldErrors({ ...fieldErrors, telephone2: '' });
                                        }}
                                        error={fieldErrors.telephone2}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Zone d'affectation *</label>
                                <input
                                    type="text"
                                    value={editFormData.zoneAffectation}
                                    onChange={(e) => {
                                        setEditFormData({ ...editFormData, zoneAffectation: e.target.value });
                                        if (fieldErrors.zoneAffectation) setFieldErrors({ ...fieldErrors, zoneAffectation: '' });
                                    }}
                                    className={`w-full px-4 py-2.5 rounded-xl border bg-white dark:bg-gray-700 focus:ring-2 focus:ring-primary-500 dark:text-white transition-all ${fieldErrors.zoneAffectation ? 'border-red-500 ring-red-500' : 'border-gray-200 dark:border-gray-600'}`}
                                />
                                {fieldErrors.zoneAffectation && <p className="mt-1 text-[10px] text-red-500 font-medium">{fieldErrors.zoneAffectation}</p>}
                            </div>
                        </div>
                        <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3">
                            <button
                                onClick={() => setShowEditModal(false)}
                                className="px-5 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={updateInfirmier}
                                disabled={saving}
                                className="px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-xl transition-colors disabled:opacity-50 flex items-center space-x-2"
                            >
                                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                <span>{saving ? 'Enregistrement...' : 'Enregistrer'}</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* SMS History Modal */}
            {showSmsHistoryModal && selectedInfirmier && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg max-h-[80vh] flex flex-col animate-in fade-in zoom-in duration-200">
                        <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                    Historique SMS
                                </h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    {selectedInfirmier.prenom} {selectedInfirmier.nom}
                                </p>
                            </div>
                            <button
                                onClick={() => setShowSmsHistoryModal(false)}
                                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                            >
                                <X className="w-5 h-5 text-gray-500" />
                            </button>
                        </div>
                        <div className="flex-1 overflow-y-auto p-6">
                            {smsHistory.length === 0 ? (
                                <div className="text-center py-8">
                                    <MessageSquare className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                                    <p className="text-gray-500 dark:text-gray-400">
                                        Aucun SMS envoyé à cet infirmier
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {smsHistory.map((sms) => (
                                        <div
                                            key={sms.id}
                                            className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4"
                                        >
                                            <div className="flex items-start justify-between mb-2">
                                                <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400">
                                                    <Clock className="w-3 h-3" />
                                                    <span>
                                                        {new Date(sms.sentAt).toLocaleDateString('fr-FR', {
                                                            day: '2-digit',
                                                            month: 'short',
                                                            year: 'numeric',
                                                            hour: '2-digit',
                                                            minute: '2-digit'
                                                        })}
                                                    </span>
                                                </div>
                                                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${sms.status === 'SENT' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                                                    sms.status === 'SIMULATED' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                                                        sms.status === 'FAILED' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                                                            'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                                                    }`}>
                                                    {sms.status === 'SIMULATED' ? 'Simulé' : sms.status === 'SENT' ? 'Envoyé' : sms.status === 'FAILED' ? 'Échec' : 'En attente'}
                                                </span>
                                            </div>
                                            <p className="text-gray-900 dark:text-white text-sm">
                                                {sms.message}
                                            </p>
                                            <p className="text-xs text-gray-400 mt-2">
                                                Par: {sms.sentBy}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
