import { Patient, Parametres, Diagnostic, Dispositif } from '@/lib/mockData';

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

    if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'Erreur serveur' }));
        throw new Error(error.message || `Erreur ${response.status}`);
    }

    if (response.status === 204) {
        return {} as T;
    }

    return response.json();
}

// =====================
// PARAMETRES API (Medical measurements)
// =====================
export interface ParametresApiResponse {
    id: number;
    identifiantPatient: string;
    patientId: number;
    agePatient: number;
    poidsPatient: number;
    taillePatient: number;
    temperature: number;
    pressionArterielleSystolique: number;
    pressionArterielleDiastolique: number;
    frequenceFoetale: number;
    frequenceCardiaqueMere: number;
    glycemie: number;
    saturationOxygene?: number;
    dateDernieresRegles?: string;
    semaineGrossesse: number;
    dateMesure: string;
    verrouilleParMedecinId?: number;
    verrouilleParMedecinNom?: string;
    verrouilleAt?: string;
    lockTimeoutMinutes?: number;
    statut?: 'en_attente' | 'diagnostique' | 'archive';
    dispositifId?: number;
    dispositif?: {
        id: number;
        devEUI: string;
        nomCentreDeSante: string;
        localisation: string;
        contact: string;
    };
    // Optionnel: nombre de diagnostics
    nombreDiagnostics?: number;
    nomCentreDeSante?: string;
    deveui?: string;
    localisation?: string;
    contact?: string;
    diagnostic?: {
        id: number;
        contenu: string;
        recommandations?: string;
        niveauUrgence?: string;
        dateDiagnostic: string;
        medecinId?: number;
        medecinNom?: string;
        medecinPrenom?: string;
    };
}

export const parametresApi = {
    getAll: async (): Promise<Parametres[]> => {
        const data = await fetchApi<ParametresApiResponse[]>('/parametres');
        return data.map(mapParametresFromApi);
    },

    getById: async (id: number): Promise<Parametres> => {
        const data = await fetchApi<ParametresApiResponse>(`/parametres/${id}`);
        return mapParametresFromApi(data);
    },

    getByPatientId: async (patientId: number | string): Promise<Parametres[]> => {
        const data = await fetchApi<ParametresApiResponse[]>(`/parametres/patient/${patientId}`);
        return data.map(mapParametresFromApi);
    },

    getByDispositifId: async (dispositifId: number): Promise<Parametres[]> => {
        const data = await fetchApi<ParametresApiResponse[]>(`/parametres/dispositif/${dispositifId}`);
        return data.map(mapParametresFromApi);
    }
};

function mapParametresFromApi(data: ParametresApiResponse): Parametres {
    return {
        id: data.id,
        patientId: data.patientId,
        poidsPatient: data.poidsPatient,
        taillePatient: data.taillePatient,
        temperature: data.temperature,
        pressionArterielleSystolique: data.pressionArterielleSystolique,
        pressionArterielleDiastolique: data.pressionArterielleDiastolique,
        frequenceFoetale: data.frequenceFoetale,
        frequenceCardiaqueMere: data.frequenceCardiaqueMere,
        glycemie: data.glycemie,
        saturationOxygene: data.saturationOxygene,
        dateDernieresRegles: data.dateDernieresRegles,
        dateMesure: data.dateMesure,
        semaineGrossesse: data.semaineGrossesse,
        verrouilleParMedecinId: data.verrouilleParMedecinId,
        verrouilleParMedecinNom: data.verrouilleParMedecinNom,
        verrouilleAt: data.verrouilleAt,
        lockTimeoutMinutes: data.lockTimeoutMinutes,
        statut: data.statut,
        identifiantPatient: data.identifiantPatient,
        agePatient: data.agePatient,
        nomCentreDeSante: data.nomCentreDeSante,
        deveui: data.deveui,
        localisation: data.localisation,
        contact: data.contact,
        diagnostic: data.diagnostic ? {
            id: data.diagnostic.id,
            contenu: data.diagnostic.contenu,
            dateDiagnostic: data.diagnostic.dateDiagnostic,
            medecinId: data.diagnostic.medecinId || 0,
            medecinNom: data.diagnostic.medecinNom ? `${data.diagnostic.medecinPrenom || ''} ${data.diagnostic.medecinNom}`.trim() : undefined,
            patientId: data.patientId
        } : undefined
    };
}

