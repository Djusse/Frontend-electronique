'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { SuperAdminSidebar } from '@/components/SuperAdminSidebar';
import { useToast } from '@/lib/ToastContext';
import { adminManagementApi, Administrateur } from '@/lib/adminApi';
import {
    Plus, X, Save, Search, Trash2, Loader2,
    Shield, Mail, Calendar, User, Eye, EyeOff, Ban, CheckCircle
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function AdministrateursPage() {
    const { user, isAuthenticated } = useAuth();
    const { showToast } = useToast();
    const router = useRouter();
    const [admins, setAdmins] = useState<Administrateur[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const searchParams = useSearchParams();
    const createParam = searchParams.get('create');

    // Add/Edit Modal
    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [selectedAdminId, setSelectedAdminId] = useState<number | null>(null);
    const [formData, setFormData] = useState({
        nom: '',
        email: '',
        motDePasse: '',
        numeroCni: '',
        tel: '',
        tel2: '',
        genre: 'MASCULIN' as 'MASCULIN' | 'FEMININ',
        role: 'ADMIN' as 'ADMIN' | 'SUPER_ADMIN'
    });
    const [saving, setSaving] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [createdAdmin, setCreatedAdmin] = useState<Administrateur | null>(null);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [formErrors, setFormErrors] = useState<Record<string, string>>({});

    // Delete Confirmation
    const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
    const [deleteChallenge, setDeleteChallenge] = useState('');
    const [deleteConfirmInput, setDeleteConfirmInput] = useState('');

    // Fetch admins on component mount
    useEffect(() => {
        if (!isAuthenticated) {
            router.push('/login');
            return;
        }

        // Ensure only SUPER_ADMIN can access
        if (user?.role !== 'SUPER_ADMIN') {
            router.push('/superadmin'); // Or show access denied
            return;
        }

        fetchAdmins();
    }, [isAuthenticated, user, router]);

    useEffect(() => {
        if (createParam === 'true' && !loading) {
            handleOpenAdd();
        }
    }, [createParam, loading]);

    const fetchAdmins = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await adminManagementApi.getAll();
            // Filter out SUPER_ADMIN and SUPPRIME on the frontend (case-insensitive)
            setAdmins(data.filter(admin => admin.role !== 'SUPER_ADMIN' && admin.statut?.toUpperCase() !== 'SUPPRIME'));
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erreur lors du chargement');
            console.error('Error fetching admins:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenAdd = () => {
        setIsEditing(false);
        setSelectedAdminId(null);
        setFormData({
            nom: '',
            email: '',
            motDePasse: '',
            numeroCni: '',
            tel: '',
            tel2: '',
            genre: 'MASCULIN',
            role: 'ADMIN'
        });
        setShowModal(true);
    };

    const handleOpenEdit = (admin: Administrateur) => {
        setIsEditing(true);
        setSelectedAdminId(admin.id);
        setFormData({
            nom: admin.nom,
            email: admin.email,
            motDePasse: '', // Don't show password
            numeroCni: admin.numeroCni || '',
            tel: admin.tel || '',
            tel2: admin.tel2 || '',
            genre: admin.genre || 'MASCULIN',
            role: admin.role
        });
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setIsEditing(false);
        setSelectedAdminId(null);
        setFormData({
            nom: '',
            email: '',
            motDePasse: '',
            numeroCni: '',
            tel: '',
            tel2: '',
            genre: 'MASCULIN',
            role: 'ADMIN'
        });
    };

    const handleSubmit = async () => {
        const errors: Record<string, string> = {};
        if (!formData.nom) errors.nom = 'Le nom est obligatoire';
        if (!formData.email) errors.email = 'L\'email est obligatoire';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) errors.email = 'Format d\'email invalide';
        if (!formData.numeroCni) errors.numeroCni = 'Le CNI est obligatoire';
        if (!formData.tel) errors.tel = 'Le téléphone est obligatoire';

        // Phone Validation (International Format)
        const phoneRegex = /^\+[1-9]\d{1,14}$/;
        if (formData.tel && !phoneRegex.test(formData.tel)) {
            errors.tel = 'Format international requis (ex: +237690000000)';
        }
        if (formData.tel2 && !phoneRegex.test(formData.tel2)) {
            errors.tel2 = 'Format international requis (ex: +237690000000)';
        }

        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return;
        }

        setFormErrors({});

        try {
            setSaving(true);
            if (isEditing && selectedAdminId) {
                const updated = await adminManagementApi.update(selectedAdminId, {
                    nom: formData.nom,
                    email: formData.email,
                    numeroCni: formData.numeroCni,
                    tel: formData.tel,
                    tel2: formData.tel2,
                    genre: formData.genre,
                    role: formData.role, // Will be ADMIN
                    // Send password only if changed (non-empty)
                    motDePasse: formData.motDePasse || undefined
                });
                setAdmins(prev => prev.map(a => a.id === selectedAdminId ? updated : a));
                showToast('Administrateur modifié avec succès', 'success');
            } else {
                const created = await adminManagementApi.create({
                    nom: formData.nom,
                    email: formData.email,
                    numeroCni: formData.numeroCni,
                    tel: formData.tel,
                    tel2: formData.tel2,
                    genre: formData.genre,
                    role: formData.role
                    // Password generated server-side
                });
                setAdmins(prev => [...prev, created]);
                setCreatedAdmin(created);
                setShowSuccessModal(true);
            }
            handleCloseModal();
        } catch (err) {
            showToast('Erreur: ' + (err instanceof Error ? err.message : 'Erreur inconnue'), 'error');
        } finally {
            setSaving(false);
        }
    };


    const handleToggleStatus = async (admin: Administrateur) => {
        try {
            setSaving(true);
            const newStatut = admin.statut?.toUpperCase() === 'ACTIF' ? 'SUSPENDU' : 'ACTIF';
            const updated = await adminManagementApi.updateStatut(admin.id, newStatut);
            setAdmins(prev => prev.map(a => a.id === admin.id ? updated : a));
            showToast(`Administrateur ${newStatut === 'ACTIF' ? 'activé' : 'suspendu'} avec succès`, 'success');
        } catch (err) {
            showToast('Erreur: ' + (err instanceof Error ? err.message : 'Erreur inconnue'), 'error');
        } finally {
            setSaving(false);
        }
    };

    const generateChallenge = () => {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let result = '';
        for (let i = 0; i < 6; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    };

    const handleDeleteClick = (id: number) => {
        setDeleteConfirmId(id);
        setDeleteChallenge(generateChallenge());
        setDeleteConfirmInput('');
    };

    const handleDelete = async (id: number) => {
        try {
            setSaving(true);
            await adminManagementApi.delete(id);
            setAdmins(prev => prev.filter(a => a.id !== id));
            setDeleteConfirmId(null);
            showToast('Administrateur et toutes ses données associées supprimés avec succès', 'success');
        } catch (err) {
            showToast('Erreur: ' + (err instanceof Error ? err.message : 'Erreur inconnue'), 'error');
        } finally {
            setSaving(false);
        }
    };

    const filteredAdmins = admins.filter(a => {
        const matchesSearch = `${a.nom} ${a.email}`.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || a.statut?.toUpperCase() === statusFilter.toUpperCase();
        return matchesSearch && matchesStatus;
    });

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
                <SuperAdminSidebar />
                <main className="ml-64 p-8 flex items-center justify-center">
                    <Loader2 className="w-12 h-12 text-primary-600 animate-spin" />
                </main>
            </div>
        );
    }

    if (user?.role !== 'SUPER_ADMIN') {
        return null; // or Access Denied UI
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <SuperAdminSidebar />
            <main className="ml-64 p-8">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                            <Shield className="w-8 h-8 text-primary-600" />
                            Gestion des Administrateurs
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Gérez les accès administrateurs et super-administrateurs
                        </p>
                    </div>
                    <button
                        onClick={handleOpenAdd}
                        className="flex items-center space-x-2 px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors shadow-lg"
                    >
                        <Plus className="w-5 h-5" />
                        <span>Nouvel Admin</span>
                    </button>
                </div>

                {/* List */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden">
                    <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex flex-col md:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                name="search"
                                id="search-admins"
                                autoComplete="off"
                                placeholder="Rechercher par nom ou email..."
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
                                <option value="suspendu">Suspendu</option>
                            </select>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-gray-700/50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Administrateur</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Rôle</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Statut</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date Création</th>
                                    <th className="px-6 py-4 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                {filteredAdmins.map((admin) => (
                                    <tr key={admin.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400 font-bold">
                                                    {admin.nom.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-gray-900 dark:text-white">{admin.nom}</p>
                                                    <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                                        <Mail className="w-3 h-3" /> {admin.email}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 ${admin.role === 'SUPER_ADMIN'
                                                ? 'bg-purple-100 text-purple-700 border border-purple-200'
                                                : 'bg-blue-100 text-blue-700 border border-blue-200'
                                                }`}>
                                                {admin.role === 'SUPER_ADMIN' && <Shield className="w-3 h-3" />}
                                                {admin.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 ${admin.statut?.toUpperCase() === 'ACTIF'
                                                ? 'bg-green-100 text-green-700 border border-green-200'
                                                : admin.statut?.toUpperCase() === 'SUSPENDU'
                                                    ? 'bg-orange-100 text-orange-700 border border-orange-200'
                                                    : 'bg-red-100 text-red-700 border border-red-200'
                                                }`}>
                                                {admin.statut?.toUpperCase() === 'ACTIF' ? <CheckCircle className="w-3 h-3" /> : <Ban className="w-3 h-3" />}
                                                {admin.statut?.toUpperCase() || 'ACTIF'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                                            {admin.createdAt
                                                ? format(new Date(admin.createdAt), 'dd MMM yyyy', { locale: fr })
                                                : '-'}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-center space-x-2">
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); handleOpenEdit(admin); }}
                                                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                    title="Modifier"
                                                >
                                                    <User className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); handleToggleStatus(admin); }}
                                                    className={`p-2 rounded-lg transition-colors ${admin.statut?.toUpperCase() === 'ACTIF'
                                                        ? 'text-orange-600 hover:bg-orange-50'
                                                        : 'text-green-600 hover:bg-green-50'
                                                        }`}
                                                    title={admin.statut?.toUpperCase() === 'ACTIF' ? 'Suspendre' : 'Activer'}
                                                >
                                                    {admin.statut?.toUpperCase() === 'ACTIF' ? <Ban className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                                                </button>
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); handleDeleteClick(admin.id); }}
                                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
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
                </div>
            </main>

            {/* Modal Add/Edit */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
                        <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                {isEditing ? 'Modifier Administrateur' : 'Nouvel Administrateur'}
                            </h3>
                            <button onClick={handleCloseModal} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg">
                                <X className="w-5 h-5 text-gray-500" />
                            </button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="flex flex-col h-full">
                            <div className="p-6 space-y-4">
                                <div>
                                    <label htmlFor="admin-nom" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nom complet</label>
                                    <input
                                        type="text"
                                        id="admin-nom"
                                        name="nom"
                                        value={formData.nom}
                                        onChange={(e) => {
                                            setFormData({ ...formData, nom: e.target.value });
                                            const newErrors = { ...formErrors };
                                            if (!e.target.value) newErrors.nom = 'Le nom est obligatoire';
                                            else delete newErrors.nom;
                                            setFormErrors(newErrors);
                                        }}
                                        className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none transition-all ${formErrors.nom ? 'border-red-500 ring-red-500' : 'border-gray-300 dark:border-gray-600'}`}
                                        placeholder="Ex: Jean Dupont"
                                    />
                                    {formErrors.nom && <p className="mt-1 text-[10px] text-red-500 font-medium">{formErrors.nom}</p>}
                                </div>
                                <div>
                                    <label htmlFor="admin-email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                                    <input
                                        type="email"
                                        id="admin-email"
                                        name="email"
                                        value={formData.email}
                                        onChange={(e) => {
                                            setFormData({ ...formData, email: e.target.value });
                                            const newErrors = { ...formErrors };
                                            if (!e.target.value) newErrors.email = 'L\'email est obligatoire';
                                            else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.target.value)) newErrors.email = 'Format d\'email invalide';
                                            else delete newErrors.email;
                                            setFormErrors(newErrors);
                                        }}
                                        className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none transition-all ${formErrors.email ? 'border-red-500 ring-red-500' : 'border-gray-300 dark:border-gray-600'}`}
                                        placeholder="admin@exemple.com"
                                    />
                                    {formErrors.email && <p className="mt-1 text-[10px] text-red-500 font-medium">{formErrors.email}</p>}
                                </div>
                                <div>
                                    <label htmlFor="admin-cni" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Numéro CNI</label>
                                    <input
                                        type="text"
                                        id="admin-cni"
                                        name="numeroCni"
                                        value={formData.numeroCni}
                                        onChange={(e) => {
                                            setFormData({ ...formData, numeroCni: e.target.value });
                                            const newErrors = { ...formErrors };
                                            if (!e.target.value) newErrors.numeroCni = 'Le CNI est obligatoire';
                                            else delete newErrors.numeroCni;
                                            setFormErrors(newErrors);
                                        }}
                                        className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none transition-all ${formErrors.numeroCni ? 'border-red-500 ring-red-500' : 'border-gray-300 dark:border-gray-600'}`}
                                        placeholder="Numéro de carte d'identité"
                                    />
                                    {formErrors.numeroCni && <p className="mt-1 text-[10px] text-red-500 font-medium">{formErrors.numeroCni}</p>}
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="admin-tel" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Téléphone</label>
                                        <input
                                            type="tel"
                                            id="admin-tel"
                                            name="tel"
                                            value={formData.tel}
                                            onChange={(e) => {
                                                setFormData({ ...formData, tel: e.target.value });
                                                const newErrors = { ...formErrors };
                                                const phoneRegex = /^\+[1-9]\d{1,14}$/;
                                                if (!e.target.value) newErrors.tel = 'Le téléphone est obligatoire';
                                                else if (!phoneRegex.test(e.target.value)) newErrors.tel = 'Format requis: +237...';
                                                else delete newErrors.tel;
                                                setFormErrors(newErrors);
                                            }}
                                            className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none transition-all ${formErrors.tel ? 'border-red-500 ring-red-500' : 'border-gray-300 dark:border-gray-600'}`}
                                            placeholder="+237..."
                                        />
                                        {formErrors.tel && <p className="mt-1 text-[10px] text-red-500 font-medium">{formErrors.tel}</p>}
                                    </div>
                                    <div>
                                        <label htmlFor="admin-tel2" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Téléphone 2 (Optionnel)</label>
                                        <input
                                            type="tel"
                                            id="admin-tel2"
                                            name="tel2"
                                            value={formData.tel2}
                                            onChange={(e) => setFormData({ ...formData, tel2: e.target.value })}
                                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                                            placeholder="+237..."
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Genre</label>
                                    <div className="flex space-x-4">
                                        <label className="flex items-center">
                                            <input
                                                type="radio"
                                                name="genre"
                                                value="MASCULIN"
                                                checked={formData.genre === 'MASCULIN'}
                                                onChange={(e) => setFormData({ ...formData, genre: e.target.value as any })}
                                                className="mr-2"
                                            />
                                            <span className="text-gray-700 dark:text-gray-300">Masculin</span>
                                        </label>
                                        <label className="flex items-center">
                                            <input
                                                type="radio"
                                                name="genre"
                                                value="FEMININ"
                                                checked={formData.genre === 'FEMININ'}
                                                onChange={(e) => setFormData({ ...formData, genre: e.target.value as any })}
                                                className="mr-2"
                                            />
                                            <span className="text-gray-700 dark:text-gray-300">Féminin</span>
                                        </label>
                                    </div>
                                </div>
                                {isEditing && (
                                    <div>
                                        <label htmlFor="admin-password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                            Changer le mot de passe <span className="text-xs font-normal text-gray-500">(Laisser vide pour ne pas changer)</span>
                                        </label>
                                        <div className="relative">
                                            <input
                                                type={showPassword ? "text" : "password"}
                                                id="admin-password"
                                                name="password"
                                                value={formData.motDePasse}
                                                onChange={(e) => setFormData({ ...formData, motDePasse: e.target.value })}
                                                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none pr-10"
                                                placeholder="••••••••"
                                                autoComplete="new-password"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword(!showPassword)}
                                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                            >
                                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3 bg-gray-50 dark:bg-gray-800/50">
                                <button type="button" onClick={handleCloseModal} className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors">
                                    Annuler
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex items-center space-x-2 px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-all shadow-md hover:shadow-lg"
                                >
                                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                    <span>{saving ? 'Enregistrement...' : 'Enregistrer'}</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirm */}
            {deleteConfirmId && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4 animate-in fade-in duration-200">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-sm p-6 text-center">
                        <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Trash2 className="w-8 h-8 text-red-600 dark:text-red-400" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Confirmer la suppression</h3>
                        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-6 text-left">
                            <p className="text-red-800 dark:text-red-300 font-bold mb-2 flex items-center gap-2">
                                <Ban className="w-5 h-5 flex-shrink-0" /> Attention !
                            </p>
                            <p className="text-sm text-red-700 dark:text-red-400">
                                La suppression de cet administrateur est <strong>irréversible</strong>.
                            </p>
                            <ul className="list-disc list-inside mt-2 text-sm text-red-700 dark:text-red-400 space-y-1">
                                <li>Tous les <strong>comptes médecins</strong> associés seront supprimés.</li>
                                <li>Tous les <strong>comptes infirmiers</strong> associés seront supprimés.</li>
                                <li>Tous les <strong>dispositifs</strong> et données patients associés seront supprimés.</li>
                            </ul>

                            <div className="mt-4 pt-4 border-t border-red-200 dark:border-red-800">
                                <p className="text-sm font-medium text-red-800 dark:text-red-300 mb-2">
                                    Pour confirmer, recopiez le code ci-dessous :
                                </p>
                                <div className="bg-white dark:bg-gray-900 border border-red-300 dark:border-red-700 p-2 rounded-lg text-center font-mono text-lg font-bold tracking-widest text-red-600 dark:text-red-400 select-all mb-3">
                                    {deleteChallenge}
                                </div>
                                <input
                                    type="text"
                                    value={deleteConfirmInput}
                                    onChange={(e) => setDeleteConfirmInput(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-red-500 outline-none text-center font-bold"
                                    placeholder="Recopiez le code"
                                />
                            </div>
                        </div>
                        <div className="flex space-x-3">
                            <button
                                onClick={() => {
                                    setDeleteConfirmId(null);
                                    setDeleteConfirmInput('');
                                }}
                                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-white"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={() => handleDelete(deleteConfirmId)}
                                disabled={deleteConfirmInput !== deleteChallenge}
                                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            >
                                Supprimer
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Success Modal for Creation */}
            {showSuccessModal && createdAdmin && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
                    <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl max-w-md w-full p-8 border border-white/20 overflow-hidden relative">
                        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-green-400 to-emerald-600"></div>

                        <div className="text-center mb-6">
                            <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4 scale-110">
                                <CheckCircle className="w-10 h-10 text-green-600 dark:text-green-400" />
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Compte Créé !</h3>
                            <p className="text-gray-600 dark:text-gray-400 mt-2">
                                L'administrateur <strong>{createdAdmin.nom}</strong> a été ajouté avec succès.
                            </p>
                        </div>

                        <div className="bg-primary-50 dark:bg-primary-900/20 border-2 border-primary-200 dark:border-primary-800 rounded-2xl p-6 mb-6">
                            <p className="text-xs font-bold text-primary-600 dark:text-primary-400 uppercase tracking-wider mb-3 text-center">
                                Mot de passe temporaire
                            </p>
                            <div className="flex items-center justify-center space-x-3">
                                <span className="text-3xl font-mono font-black text-gray-900 dark:text-white tracking-widest bg-white dark:bg-gray-950 px-4 py-2 rounded-xl border border-primary-100 dark:border-primary-900 shadow-inner">
                                    {createdAdmin.tempPassword}
                                </span>
                                <button
                                    onClick={() => {
                                        if (createdAdmin.tempPassword) {
                                            navigator.clipboard.writeText(createdAdmin.tempPassword);
                                            showToast('Mot de passe copié !', 'success');
                                        }
                                    }}
                                    className="p-3 bg-white dark:bg-gray-700 rounded-xl shadow-md hover:shadow-lg transition-all text-primary-600 dark:text-primary-400"
                                    title="Copier"
                                >
                                    <Shield className="w-5 h-5" />
                                </button>
                            </div>
                            <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-4 text-center italic">
                                Note : Ce mot de passe ne s'affichera qu'une seule fois. Veuillez le noter ou le communiquer à l'administrateur.
                            </p>
                        </div>

                        <button
                            onClick={() => setShowSuccessModal(false)}
                            className="w-full py-4 bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-bold rounded-2xl hover:opacity-90 transition-all shadow-xl"
                        >
                            J'ai noté le mot de passe
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
