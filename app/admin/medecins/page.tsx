'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { AdminSidebar } from '@/components/AdminSidebar';
import { useToast } from '@/lib/ToastContext';
import { Medecin, SPECIALITE_LABELS, SpecialiteMedecin, Genre } from '@/lib/mockData';
import { medecinsApi } from '@/lib/adminApi';
import { diagnosticApi, DiagnosticApiResponse } from '@/lib/medecinApi';
import {
    Plus, X, Save, Search, UserCheck, UserX,
    Mail, Phone, Award, Calendar, Activity, Trash2, Users, CreditCard, Loader2,
    FileText, Clock, AlertTriangle, Pencil
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { PhoneInput, isValidInternationalPhone } from '@/components/PhoneInput';

export default function MedecinsPage() {
    const { user, isAuthenticated } = useAuth();
    const { showToast } = useToast();
    const router = useRouter();
    const [medecins, setMedecins] = useState<Medecin[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [selectedMedecin, setSelectedMedecin] = useState<Medecin | null>(null);
    const [saving, setSaving] = useState(false);
    const [newMedecin, setNewMedecin] = useState({
        nom: '', prenom: '', email: '', tel: '', genre: '' as Genre | '', specialite: '' as SpecialiteMedecin | '', numeroCarteIdentite: ''
    });
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [historyDiagnostics, setHistoryDiagnostics] = useState<DiagnosticApiResponse[]>([]);
    const [loadingHistory, setLoadingHistory] = useState(false);
    const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editFormData, setEditFormData] = useState({
        nom: '', prenom: '', email: '', tel: '', genre: '' as Genre | '', specialite: '' as SpecialiteMedecin | '', numeroCarteIdentite: ''
    });
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    // Fetch medecins on component mount
    useEffect(() => {
        if (!isAuthenticated || (user?.role !== 'ADMIN' && user?.role !== 'SUPER_ADMIN')) {
            router.push('/login');
            return;
        }
        fetchMedecins();
    }, [isAuthenticated, user, router]);

    const fetchMedecins = async () => {
        try {
            setLoading(true);
            setError(null);
            const adminId = user?.role === 'ADMIN' ? (typeof user.id === 'string' ? parseInt(user.id) : user.id) : undefined;
            const data = await medecinsApi.getAll(adminId);
            setMedecins(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erreur lors du chargement');
            console.error('Error fetching medecins:', err);
        } finally {
            setLoading(false);
        }
    };

    if (!isAuthenticated || (user?.role !== 'ADMIN' && user?.role !== 'SUPER_ADMIN')) {
        return null;
    }

    const filteredMedecins = medecins.filter(m =>
        `${m.nom} ${m.prenom} ${m.email} ${m.specialite}`.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const changeStatus = async (id: number, newStatut: 'actif' | 'inactif' | 'suspendu') => {
        try {
            setSaving(true);
            await medecinsApi.updateStatut(id, newStatut);
            setMedecins(prev => prev.map(m =>
                m.id === id ? { ...m, statut: newStatut } : m
            ));
            if (selectedMedecin?.id === id) {
                setSelectedMedecin({ ...selectedMedecin, statut: newStatut });
            }
            showToast('Statut mis à jour avec succès', 'success');
        } catch (err) {
            showToast('Erreur lors de la mise à jour: ' + (err instanceof Error ? err.message : 'Erreur inconnue'), 'error');
        } finally {
            setSaving(false);
        }
    };

    const deleteMedecin = async (id: number) => {
        try {
            setSaving(true);
            await medecinsApi.delete(id);
            setMedecins(prev => prev.filter(m => m.id !== id));
            setSelectedMedecin(null);
            setDeleteConfirmId(null);
            showToast('Médecin supprimé avec succès', 'success');
        } catch (err) {
            showToast('Erreur lors de la suppression: ' + (err instanceof Error ? err.message : 'Erreur inconnue'), 'error');
        } finally {
            setSaving(false);
        }
    };

    const openEditModal = (medecin: Medecin) => {
        setEditFormData({
            nom: medecin.nom,
            prenom: medecin.prenom,
            email: medecin.email,
            tel: medecin.tel || '',
            genre: medecin.genre || '',
            specialite: medecin.specialite || '',
            numeroCarteIdentite: medecin.numeroCarteIdentite || ''
        });
        setShowEditModal(true);
    };

    const updateMedecin = async () => {
        if (!selectedMedecin) return;
        const errors: Record<string, string> = {};
        if (!editFormData.nom) errors.nom = 'Le nom est obligatoire';
        if (!editFormData.prenom) errors.prenom = 'Le prénom est obligatoire';
        if (!editFormData.email) errors.email = 'L\'email est obligatoire';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editFormData.email)) errors.email = 'Format d\'email invalide';

        if (editFormData.tel && !isValidInternationalPhone(editFormData.tel)) {
            errors.tel = 'Format international requis (+237...)';
        }

        if (Object.keys(errors).length > 0) {
            setFieldErrors(errors);
            return;
        }

        setFieldErrors({});

        try {
            setSaving(true);
            const updated = await medecinsApi.update(selectedMedecin.id, {
                nom: editFormData.nom,
                prenom: editFormData.prenom,
                email: editFormData.email,
                tel: editFormData.tel,
                genre: editFormData.genre || undefined,
                specialite: editFormData.specialite || undefined,
                numeroCarteIdentite: editFormData.numeroCarteIdentite
            });
            setMedecins(prev => prev.map(m => m.id === selectedMedecin.id ? updated : m));
            setSelectedMedecin(updated);
            setShowEditModal(false);
            showToast('Médecin mis à jour avec succès', 'success');
        } catch (err) {
            showToast('Erreur: ' + (err instanceof Error ? err.message : 'Erreur inconnue'), 'error');
        } finally {
            setSaving(false);
        }
    };

    const addMedecin = async () => {
        const errors: Record<string, string> = {};
        if (!newMedecin.nom) errors.nom = 'Le nom est obligatoire';
        if (!newMedecin.prenom) errors.prenom = 'Le prénom est obligatoire';
        if (!newMedecin.email) errors.email = 'L\'email est obligatoire';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newMedecin.email)) errors.email = 'Format d\'email invalide';

        if (newMedecin.tel && !isValidInternationalPhone(newMedecin.tel)) {
            errors.tel = 'Format international requis (+237...)';
        }

        if (Object.keys(errors).length > 0) {
            setFieldErrors(errors);
            return;
        }

        setFieldErrors({});

        try {
            setSaving(true);
            const adminId = user?.role === 'ADMIN' ? (typeof user.id === 'string' ? parseInt(user.id) : user.id) : undefined;
            const created = await medecinsApi.create({
                nom: newMedecin.nom,
                prenom: newMedecin.prenom,
                email: newMedecin.email,
                tel: newMedecin.tel,
                genre: newMedecin.genre || undefined,
                specialite: newMedecin.specialite || undefined,
                numeroCarteIdentite: newMedecin.numeroCarteIdentite,
                administrateurId: adminId
            });
            setMedecins(prev => [...prev, created]);
            setNewMedecin({ nom: '', prenom: '', email: '', tel: '', genre: '', specialite: '', numeroCarteIdentite: '' });
            setShowAddModal(false);
            showToast('Médecin créé avec succès', 'success');
        } catch (err) {
            showToast('Erreur lors de la création: ' + (err instanceof Error ? err.message : 'Erreur inconnue'), 'error');
        } finally {
            setSaving(false);
        }
    };

    const fetchHistory = async (medecinId: number) => {
        try {
            setLoadingHistory(true);
            const diagnostics = await diagnosticApi.getByMedecinId(medecinId);
            setHistoryDiagnostics(diagnostics);
            setShowHistoryModal(true);
        } catch (err) {
            showToast('Erreur lors du chargement de l\'historique: ' + (err instanceof Error ? err.message : 'Erreur inconnue'), 'error');
        } finally {
            setLoadingHistory(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
                <AdminSidebar />
                <main className="ml-64 p-8 flex items-center justify-center">
                    <div className="flex flex-col items-center space-y-4">
                        <Loader2 className="w-12 h-12 text-primary-600 animate-spin" />
                        <p className="text-gray-600 dark:text-gray-400">Chargement des médecins...</p>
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
                        <button
                            onClick={fetchMedecins}
                            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                        >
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
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Médecins</h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Gérez les médecins de la plateforme
                        </p>
                    </div>
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="flex items-center space-x-2 px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors shadow-lg"
                    >
                        <Plus className="w-5 h-5" />
                        <span>Ajouter un médecin</span>
                    </button>
                </div>

                {/* Stats rapides */}
                <div className="grid grid-cols-4 gap-6 mb-8">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                                <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {medecins.length}
                                </p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Total Médecins</p>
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
                                    {medecins.filter(m => m.statut === 'actif').length}
                                </p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Actifs</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-xl flex items-center justify-center">
                                <Activity className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {medecins.filter(m => m.statut === 'suspendu').length}
                                </p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Suspendus</p>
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
                                    {medecins.filter(m => m.statut === 'inactif').length}
                                </p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Inactifs</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Table des médecins */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden">
                    {/* Search bar */}
                    <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Rechercher un médecin..."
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
                                        Médecin
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Contact
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Statut
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Diagnostics
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Dernière activité
                                    </th>
                                    <th className="px-6 py-4 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                {filteredMedecins.map((medecin) => (
                                    <tr key={medecin.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                                        {/* Médecin */}
                                        <td className="px-6 py-4">
                                            <div className="flex items-center space-x-4">
                                                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-sm ${medecin.statut === 'actif'
                                                    ? 'bg-gradient-to-br from-primary-500 to-accent-500'
                                                    : medecin.statut === 'suspendu'
                                                        ? 'bg-yellow-500'
                                                        : 'bg-gray-400'
                                                    }`}>
                                                    {medecin.prenom[0]}{medecin.nom[0]}
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-gray-900 dark:text-white">
                                                        {medecin.genre === 'FEMININ' ? 'Dre.' : 'Dr.'} {medecin.prenom} {medecin.nom}
                                                    </p>
                                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                                        {medecin.specialite ? SPECIALITE_LABELS[medecin.specialite] : 'Spécialité non renseignée'}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        {/* Contact */}
                                        <td className="px-6 py-4">
                                            <div className="space-y-1">
                                                <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                                                    <Mail className="w-4 h-4" />
                                                    <span>{medecin.email}</span>
                                                </div>
                                                <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                                                    <Phone className="w-4 h-4" />
                                                    <span>{medecin.tel || 'Non renseigné'}</span>
                                                </div>
                                            </div>
                                        </td>
                                        {/* Statut */}
                                        <td className="px-6 py-4">
                                            <select
                                                value={medecin.statut}
                                                onChange={(e) => changeStatus(medecin.id, e.target.value as 'actif' | 'inactif' | 'suspendu')}
                                                className={`px-3 py-1.5 rounded-full text-xs font-medium border-0 cursor-pointer focus:ring-2 focus:ring-offset-2 ${medecin.statut === 'actif'
                                                    ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 focus:ring-green-500'
                                                    : medecin.statut === 'suspendu'
                                                        ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 focus:ring-yellow-500'
                                                        : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 focus:ring-gray-500'
                                                    }`}
                                            >
                                                <option value="actif">Actif</option>
                                                <option value="suspendu">Suspendu</option>
                                                <option value="inactif">Inactif</option>
                                            </select>
                                        </td>
                                        {/* Diagnostics */}
                                        <td className="px-6 py-4">
                                            <div className="flex items-center space-x-2">
                                                <span className="text-2xl font-bold text-gray-900 dark:text-white">{medecin.nombreDiagnostics}</span>
                                                <Activity className="w-4 h-4 text-primary-500" />
                                            </div>
                                        </td>
                                        {/* Dernière activité */}
                                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                                            {medecin.derniereConnexion
                                                ? format(new Date(medecin.derniereConnexion), 'dd/MM/yy HH:mm', { locale: fr })
                                                : 'Jamais connecté'}
                                        </td>
                                        {/* Actions */}
                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-center space-x-2">
                                                {/* History */}
                                                <button
                                                    onClick={() => {
                                                        setSelectedMedecin(medecin);
                                                        fetchHistory(medecin.id);
                                                    }}
                                                    className="w-9 h-9 rounded-lg flex items-center justify-center bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"
                                                    title="Voir l'historique"
                                                >
                                                    <FileText className="w-4 h-4" />
                                                </button>
                                                {/* Edit */}
                                                <button
                                                    onClick={() => {
                                                        setSelectedMedecin(medecin);
                                                        openEditModal(medecin);
                                                    }}
                                                    className="w-9 h-9 rounded-lg flex items-center justify-center bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-900/40 transition-colors"
                                                    title="Modifier"
                                                >
                                                    <Pencil className="w-4 h-4" />
                                                </button>
                                                {/* Delete */}
                                                <button
                                                    onClick={() => setDeleteConfirmId(medecin.id)}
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
                    {filteredMedecins.length === 0 && (
                        <div className="p-12 text-center">
                            <Users className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                            <p className="text-gray-500 dark:text-gray-400">
                                {searchTerm ? 'Aucun médecin trouvé pour cette recherche' : 'Aucun médecin enregistré'}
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
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Ajouter un Médecin</h3>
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
                                        value={newMedecin.prenom}
                                        onChange={(e) => {
                                            setNewMedecin({ ...newMedecin, prenom: e.target.value });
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
                                        value={newMedecin.nom}
                                        onChange={(e) => {
                                            setNewMedecin({ ...newMedecin, nom: e.target.value });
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
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email *</label>
                                <input
                                    type="email"
                                    value={newMedecin.email}
                                    onChange={(e) => {
                                        setNewMedecin({ ...newMedecin, email: e.target.value });
                                        const newErrors = { ...fieldErrors };
                                        if (!e.target.value) newErrors.email = 'L\'email est obligatoire';
                                        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.target.value)) newErrors.email = 'Format d\'email invalide';
                                        else delete newErrors.email;
                                        setFieldErrors(newErrors);
                                    }}
                                    className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none ${fieldErrors.email ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`}
                                />
                                {fieldErrors.email && <p className="mt-1 text-[10px] text-red-500 font-medium">{fieldErrors.email}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Téléphone</label>
                                <input
                                    type="tel"
                                    value={newMedecin.tel}
                                    onChange={(e) => {
                                        setNewMedecin({ ...newMedecin, tel: e.target.value });
                                        const newErrors = { ...fieldErrors };
                                        if (e.target.value && !isValidInternationalPhone(e.target.value)) {
                                            newErrors.tel = 'Format international requis (+237...)';
                                        } else {
                                            delete newErrors.tel;
                                        }
                                        setFieldErrors(newErrors);
                                    }}
                                    className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none ${fieldErrors.tel ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`}
                                    placeholder="+237 6XX XX XX XX"
                                />
                                {fieldErrors.tel && <p className="mt-1 text-[10px] text-red-500 font-medium">{fieldErrors.tel}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">N° CNI</label>
                                <input
                                    type="text"
                                    value={newMedecin.numeroCarteIdentite}
                                    onChange={(e) => setNewMedecin({ ...newMedecin, numeroCarteIdentite: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Genre</label>
                                <select
                                    value={newMedecin.genre}
                                    onChange={(e) => setNewMedecin({ ...newMedecin, genre: e.target.value as Genre | '' })}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                                >
                                    <option value="">Sélectionner...</option>
                                    <option value="MASCULIN">Masculin</option>
                                    <option value="FEMININ">Féminin</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Spécialité</label>
                                <select
                                    value={newMedecin.specialite}
                                    onChange={(e) => setNewMedecin({ ...newMedecin, specialite: e.target.value as SpecialiteMedecin | '' })}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                                >
                                    <option value="">Sélectionner...</option>
                                    {(Object.keys(SPECIALITE_LABELS) as SpecialiteMedecin[]).map((key) => (
                                        <option key={key} value={key}>{SPECIALITE_LABELS[key]}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3">
                            <button onClick={() => setShowAddModal(false)} className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                                Annuler
                            </button>
                            <button
                                onClick={addMedecin}
                                disabled={saving}
                                className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                <span>{saving ? 'Enregistrement...' : 'Enregistrer'}</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Historique */}
            {showHistoryModal && selectedMedecin && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
                        <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center shrink-0">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                    Historique des diagnostics
                                </h3>
                                <p className="text-gray-500 dark:text-gray-400 text-sm">
                                    Dr. {selectedMedecin.prenom} {selectedMedecin.nom}
                                </p>
                            </div>
                            <button onClick={() => setShowHistoryModal(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                                <X className="w-5 h-5 text-gray-500" />
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto grow">
                            {loadingHistory ? (
                                <div className="flex flex-col items-center justify-center h-64">
                                    <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
                                    <p className="text-gray-500">Chargement de l'historique...</p>
                                </div>
                            ) : historyDiagnostics.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                                    <FileText className="w-16 h-16 mb-4 opacity-20" />
                                    <p>Aucun diagnostic trouvé pour ce médecin.</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {historyDiagnostics.map((diag) => (
                                        <div key={diag.id} className="bg-gray-50 dark:bg-gray-700/30 rounded-xl p-5 border border-gray-100 dark:border-gray-700">
                                            <div className="flex justify-between items-start mb-3">
                                                <div className="flex items-center gap-3">
                                                    <span className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                                                        <FileText className="w-4 h-4" />
                                                    </span>
                                                    <div>
                                                        <p className="font-semibold text-gray-900 dark:text-white">
                                                            {diag.identifiantPatient ? `Patient ${diag.identifiantPatient}` : `Paramètre ID: ${diag.parametresId}`}
                                                        </p>
                                                        <p className="text-xs text-gray-500 flex items-center gap-1">
                                                            <Calendar className="w-3 h-3" />
                                                            {format(new Date(diag.dateDiagnostic), 'dd MMMM yyyy à HH:mm', { locale: fr })}
                                                        </p>
                                                    </div>
                                                </div>
                                                {diag.niveauUrgence && (
                                                    <span className={`px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1 ${diag.niveauUrgence === 'CRITIQUE' ? 'bg-red-100 text-red-700' :
                                                        diag.niveauUrgence === 'ELEVEE' ? 'bg-orange-100 text-orange-700' :
                                                            diag.niveauUrgence === 'MODEREE' ? 'bg-yellow-100 text-yellow-700' :
                                                                'bg-green-100 text-green-700'
                                                        }`}>
                                                        {diag.niveauUrgence === 'CRITIQUE' && <AlertTriangle className="w-3 h-3" />}
                                                        {diag.niveauUrgence}
                                                    </span>
                                                )}
                                            </div>

                                            <div className="pl-11 space-y-2">
                                                <div>
                                                    <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Diagnostic</span>
                                                    <p className="text-gray-800 dark:text-gray-200 text-sm mt-1">{diag.contenu}</p>
                                                </div>

                                                {diag.recommandations && (
                                                    <div className="pt-2 border-t border-gray-200 dark:border-gray-600 mt-2">
                                                        <span className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center gap-1">
                                                            <Activity className="w-3 h-3" /> Recommandations
                                                        </span>
                                                        <p className="text-gray-600 dark:text-gray-300 text-sm mt-1 italic">
                                                            {diag.recommandations}
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end">
                            <button
                                onClick={() => setShowHistoryModal(false)}
                                className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-white rounded-xl font-medium transition-colors"
                            >
                                Fermer
                            </button>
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
                            Cette action est irréversible. Le médecin et toutes ses données associées seront définitivement supprimés.
                        </p>
                        <div className="flex space-x-3">
                            <button
                                onClick={() => setDeleteConfirmId(null)}
                                className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={() => deleteMedecin(deleteConfirmId)}
                                disabled={saving}
                                className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-colors disabled:opacity-50"
                            >
                                {saving ? 'Suppression...' : 'Supprimer'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Medecin Modal */}
            {showEditModal && selectedMedecin && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg animate-in fade-in zoom-in duration-200">
                        <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                Modifier le médecin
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
                                        onChange={(e) => setEditFormData({ ...editFormData, nom: e.target.value })}
                                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 focus:ring-2 focus:ring-primary-500 dark:text-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Prénom *</label>
                                    <input
                                        type="text"
                                        value={editFormData.prenom}
                                        onChange={(e) => setEditFormData({ ...editFormData, prenom: e.target.value })}
                                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 focus:ring-2 focus:ring-primary-500 dark:text-white"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email *</label>
                                <input
                                    type="email"
                                    value={editFormData.email}
                                    onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 focus:ring-2 focus:ring-primary-500 dark:text-white"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Téléphone</label>
                                    <input
                                        type="tel"
                                        value={editFormData.tel}
                                        onChange={(e) => setEditFormData({ ...editFormData, tel: e.target.value })}
                                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 focus:ring-2 focus:ring-primary-500 dark:text-white"
                                        placeholder="+237 6XX XX XX XX"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Genre</label>
                                    <select
                                        value={editFormData.genre}
                                        onChange={(e) => setEditFormData({ ...editFormData, genre: e.target.value as Genre | '' })}
                                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 focus:ring-2 focus:ring-primary-500 dark:text-white"
                                    >
                                        <option value="">Sélectionner...</option>
                                        <option value="MASCULIN">Masculin</option>
                                        <option value="FEMININ">Féminin</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Spécialité</label>
                                <select
                                    value={editFormData.specialite}
                                    onChange={(e) => setEditFormData({ ...editFormData, specialite: e.target.value as SpecialiteMedecin | '' })}
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 focus:ring-2 focus:ring-primary-500 dark:text-white"
                                >
                                    <option value="">Sélectionner...</option>
                                    {(Object.keys(SPECIALITE_LABELS) as SpecialiteMedecin[]).map((key) => (
                                        <option key={key} value={key}>{SPECIALITE_LABELS[key]}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">N° Carte d'identité</label>
                                <input
                                    type="text"
                                    value={editFormData.numeroCarteIdentite}
                                    onChange={(e) => setEditFormData({ ...editFormData, numeroCarteIdentite: e.target.value })}
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 focus:ring-2 focus:ring-primary-500 dark:text-white"
                                />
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
                                onClick={updateMedecin}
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

        </div>
    );
}
