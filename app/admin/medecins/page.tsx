'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { AdminSidebar } from '@/components/AdminSidebar';
import { mockMedecins, Medecin } from '@/lib/mockData';
import {
    Plus, X, Save, Search, UserCheck, UserX,
    Mail, Phone, Award, Calendar, Activity, Trash2, Users
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function MedecinsPage() {
    const { user, isAuthenticated } = useAuth();
    const router = useRouter();
    const [medecins, setMedecins] = useState<Medecin[]>(mockMedecins);
    const [searchTerm, setSearchTerm] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [selectedMedecin, setSelectedMedecin] = useState<Medecin | null>(null);
    const [newMedecin, setNewMedecin] = useState({
        nom: '', prenom: '', email: '', tel: '', specialite: ''
    });

    useEffect(() => {
        if (!isAuthenticated || user?.role !== 'admin') {
            router.push('/login');
        }
    }, [isAuthenticated, user, router]);

    if (!isAuthenticated || user?.role !== 'admin') {
        return null;
    }

    const filteredMedecins = medecins.filter(m =>
        `${m.nom} ${m.prenom} ${m.email} ${m.specialite}`.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const toggleStatus = (id: number) => {
        const newStatut = selectedMedecin?.statut === 'actif' ? 'inactif' : 'actif';
        setMedecins(prev => prev.map(m =>
            m.id === id ? { ...m, statut: newStatut } : m
        ));
        // Mettre à jour aussi le médecin sélectionné
        if (selectedMedecin?.id === id) {
            setSelectedMedecin({ ...selectedMedecin, statut: newStatut });
        }
    };

    const deleteMedecin = (id: number) => {
        if (confirm('Êtes-vous sûr de vouloir supprimer ce médecin ?')) {
            setMedecins(prev => prev.filter(m => m.id !== id));
            setSelectedMedecin(null);
        }
    };

    const addMedecin = () => {
        if (newMedecin.nom && newMedecin.prenom && newMedecin.email) {
            const newDoc: Medecin = {
                id: Math.max(...medecins.map(m => m.id)) + 1,
                ...newMedecin,
                statut: 'actif',
                dateInscription: new Date().toISOString().split('T')[0],
                nombreDiagnostics: 0,
                derniereConnexion: undefined
            };
            setMedecins(prev => [...prev, newDoc]);
            setNewMedecin({ nom: '', prenom: '', email: '', tel: '', specialite: '' });
            setShowAddModal(false);
        }
    };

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

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Liste des médecins */}
                    <div className="lg:col-span-2">
                        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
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

                            <div className="divide-y divide-gray-100 dark:divide-gray-700 max-h-[600px] overflow-y-auto">
                                {filteredMedecins.map((medecin) => (
                                    <button
                                        key={medecin.id}
                                        onClick={() => setSelectedMedecin(medecin)}
                                        className={`w-full p-4 text-left hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors ${selectedMedecin?.id === medecin.id ? 'bg-primary-50 dark:bg-primary-900/20' : ''
                                            }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center space-x-4">
                                                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold ${medecin.statut === 'actif'
                                                    ? 'bg-gradient-to-br from-primary-500 to-accent-500'
                                                    : 'bg-gray-400'
                                                    }`}>
                                                    {medecin.prenom[0]}{medecin.nom[0]}
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-gray-900 dark:text-white">
                                                        Dr. {medecin.prenom} {medecin.nom}
                                                    </p>
                                                    <p className="text-sm text-gray-500 dark:text-gray-400">{medecin.specialite}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center space-x-3">
                                                <span className="text-2xl font-bold text-gray-900 dark:text-white">{medecin.nombreDiagnostics}</span>
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${medecin.statut === 'actif'
                                                    ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                                                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                                                    }`}>
                                                    {medecin.statut}
                                                </span>
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Détails du médecin */}
                    <div className="lg:col-span-1">
                        {selectedMedecin ? (
                            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-6 sticky top-8">
                                <div className="text-center mb-6">
                                    <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center text-white text-2xl font-bold ${selectedMedecin.statut === 'actif'
                                        ? 'bg-gradient-to-br from-primary-500 to-accent-500'
                                        : 'bg-gray-400'
                                        }`}>
                                        {selectedMedecin.prenom[0]}{selectedMedecin.nom[0]}
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mt-4">
                                        Dr. {selectedMedecin.prenom} {selectedMedecin.nom}
                                    </h3>
                                    <p className="text-gray-500 dark:text-gray-400">{selectedMedecin.specialite}</p>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex items-center space-x-3 text-gray-600 dark:text-gray-400">
                                        <Mail className="w-5 h-5" />
                                        <span className="text-sm">{selectedMedecin.email}</span>
                                    </div>
                                    <div className="flex items-center space-x-3 text-gray-600 dark:text-gray-400">
                                        <Phone className="w-5 h-5" />
                                        <span className="text-sm">{selectedMedecin.tel}</span>
                                    </div>
                                    <div className="flex items-center space-x-3 text-gray-600 dark:text-gray-400">
                                        <Award className="w-5 h-5" />
                                        <span className="text-sm">{selectedMedecin.nombreDiagnostics} diagnostics</span>
                                    </div>
                                    <div className="flex items-center space-x-3 text-gray-600 dark:text-gray-400">
                                        <Calendar className="w-5 h-5" />
                                        <span className="text-sm">Inscrit le {selectedMedecin.dateInscription}</span>
                                    </div>
                                    {selectedMedecin.derniereConnexion && (
                                        <div className="flex items-center space-x-3 text-gray-600 dark:text-gray-400">
                                            <Activity className="w-5 h-5" />
                                            <span className="text-sm">
                                                Dernière connexion: {format(new Date(selectedMedecin.derniereConnexion), 'dd/MM/yy HH:mm', { locale: fr })}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <div className="mt-6 space-y-3">
                                    <button
                                        onClick={() => toggleStatus(selectedMedecin.id)}
                                        className={`w-full flex items-center justify-center space-x-2 px-4 py-3 rounded-xl transition-colors ${selectedMedecin.statut === 'actif'
                                            ? 'bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 hover:bg-orange-100'
                                            : 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 hover:bg-green-100'
                                            }`}
                                    >
                                        {selectedMedecin.statut === 'actif' ? (
                                            <>
                                                <UserX className="w-5 h-5" />
                                                <span>Désactiver</span>
                                            </>
                                        ) : (
                                            <>
                                                <UserCheck className="w-5 h-5" />
                                                <span>Activer</span>
                                            </>
                                        )}
                                    </button>
                                    <button
                                        onClick={() => deleteMedecin(selectedMedecin.id)}
                                        className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                        <span>Supprimer</span>
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-8 text-center">
                                <Users className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                                <p className="text-gray-500 dark:text-gray-400">
                                    Sélectionnez un médecin pour voir ses détails
                                </p>
                            </div>
                        )}
                    </div>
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
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Prénom</label>
                                    <input
                                        type="text"
                                        value={newMedecin.prenom}
                                        onChange={(e) => setNewMedecin({ ...newMedecin, prenom: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Nom</label>
                                    <input
                                        type="text"
                                        value={newMedecin.nom}
                                        onChange={(e) => setNewMedecin({ ...newMedecin, nom: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email</label>
                                <input
                                    type="email"
                                    value={newMedecin.email}
                                    onChange={(e) => setNewMedecin({ ...newMedecin, email: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Téléphone</label>
                                <input
                                    type="tel"
                                    value={newMedecin.tel}
                                    onChange={(e) => setNewMedecin({ ...newMedecin, tel: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Spécialité</label>
                                <select
                                    value={newMedecin.specialite}
                                    onChange={(e) => setNewMedecin({ ...newMedecin, specialite: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                                >
                                    <option value="">Sélectionner...</option>
                                    <option value="Gynécologie-Obstétrique">Gynécologie-Obstétrique</option>
                                    <option value="Médecine Générale">Médecine Générale</option>
                                    <option value="Sage-Femme">Sage-Femme</option>
                                </select>
                            </div>
                        </div>
                        <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3">
                            <button onClick={() => setShowAddModal(false)} className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                                Annuler
                            </button>
                            <button onClick={addMedecin} className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">
                                <Save className="w-4 h-4" />
                                <span>Enregistrer</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