// =====================
// PATIENTS API (Derived from parametres with unique identifiantPatient)
// =====================
export interface PatientApiData {
    id: number;
    identifiantPatient: string;
    telephone?: string;
    age: number;
    semaineGrossesse: number;
    dispositifId: number;
    dispositif: {
        id: number;
        devEUI: string;
        nomCentreDeSante: string;
        localisation: string;
        contact: string;
        statut: string;
    };
    statut: 'en_attente' | 'diagnostique' | 'archive';
    dernieresMesures?: Parametres;
}

export interface PatientWithParams extends Patient {
    taillePatient?: number;
    latestParams?: Parametres;
}

export const patientsApi = {
    // Get all unique patients from parametres (grouped by identifiantPatient)
    // Also returns latest params for each patient
    getAllWithParams: async (adminId?: number): Promise<PatientWithParams[]> => {
        // Build URL with query params
        const url = adminId ? `/patients?adminId=${adminId}` : '/patients';

        const data = await fetchApi<any[]>(url);

        // Map PatientResponseDTO to PatientWithParams
        return data.map(p => ({
            id: p.id,
            identifiantPatient: p.identifiantPatient,
            age: p.age,
            semaineGrossesse: p.semaineGrossesse || 0,
            telephone: p.telephone || '',
            dispositifId: p.dispositifId || 0,
            dispositif: {
                id: p.dispositifId || 0,
                devEUI: p.deveui || '',
                nomCentreDeSante: p.nomCentreDeSante || '',
                localisation: p.localisation || '',
                contact: '', // Not in DTO
                statut: 'actif',
                dateInstallation: '',
                nombrePatients: 0
            },
            statut: p.statut as any || 'en_attente',
            taillePatient: p.taillePatient,
            latestParams: {
                id: p.id, // Using patient ID/Param ID from backend. PatientResponseDTO sends param ID
                patientId: p.id, // Warning: This might be param ID
                identifiantPatient: p.identifiantPatient,
                poidsPatient: p.poidsPatient,
                taillePatient: p.taillePatient,
                temperature: p.temperature,
                pressionArterielleSystolique: p.pressionArterielleSystolique,
                pressionArterielleDiastolique: p.pressionArterielleDiastolique,
                frequenceFoetale: p.frequenceFoetale,
                frequenceCardiaqueMere: p.frequenceCardiaqueMere,
                glycemie: p.glycemie,
                dateMesure: p.dateDerniereMesure,
                semaineGrossesse: p.semaineGrossesse,
                agePatient: p.age,
                saturationOxygene: p.saturationOxygene,
                dateDernieresRegles: p.dateDernieresRegles,
                dispositifId: p.dispositifId,
                verrouilleParMedecinId: p.verrouilleParMedecinId,
                verrouilleParMedecinNom: p.verrouilleParMedecinNom,
                verrouilleAt: p.verrouilleAt
            }
        }));
    },

    // Get all unique patients (without params for backward compatibility)
    getAll: async (adminId?: number): Promise<Patient[]> => {
        const patientsWithParams = await patientsApi.getAllWithParams(adminId);
        return patientsWithParams;
    },

    // Get patients pending diagnosis with latest params included
    getPendingDiagnosis: async (adminId?: number): Promise<PatientWithParams[]> => {
        // Use the /patients endpoint with status filter which now supports adminId filtering
        const params = new URLSearchParams();
        params.append('statut', 'en_attente');
        if (adminId) {
            params.append('adminId', adminId.toString());
        }

        const url = `/patients?${params.toString()}`;
        const data = await fetchApi<any[]>(url);

        // Map PatientResponseDTO to PatientWithParams
        return data.map(p => ({
            id: p.id,
            identifiantPatient: p.identifiantPatient,
            age: p.age,
            semaineGrossesse: p.semaineGrossesse || 0,
            telephone: p.telephone || '',
            dispositifId: p.dispositifId || 0,
            dispositif: {
                id: p.dispositifId || 0,
                devEUI: p.deveui || '',
                nomCentreDeSante: p.nomCentreDeSante || '',
                localisation: p.localisation || '',
                contact: '',
                statut: 'actif',
                dateInstallation: '',
                nombrePatients: 0
            },
            statut: p.statut as any || 'en_attente',
            taillePatient: p.taillePatient,
            // Note: PatientResponseDTO id is actually the Parametres ID because of how it's built in controller
            latestParams: {
                id: p.id,
                patientId: p.id,
                identifiantPatient: p.identifiantPatient,
                poidsPatient: p.poidsPatient,
                taillePatient: p.taillePatient,
                temperature: p.temperature,
                pressionArterielleSystolique: p.pressionArterielleSystolique,
                pressionArterielleDiastolique: p.pressionArterielleDiastolique,
                frequenceFoetale: p.frequenceFoetale,
                frequenceCardiaqueMere: p.frequenceCardiaqueMere,
                glycemie: p.glycemie,
                dateMesure: p.dateDerniereMesure,
                semaineGrossesse: p.semaineGrossesse,
                agePatient: p.age,
                saturationOxygene: p.saturationOxygene,
                dateDernieresRegles: p.dateDernieresRegles,
                dispositifId: p.dispositifId,
                verrouilleParMedecinId: p.verrouilleParMedecinId,
                verrouilleParMedecinNom: p.verrouilleParMedecinNom,
                verrouilleAt: p.verrouilleAt
            }
        }));
    },

    // Get a specific patient by ID (returns with params)
    getById: async (id: number): Promise<PatientWithParams | null> => {
        try {
            const p = await parametresApi.getById(id);
            if (!p) return null;

            // Map Parametres to PatientWithParams
            // Note: Parametres object (p) already contains the necessary fields flat
            return {
                id: p.id,
                identifiantPatient: p.identifiantPatient || '',
                age: (p as any).agePatient || (p as any).age || 0,
                semaineGrossesse: p.semaineGrossesse || 0,
                telephone: (p as any).contact || '',
                dispositifId: p.dispositifId || 0,
                dispositif: {
                    id: p.dispositifId || 0,
                    devEUI: (p as any).deveui || '',
                    nomCentreDeSante: (p as any).nomCentreDeSante || '',
                    localisation: (p as any).localisation || '',
                    contact: (p as any).contact || '',
                    statut: 'actif',
                    dateInstallation: '',
                    nombrePatients: 0
                },
                statut: p.statut as any || 'en_attente',
                latestParams: p
            };
        } catch (e) {
            console.error("Error in getById:", e);
            return null;
        }
    },

    // Get patient's measurement history by identifiantPatient
    getHistory: async (identifiantPatient: string): Promise<Parametres[]> => {
        return parametresApi.getByPatientId(identifiantPatient);
    }
};

