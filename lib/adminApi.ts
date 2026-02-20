import { Medecin, Infirmier, Dispositif } from '@/lib/mockData';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

// Helper function for API calls
async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${API_URL}${endpoint}`, {
        headers: {
            'Content-Type': 'application/json',
            ...options?.headers,
        },
        ...options,
    });

    // Get the response text first to handle both errors and empty bodies
    const text = await response.text();

    if (!response.ok) {
        let errorMsg = `Erreur ${response.status}`;
        try {
            const errorData = JSON.parse(text);
            errorMsg = errorData.message || errorMsg;
        } catch (e) {
            // Not a JSON error
        }
        throw new Error(errorMsg);
    }

    if (!text || response.status === 204) {
        return {} as T;
    }

    try {
        return JSON.parse(text);
    } catch (e) {
        console.error('Failed to parse JSON response:', text);
        return {} as T;
    }
}

// =====================
// MEDECINS API
// =====================
export const medecinsApi = {
    getAll: async (adminId?: number): Promise<Medecin[]> => {
        const url = adminId ? `/medecins?adminId=${adminId}` : '/medecins';
        const data = await fetchApi<any[]>(url);
        // Map backend fields to frontend interface
        return data.map(m => ({
            id: m.id,
            nom: m.nom,
            prenom: m.prenom,
            email: m.email,
            tel: m.tel || '',
            genre: m.genre,
            specialite: m.specialite,
            numeroCarteIdentite: m.numeroCarteIdentite,
            statut: m.statut?.toLowerCase() === 'actif' ? 'actif' :
                m.statut?.toLowerCase() === 'suspendu' ? 'suspendu' : 'inactif',
            dateInscription: m.dateInscription?.split('T')[0] || '',
            nombreDiagnostics: m.nombreDiagnostics || 0,
            derniereConnexion: m.derniereConnexion
        }));
    },

    create: async (medecin: {
        nom: string;
        prenom: string;
        email: string;
        tel?: string;
        genre?: string;
        specialite?: string;
        numeroCarteIdentite?: string;
        motDePasse?: string;
        administrateurId?: number;
    }): Promise<Medecin> => {
        const requestBody: any = {
            ...medecin,
            statut: 'ACTIF'
        };
        // Only include password if provided, otherwise backend uses default
        if (medecin.motDePasse) {
            requestBody.motDePasse = medecin.motDePasse;
        }
        if (medecin.administrateurId) {
            requestBody.administrateurId = medecin.administrateurId;
        }
        const data = await fetchApi<any>('/medecins', {
            method: 'POST',
            body: JSON.stringify(requestBody),
        });
        return {
            id: data.id,
            nom: data.nom,
            prenom: data.prenom,
            email: data.email,
            tel: data.tel || '',
            genre: data.genre,
            specialite: data.specialite,
            numeroCarteIdentite: data.numeroCarteIdentite,
            statut: data.statut?.toLowerCase() === 'actif' ? 'actif' :
                data.statut?.toLowerCase() === 'suspendu' ? 'suspendu' : 'inactif',
            dateInscription: data.dateInscription?.split('T')[0] || new Date().toISOString().split('T')[0],
            nombreDiagnostics: data.nombreDiagnostics || 0,
            derniereConnexion: data.derniereConnexion
        };
    },

    update: async (id: number, medecin: Partial<{
        nom: string;
        prenom: string;
        email: string;
        tel: string;
        genre: string;
        specialite: string;
        numeroCarteIdentite: string;
        statut: string;
        administrateurId: number;
    }>): Promise<Medecin> => {
        const data = await fetchApi<any>(`/medecins/${id}`, {
            method: 'PUT',
            body: JSON.stringify({
                ...medecin,
                statut: medecin.statut?.toUpperCase()
            }),
        });
        return {
            id: data.id,
            nom: data.nom,
            prenom: data.prenom,
            email: data.email,
            tel: data.tel || '',
            genre: data.genre,
            specialite: data.specialite,
            numeroCarteIdentite: data.numeroCarteIdentite,
            statut: data.statut?.toLowerCase() === 'actif' ? 'actif' :
                data.statut?.toLowerCase() === 'suspendu' ? 'suspendu' : 'inactif',
            dateInscription: data.dateInscription?.split('T')[0] || '',
            nombreDiagnostics: data.nombreDiagnostics || 0,
            derniereConnexion: data.derniereConnexion
        };
    },

    updateStatut: async (id: number, statut: string): Promise<Medecin> => {
        const data = await fetchApi<any>(`/medecins/${id}/statut`, {
            method: 'PATCH',
            body: JSON.stringify({ statut: statut.toUpperCase() }),
        });
        return {
            id: data.id,
            nom: data.nom,
            prenom: data.prenom,
            email: data.email,
            tel: data.tel || '',
            genre: data.genre,
            specialite: data.specialite,
            numeroCarteIdentite: data.numeroCarteIdentite,
            statut: data.statut?.toLowerCase() === 'actif' ? 'actif' :
                data.statut?.toLowerCase() === 'suspendu' ? 'suspendu' : 'inactif',
            dateInscription: data.dateInscription?.split('T')[0] || '',
            nombreDiagnostics: data.nombreDiagnostics || 0,
            derniereConnexion: data.derniereConnexion
        };
    },

    delete: async (id: number): Promise<void> => {
        await fetchApi<void>(`/medecins/${id}`, { method: 'DELETE' });
    }
};

// =====================
// INFIRMIERS API
// =====================
export const infirmiersApi = {
    getAll: async (adminId?: number): Promise<Infirmier[]> => {
        const url = adminId ? `/infirmiers?adminId=${adminId}` : '/infirmiers';
        const data = await fetchApi<any[]>(url);
        return data.map(i => ({
            id: i.id,
            nom: i.nom,
            prenom: i.prenom,
            telephone1: i.telephone1 || '',
            telephone2: i.telephone2,
            zoneAffectation: i.zoneAffectation || '',
            genre: i.genre,
            statut: i.statut?.toLowerCase() === 'actif' ? 'actif' : 'inactif'
        }));
    },

    create: async (infirmier: {
        nom: string;
        prenom: string;
        telephone1: string;
        telephone2?: string;
        zoneAffectation: string;
        genre?: string;
        administrateurId?: number;
    }): Promise<Infirmier> => {
        const data = await fetchApi<any>('/infirmiers', {
            method: 'POST',
            body: JSON.stringify({
                ...infirmier,
                statut: 'actif'
            }),
        });
        return {
            id: data.id,
            nom: data.nom,
            prenom: data.prenom,
            telephone1: data.telephone1 || '',
            telephone2: data.telephone2,
            zoneAffectation: data.zoneAffectation || '',
            genre: data.genre,
            statut: 'actif'
        };
    },

    update: async (id: number, infirmier: Partial<{
        nom: string;
        prenom: string;
        telephone1: string;
        telephone2: string;
        zoneAffectation: string;
        genre: string;
        statut: string;
        administrateurId: number;
    }>): Promise<Infirmier> => {
        const data = await fetchApi<any>(`/infirmiers/${id}`, {
            method: 'PUT',
            body: JSON.stringify({
                ...infirmier,
                statut: infirmier.statut?.toUpperCase()
            }),
        });
        return {
            id: data.id,
            nom: data.nom,
            prenom: data.prenom,
            telephone1: data.telephone1 || '',
            telephone2: data.telephone2,
            zoneAffectation: data.zoneAffectation || '',
            genre: data.genre,
            statut: data.statut?.toLowerCase() === 'actif' ? 'actif' : 'inactif'
        };
    },

    updateStatut: async (id: number, statut: string): Promise<Infirmier> => {
        const data = await fetchApi<any>(`/infirmiers/${id}/statut`, {
            method: 'PATCH',
            body: JSON.stringify({ statut: statut.toUpperCase() }),
        });
        return {
            id: data.id,
            nom: data.nom,
            prenom: data.prenom,
            telephone1: data.telephone1 || '',
            telephone2: data.telephone2,
            zoneAffectation: data.zoneAffectation || '',
            genre: data.genre,
            statut: data.statut?.toLowerCase() === 'actif' ? 'actif' : 'inactif'
        };
    },

    delete: async (id: number): Promise<void> => {
        await fetchApi<void>(`/infirmiers/${id}`, { method: 'DELETE' });
    }
};

// =====================
// DISPOSITIFS API
// =====================
export const dispositifsApi = {
    getAll: async (adminId?: number): Promise<Dispositif[]> => {
        const url = adminId ? `/dispositifs?adminId=${adminId}` : '/dispositifs';
        const data = await fetchApi<any[]>(url);
        return data.map(d => ({
            id: d.id,
            devEUI: d.deveui,
            appEUI: d.appeui,
            appKey: d.appkey,
            infirmierId: d.infirmierLocal?.id || d.infirmierLocalId,
            nomCentreDeSante: d.nomCentreDeSante || '',
            localisation: d.localisation || '',
            contact: d.contact || '',
            statut: d.statut?.toLowerCase() === 'actif' ? 'actif' :
                d.statut?.toLowerCase() === 'maintenance' ? 'maintenance' :
                    d.statut?.toLowerCase() === 'en_attente' ? 'en_attente' :
                        d.statut?.toLowerCase() === 'en_attente_activation' ? 'en_attente' :
                            d.statut?.toLowerCase() === 'non_attribue' ? 'non_attribue' : 'inactif',
            dateInstallation: d.dateInstallation || d.createdAt?.split('T')[0] || '',
            nombrePatients: d.nombreParametres || 0,
            derniereMesure: d.updatedAt,
            infirmierNom: d.infirmierLocal ? `${d.infirmierLocal.prenom} ${d.infirmierLocal.nom}` : undefined,
            administrateurId: d.administrateurId,
            administrateurNom: d.administrateurNom
        }));
    },

    create: async (dispositif: {
        devEUI: string;
        appEUI: string;
        appKey: string;
        nomCentreDeSante: string;
        localisation: string;
        contact?: string;
    }): Promise<Dispositif> => {
        const requestBody = {
            deveui: dispositif.devEUI,
            appeui: dispositif.appEUI,
            appkey: dispositif.appKey,
            nomCentreDeSante: dispositif.nomCentreDeSante,
            localisation: dispositif.localisation,
            contact: dispositif.contact || 'non défini',
        };
        const data = await fetchApi<any>('/dispositifs', {
            method: 'POST',
            body: JSON.stringify(requestBody),
        });
        return {
            id: data.id,
            devEUI: data.deveui,
            appEUI: data.appeui,
            appKey: data.appkey,
            nomCentreDeSante: data.nomCentreDeSante || '',
            localisation: data.localisation || '',
            contact: data.contact || '',
            statut: 'non_attribue',
            dateInstallation: new Date().toISOString().split('T')[0],
            nombrePatients: 0,
            derniereMesure: undefined
        };
    },

    update: async (id: number, dispositif: Partial<{
        devEUI: string;
        appEUI: string;
        appKey: string;
        nomCentreDeSante: string;
        localisation: string;
        contact: string;
        statut: string;
        infirmierLocalId: number;
    }>): Promise<Dispositif> => {
        // Map frontend field names to backend field names
        const requestBody: any = {
            deveui: dispositif.devEUI,
            appeui: dispositif.appEUI,
            appkey: dispositif.appKey,
            nomCentreDeSante: dispositif.nomCentreDeSante,
            localisation: dispositif.localisation,
            contact: dispositif.contact,
            infirmierLocalId: dispositif.infirmierLocalId,
            statut: dispositif.statut?.toUpperCase()
        };
        const data = await fetchApi<any>(`/dispositifs/${id}`, {
            method: 'PUT',
            body: JSON.stringify(requestBody),
        });
        return {
            id: data.id,
            devEUI: data.deveui,
            appEUI: data.appeui,
            appKey: data.appkey,
            infirmierId: data.infirmierLocalId,
            nomCentreDeSante: data.nomCentreDeSante || '',
            localisation: data.localisation || '',
            contact: data.contact || '',
            statut: data.statut?.toLowerCase() === 'actif' ? 'actif' :
                data.statut?.toLowerCase() === 'maintenance' ? 'maintenance' :
                    data.statut?.toLowerCase() === 'en_attente_activation' ? 'en_attente' : 'inactif',
            dateInstallation: data.createdAt?.split('T')[0] || '',
            nombrePatients: 0,
            derniereMesure: data.updatedAt,
            infirmierNom: data.infirmierLocal ? `${data.infirmierLocal.prenom} ${data.infirmierLocal.nom}` : undefined,
            administrateurId: data.administrateurId,
            administrateurNom: data.administrateurNom
        };
    },

    updateStatut: async (id: number, statut: string): Promise<Dispositif> => {
        const data = await fetchApi<any>(`/dispositifs/${id}/statut`, {
            method: 'PATCH',
            body: JSON.stringify({ statut: statut.toUpperCase() }),
        });
        return {
            id: data.id,
            devEUI: data.deveui,
            appEUI: data.appeui,
            appKey: data.appkey,
            infirmierId: data.infirmierLocalId,
            nomCentreDeSante: data.nomCentreDeSante || '',
            localisation: data.localisation || '',
            contact: data.contact || '',
            statut: data.statut?.toLowerCase() === 'actif' ? 'actif' :
                data.statut?.toLowerCase() === 'maintenance' ? 'maintenance' : 'inactif',
            dateInstallation: data.createdAt?.split('T')[0] || '',
            nombrePatients: 0,
            derniereMesure: data.updatedAt,
            infirmierNom: data.infirmierLocal ? `${data.infirmierLocal.prenom} ${data.infirmierLocal.nom}` : undefined,
            administrateurId: data.administrateurId,
            administrateurNom: data.administrateurNom
        };
    },

    activer: async (id: number, infirmierId: number): Promise<Dispositif> => {
        const data = await fetchApi<any>(`/dispositifs/${id}/activer`, {
            method: 'PATCH',
            body: JSON.stringify({ infirmierId }),
        });
        return {
            id: data.id,
            devEUI: data.deveui,
            appEUI: data.appeui,
            appKey: data.appkey,
            infirmierId: data.infirmierLocalId,
            nomCentreDeSante: data.nomCentreDeSante || '',
            localisation: data.localisation || '',
            contact: data.contact || '',
            statut: 'actif',
            dateInstallation: data.createdAt?.split('T')[0] || '',
            nombrePatients: 0,
            derniereMesure: data.updatedAt,
            infirmierNom: data.infirmierLocal ? `${data.infirmierLocal.prenom} ${data.infirmierLocal.nom}` : undefined,
            administrateurId: data.administrateurId,
            administrateurNom: data.administrateurNom
        };
    },

    attribuer: async (id: number, adminId: number): Promise<Dispositif> => {
        const data = await fetchApi<any>(`/dispositifs/${id}/attribuer?adminId=${adminId}`, {
            method: 'PATCH',
        });
        return {
            id: data.id,
            devEUI: data.deveui,
            appEUI: data.appeui,
            appKey: data.appkey,
            nomCentreDeSante: data.nomCentreDeSante || '',
            localisation: data.localisation || '',
            contact: data.contact || '',
            statut: 'en_attente',
            dateInstallation: data.createdAt?.split('T')[0] || '',
            nombrePatients: 0,
            derniereMesure: data.updatedAt,
            administrateurId: data.administrateurId,
            administrateurNom: data.administrateurNom
        };
    },

    delete: async (id: number): Promise<void> => {
        await fetchApi<void>(`/dispositifs/${id}`, { method: 'DELETE' });
    }
};

// =====================
// STATISTICS API
// =====================
// =====================
// STATISTICS API
// =====================
// =====================
export interface DashboardStats {
    totalDispositifs: number;
    dispositifsActifs: number;
    dispositifsInactifs: number;
    dispositifsMaintenance: number;
    dispositifsEnAttente: number;
    dispositifsNonAttribue: number;
    totalMedecins: number;
    medecinsActifs: number;
    medecinsInactifs: number;
    medecinsSuspendus: number;
    totalInfirmiers: number;
    infirmiersActifs: number;
    totalPatients: number;
    patientsEnAttente: number;
    patientsDiagnostiques: number;
    totalParametres: number;
    parametresEnAttente: number;
    totalDiagnostics: number;
    diagnosticsAujourdHui: number;
    diagnosticsCetteSemaine: number;
    diagnosticsCeMois: number;
    tauxReponse: number;
}

export interface AdminPerformance {
    id: number;
    nom: string;
    email: string;
    totalDiagnostics: number;
}

export interface TrendData {
    diagnosticsByDay: Record<string, number>;
    weeklyTrends: Record<string, number>;
    monthlyTrends: Record<string, number>;
    quarterlyTrends: Record<string, number>;
    yearlyTrends: Record<string, number>;
    emergencyDistribution: Record<string, number>;
    specialtyDistribution: Record<string, number>;
    centreActivity: Record<string, number>;
    adminPerformance: AdminPerformance[];
}

export const statistiquesApi = {
    getAll: async (adminId?: number): Promise<DashboardStats> => {
        const url = adminId ? `/statistiques?adminId=${adminId}` : '/statistiques';
        return await fetchApi<DashboardStats>(url);
    },
    getTrends: async (adminId?: number): Promise<TrendData> => {
        const url = adminId ? `/statistiques/trends?adminId=${adminId}` : '/statistiques/trends';
        return await fetchApi<TrendData>(url);
    }
};

// =====================
// SMS API
// =====================
export interface SmsMessage {
    id: number;
    infirmierId: number;
    infirmierNom: string;
    telephone: string;
    message: string;
    sentAt: string;
    sentBy: string;
    status: 'SIMULATED' | 'PENDING' | 'SENT' | 'FAILED';
}

export const smsApi = {
    send: async (infirmierId: number, message: string, administrateurId: number): Promise<SmsMessage> => {
        const data = await fetchApi<any>('/sms-messages', {
            method: 'POST',
            body: JSON.stringify({ infirmierId, message, administrateurId }),
        });
        return {
            id: data.id,
            infirmierId: data.infirmierId,
            infirmierNom: data.infirmierNom,
            telephone: data.telephone,
            message: data.message,
            sentAt: data.sentAt,
            sentBy: data.sentBy,
            status: data.status
        };
    },

    getHistory: async (infirmierId: number): Promise<SmsMessage[]> => {
        const data = await fetchApi<any[]>(`/sms-messages/infirmier/${infirmierId}`);
        return data.map(sms => ({
            id: sms.id,
            infirmierId: sms.infirmierId,
            infirmierNom: sms.infirmierNom,
            telephone: sms.telephone,
            message: sms.message,
            sentAt: sms.sentAt,
            sentBy: sms.sentBy,
            status: sms.status
        }));
    },

    getCount: async (infirmierId: number): Promise<number> => {
        return await fetchApi<number>(`/sms-messages/infirmier/${infirmierId}/count`);
    }
};

// =====================
// ADMIN MANAGEMENT API (Super Admin)
// =====================
export interface Administrateur {
    id: number;
    nom: string;
    email: string;
    role: 'ADMIN' | 'SUPER_ADMIN';
    statut: 'ACTIF' | 'SUSPENDU' | 'SUPPRIME';
    numeroCni?: string;
    tel?: string;
    tel2?: string;
    genre?: 'MASCULIN' | 'FEMININ';
    doitChangerMotDePasse?: boolean;
    tempPassword?: string;
    createdAt: string;
    updatedAt: string;
    patientLockTimeout: number;
}

export interface AdministrateurRequest {
    nom: string;
    email: string;
    motDePasse?: string; // Optional for update
    numeroCni?: string;
    tel?: string;
    tel2?: string;
    genre?: 'MASCULIN' | 'FEMININ';
    role?: 'ADMIN' | 'SUPER_ADMIN';
}

export const adminManagementApi = {
    getAll: async (): Promise<Administrateur[]> => {
        return fetchApi<Administrateur[]>('/administrateurs');
    },

    getById: async (id: number): Promise<Administrateur> => {
        return fetchApi<Administrateur>(`/administrateurs/${id}`);
    },

    create: async (data: AdministrateurRequest): Promise<Administrateur> => {
        return fetchApi<Administrateur>('/administrateurs', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },

    update: async (id: number, data: AdministrateurRequest): Promise<Administrateur> => {
        return fetchApi<Administrateur>(`/administrateurs/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    },

    updateStatut: async (id: number, statut: 'ACTIF' | 'SUSPENDU' | 'SUPPRIME'): Promise<Administrateur> => {
        return fetchApi<Administrateur>(`/administrateurs/${id}/statut?statut=${statut}`, {
            method: 'PATCH'
        });
    },

    delete: async (id: number): Promise<void> => {
        return fetchApi<void>(`/administrateurs/${id}`, {
            method: 'DELETE'
        });
    },

    changePassword: async (id: number, oldPassword: string, newPassword: string): Promise<void> => {
        return fetchApi<void>(`/administrateurs/${id}/password`, {
            method: 'PATCH',
            body: JSON.stringify({
                ancienMotDePasse: oldPassword,
                nouveauMotDePasse: newPassword
            })
        });
    },
    updateLockTimeout: async (id: number, timeout: number): Promise<Administrateur> => {
        return fetchApi<Administrateur>(`/administrateurs/${id}/lock-timeout?timeout=${timeout}`, {
            method: 'PATCH'
        });
    }
};

// =====================
// PASSWORD RESET API
// =====================
export const passwordResetApi = {
    initiate: async (email: string): Promise<void> => {
        await fetchApi('/auth/forgot-password', {
            method: 'POST',
            body: JSON.stringify({ email }),
        });
    },

    verifyCode: async (email: string, code: string): Promise<boolean> => {
        return await fetchApi<boolean>('/auth/verify-code', {
            method: 'POST',
            body: JSON.stringify({ email, code }),
        });
    },

    resetPassword: async (email: string, code: string, newPassword: string): Promise<void> => {
        await fetchApi('/auth/reset-password', {
            method: 'POST',
            body: JSON.stringify({ email, code, newPassword }),
        });
    }
};
