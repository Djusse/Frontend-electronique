'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { AdminSidebar } from '@/components/AdminSidebar';
import { mockDispositifs, Dispositif } from '@/lib/mockData';
import {
    Plus, X, Save, Search, Activity, MapPin, Phone,
    Calendar, Wifi, WifiOff, Wrench, Trash2
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function DispositifsPage() {
    const { user, isAuthenticated } = useAuth();
    const router = useRouter();
    const [dispositifs, setDispositifs] = useState<Dispositif[]>(mockDispositifs);
    const [searchTerm, setSearchTerm] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [selectedDispositif, setSelectedDispositif] = useState<Dispositif | null>(null);
    const [newDispositif, setNewDispositif] = useState({
        codeDispositif: '',
        nomCentreDeSante: '',
        localisation: '',
        contact: ''
    });

    useEffect(() => {
        if (!isAuthenticated || user?.role !== 'admin') {
            router.push('/login');
        }
    }, [isAuthenticated, user, router]);

    if (!isAuthenticated || user?.role !== 'admin') {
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
            default: return <Activity className="w-5 h-5" />;
        }
    };

    const getStatusColor = (statut: string) => {
        switch (statut) {
            case 'actif': return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400';
            case 'inactif': return 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400';
            case 'maintenance': return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400';
            default: return 'bg-gray-100 text-gray-600';
        }
    };

    const changeStatus = (id: number, newStatus: 'actif' | 'inactif' | 'maintenance') => {
        setDispositifs(prev => prev.map(d =>
            d.id === id ? { ...d, statut: newStatus } : d
        ));
        if (selectedDispositif?.id === id) {
            setSelectedDispositif({ ...selectedDispositif, statut: newStatus });
        }
    };

    const deleteDispositif = (id: number) => {
        if (confirm('Êtes-vous sûr de vouloir supprimer ce dispositif ?')) {
            setDispositifs(prev => prev.filter(d => d.id !== id));
            setSelectedDispositif(null);
        }
    };

    const addDispositif = () => {
        if (newDispositif.codeDispositif && newDispositif.nomCentreDeSante) {
            const newDev: Dispositif = {
                id: Math.max(...dispositifs.map(d => d.id)) + 1,
                ...newDispositif,
                statut: 'actif',
                dateInstallation: new Date().toISOString().split('T')[0],
                nombrePatients: 0,
                derniereMesure: undefined
            };
            setDispositifs(prev => [...prev, newDev]);
            setNewDispositif({ codeDispositif: '', nomCentreDeSante: '', localisation: '', contact: '' });
            setShowAddModal(false);
        }
    };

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
                <div className="grid grid-cols-3 gap-6 mb-8">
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

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Liste */}
                    <div className="lg:col-span-2">
                        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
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

                            <div className="divide-y divide-gray-100 dark:divide-gray-700 max-h-[500px] overflow-y-auto">
                                {filteredDispositifs.map((dispositif) => (
                                    <button
                                        key={dispositif.id}
                                        onClick={() => setSelectedDispositif(dispositif)}
                                        className={`w-full p-4 text-left hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors ${selectedDispositif?.id === dispositif.id ? 'bg-primary-50 dark:bg-primary-900/20' : ''
                                            }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center space-x-4">
                                                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                                                    <Activity className="w-6 h-6 text-white" />
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-gray-900 dark:text-white">{dispositif.codeDispositif}</p>
                                                    <p className="text-sm text-gray-500 dark:text-gray-400">{dispositif.nomCentreDeSante}</p>
                                                </div>
                                            </div>
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(dispositif.statut)}`}>
                                                {dispositif.statut}
                                            </span>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Détails */}
                    <div className="lg:col-span-1">
                        {selectedDispositif ? (
                            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-6 sticky top-8">
                                <div className="text-center mb-6">
                                    <div className="w-20 h-20 mx-auto bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mb-4">
                                        <Activity className="w-10 h-10 text-white" />
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">{selectedDispositif.codeDispositif}</h3>
                                    <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedDispositif.statut)}`}>
                                        {selectedDispositif.statut}
                                    </span>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex items-start space-x-3 text-gray-600 dark:text-gray-400">
                                        <Activity className="w-5 h-5 mt-0.5" />
                                        <div>
                                            <p className="text-sm font-medium text-gray-900 dark:text-white">{selectedDispositif.nomCentreDeSante}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-3 text-gray-600 dark:text-gray-400">
                                        <MapPin className="w-5 h-5" />
                                        <span className="text-sm">{selectedDispositif.localisation}</span>
                                    </div>
                                    <div className="flex items-center space-x-3 text-gray-600 dark:text-gray-400">
                                        <Phone className="w-5 h-5" />
                                        <span className="text-sm">{selectedDispositif.contact}</span>
                                    </div>
                                    <div className="flex items-center space-x-3 text-gray-600 dark:text-gray-400">
                                        <Calendar className="w-5 h-5" />
                                        <span className="text-sm">Installé le {selectedDispositif.dateInstallation}</span>
                                    </div>
                                </div>

                                <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                                    <p className="text-sm text-gray-500 dark:text-gray-400">Patients suivis</p>
                                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{selectedDispositif.nombrePatients}</p>
                                </div>

                                <div className="mt-6 space-y-2">
                                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Changer le statut:</p>
                                    <div className="grid grid-cols-3 gap-2">
                                        <button
                                            onClick={() => changeStatus(selectedDispositif.id, 'actif')}
                                            className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${selectedDispositif.statut === 'actif'
                                                    ? 'bg-green-500 text-white'
                                                    : 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 hover:bg-green-100'
                                                }`}
                                        >
                                            Actif
                                        </button>
                                        <button
                                            onClick={() => changeStatus(selectedDispositif.id, 'maintenance')}
                                            className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${selectedDispositif.statut === 'maintenance'
                                                    ? 'bg-yellow-500 text-white'
                                                    : 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400 hover:bg-yellow-100'
                                                }`}
                                        >
                                            Maintenance
                                        </button>
                                        <button
                                            onClick={() => changeStatus(selectedDispositif.id, 'inactif')}
                                            className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${selectedDispositif.statut === 'inactif'
                                                    ? 'bg-gray-500 text-white'
                                                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200'
                                                }`}
                                        >
                                            Inactif
                                        </button>
                                    </div>
                                </div>

                                <button
                                    onClick={() => deleteDispositif(selectedDispositif.id)}
                                    className="w-full mt-4 flex items-center justify-center space-x-2 px-4 py-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl hover:bg-red-100 transition-colors"
                                >
                                    <Trash2 className="w-5 h-5" />
                                    <span>Supprimer</span>
                                </button>
                            </div>
                        ) : (
                            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-8 text-center">
                                <Activity className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                                <p className="text-gray-500 dark:text-gray-400">Sélectionnez un dispositif</p>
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
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Contact</label>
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
        </div>
    );
}