// =====================
// DIAGNOSTIC API
// =====================
export interface DiagnosticApiRequest {
    contenu: string;
    medecinId: number;
    parametresId: number;
    niveauUrgence?: string;
}

export interface DiagnosticApiResponse {
    id: number;
    contenu: string;
    recommandations?: string;
    niveauUrgence?: string;
    dateDiagnostic: string;
    dateValidation?: string;
    medecinId: number;
    medecinNom?: string;
    medecinPrenom?: string;
    parametresId: number;
    identifiantPatient?: string;
    agePatient?: number;
    statut?: string;
}

export const diagnosticApi = {
    create: async (data: DiagnosticApiRequest): Promise<DiagnosticApiResponse> => {
        return fetchApi<DiagnosticApiResponse>('/diagnostics', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },

    getById: async (id: number): Promise<DiagnosticApiResponse> => {
        return fetchApi<DiagnosticApiResponse>(`/diagnostics/${id}`);
    },

    update: async (id: number, diagnostic: any): Promise<any> => {
        return fetchApi<any>(`/diagnostics/${id}`, {
            method: 'PUT',
            body: JSON.stringify(diagnostic),
        });
    },

    // Get average processing time
    getAverageProcessingTime: async (adminId?: number): Promise<number> => {
        const url = adminId ? `/diagnostics/stats/average-time?adminId=${adminId}` : '/diagnostics/stats/average-time';
        const response = await fetchApi<number | { average: number }>(url);
        // Handle potential object response if backend wraps it, though we returned Double directly
        if (typeof response === 'object' && response !== null && 'average' in response) {
            return (response as any).average;
        }
        return response as number;
    },

    getByParametresId: async (parametresId: number): Promise<DiagnosticApiResponse | null> => {
        try {
            return await fetchApi<DiagnosticApiResponse>(`/diagnostics/parametres/${parametresId}`);
        } catch {
            return null;
        }
    },

    getByMedecinId: async (medecinId: number): Promise<DiagnosticApiResponse[]> => {
        return fetchApi<DiagnosticApiResponse[]>(`/diagnostics/medecin/${medecinId}`);
    }
};

// =====================
// AI PREDICTION API
// =====================
export interface AIPredictionRequest {
    agePatient: number;
    poidsPatient: number;
    taillePatient: number;
    temperature: number;
    pressionArterielleSystolique: number;
    pressionArterielleDiastolique: number;
    frequenceFoetale: number;
    frequenceCardiaqueMere: number;
    glycemie: number;
    includeExplanation?: boolean;
}

// Backend response structure (PredictResponseDTO)
export interface AIPredictionBackendResponse {
    classePredite: string;
    scoreConfiance: number;
    probabilites: { [key: string]: number };
    explicationMedecin: string;
    explicationSHAP?: { [key: string]: any };
    recommandationsIA?: { [key: string]: any }[];
}

// Normalized response for frontend use
export interface AIPredictionResponse {
    classePredite: string;
    scoreConfiance: number;
    probabilites: { [key: string]: number };
    explicationMedecin: string;
    explicationSHAP?: { [key: string]: any };
    recommandationsIA?: { [key: string]: any }[];
}

export const aiApi = {
    predict: async (params: AIPredictionRequest): Promise<AIPredictionResponse> => {
        const response = await fetchApi<AIPredictionBackendResponse>('/ai/predict', {
            method: 'POST',
            body: JSON.stringify(params)
        });
        // Return as-is since it matches our interface
        return response;
    },

    health: async (): Promise<{ status: string }> => {
        return fetchApi<{ status: string }>('/ai/health');
    },

    modelInfo: async (): Promise<any> => {
        return fetchApi<any>('/ai/model-info');
    }
};

// =====================
// FEEDBACK IA API (AI Rating)
// =====================
export interface FeedbackIARequest {
    agePatient: number;
    poidsPatient: number;
    taillePatient: number;
    temperature: number;
    pressionSystolique: number;
    pressionDiastolique: number;
    frequenceFoetale: number;
    frequenceCardiaqueMere: number;
    glycemie?: number;
    classePredite: string;
    scoreConfiance: number;
    explicationMedecin?: string;
    noteMedecin: number;
    commentaireMedecin?: string;
    medecinId: number;
    parametresId?: number;
}

export interface FeedbackIAResponse {
    id: number;
    classePredite: string;
    scoreConfiance: number;
    noteMedecin: number;
    medecinNom?: string;
    createdAt: string;
}

export const feedbackIAApi = {
    create: async (feedback: FeedbackIARequest): Promise<FeedbackIAResponse> => {
        return fetchApi<FeedbackIAResponse>('/feedback-ia', {
            method: 'POST',
            body: JSON.stringify(feedback)
        });
    },

    getAll: async (): Promise<FeedbackIAResponse[]> => {
        return fetchApi<FeedbackIAResponse[]>('/feedback-ia');
    },

    getByMedecin: async (medecinId: number): Promise<FeedbackIAResponse[]> => {
        return fetchApi<FeedbackIAResponse[]>(`/feedback-ia/medecin/${medecinId}`);
    },

    exportCsv: async (): Promise<Blob> => {
        const response = await fetch(`${API_URL}/feedback-ia/export-csv`);
        if (!response.ok) throw new Error('Erreur lors de l\'export CSV');
        return response.blob();
    }
};

// =====================
// PARAMETRES LOCK API (Concurrent Access)
// =====================
export const parametresLockApi = {
    lock: async (parametresId: number, medecinId: number): Promise<ParametresApiResponse> => {
        return fetchApi<ParametresApiResponse>(`/parametres/${parametresId}/lock?medecinId=${medecinId}`, {
            method: 'POST'
        });
    },

    unlock: async (parametresId: number): Promise<ParametresApiResponse> => {
        return fetchApi<ParametresApiResponse>(`/parametres/${parametresId}/unlock`, {
            method: 'POST'
        });
    },

    checkLockStatus: async (parametresId: number, medecinId: number): Promise<boolean> => {
        return fetchApi<boolean>(`/parametres/${parametresId}/lock-status?medecinId=${medecinId}`);
    },

    renewLock: async (parametresId: number, medecinId: number): Promise<ParametresApiResponse> => {
        return fetchApi<ParametresApiResponse>(`/parametres/${parametresId}/lock-renew?medecinId=${medecinId}`, {
            method: 'POST'
        });
    }
};
