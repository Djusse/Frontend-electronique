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
    temperature: number;
    pressionArterielleSystolique: number;
    pressionArterielleDiastolique: number;
    frequenceFoetale: number;
    glycemie: number;
    semaineGrossesse: number;
    dateMesure: string;
    verrouilleParMedecinId?: number;
    verrouilleAt?: string;
    statut?: 'en_attente' | 'diagnostique' | 'archive';
    dispositifId?: number;
    dispositif?: {
        id: number;
        codeDispositif: string;
        nomCentreDeSante: string;
        localisation: string;
        contact: string;
    };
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
        temperature: data.temperature,
        pressionArterielleSystolique: data.pressionArterielleSystolique,
        pressionArterielleDiastolique: data.pressionArterielleDiastolique,
        frequenceFoetale: data.frequenceFoetale,
        glycemie: data.glycemie,
        dateMesure: data.dateMesure,
        semaineGrossesse: data.semaineGrossesse,
        verrouilleParMedecinId: data.verrouilleParMedecinId,
        verrouilleAt: data.verrouilleAt,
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
        codeDispositif: string;
        nomCentreDeSante: string;
        localisation: string;
        contact: string;
        statut: string;
    };
    statut: 'en_attente' | 'diagnostique' | 'archive';
    dernieresMesures?: Parametres;
}

export interface PatientWithParams extends Patient {
    latestParams?: Parametres;
}

export const patientsApi = {
    // Get all unique patients from parametres (grouped by identifiantPatient)
    // Also returns latest params for each patient
    getAllWithParams: async (): Promise<PatientWithParams[]> => {
        const data = await fetchApi<ParametresApiResponse[]>('/parametres');

        // Group by identifiantPatient to get unique patients, keeping latest params
        const patientMap = new Map<string, { patient: PatientApiData; latestParams: ParametresApiResponse }>();

        for (const param of data) {
            const existing = patientMap.get(param.identifiantPatient);
            if (!existing || new Date(param.dateMesure) > new Date(existing.latestParams.dateMesure)) {
                patientMap.set(param.identifiantPatient, {
                    patient: {
                        id: param.patientId || param.id,
                        identifiantPatient: param.identifiantPatient,
                        age: param.agePatient || 0,
                        semaineGrossesse: param.semaineGrossesse,
                        dispositifId: param.dispositifId || 0,
                        dispositif: param.dispositif ? {
                            id: param.dispositif.id,
                            codeDispositif: param.dispositif.codeDispositif || '',
                            nomCentreDeSante: param.dispositif.nomCentreDeSante || '',
                            localisation: param.dispositif.localisation || '',
                            contact: param.dispositif.contact || '',
                            statut: 'actif'
                        } : {
                            id: 0,
                            codeDispositif: '',
                            nomCentreDeSante: 'Centre non assigné',
                            localisation: '',
                            contact: '',
                            statut: 'inconnu'
                        },
                        statut: (param.statut as any) || 'en_attente',
                        telephone: ''
                    },
                    latestParams: param
                });
            }
        }

        return Array.from(patientMap.values()).map(({ patient: p, latestParams }) => ({
            id: p.id,
            identifiantPatient: p.identifiantPatient,
            age: p.age,
            semaineGrossesse: p.semaineGrossesse,
            telephone: p.telephone || '',
            dispositifId: p.dispositifId,
            dispositif: {
                id: p.dispositif.id,
                codeDispositif: p.dispositif.codeDispositif,
                nomCentreDeSante: p.dispositif.nomCentreDeSante,
                localisation: p.dispositif.localisation,
                contact: p.dispositif.contact,
                statut: p.dispositif.statut as 'actif' | 'inactif' | 'maintenance',
                dateInstallation: '',
                nombrePatients: 0
            },
            statut: p.statut,
            latestParams: mapParametresFromApi(latestParams)
        }));
    },

    // Get all unique patients (without params for backward compatibility)
    getAll: async (): Promise<Patient[]> => {
        const patientsWithParams = await patientsApi.getAllWithParams();
        return patientsWithParams;
    },

    // Get patients pending diagnosis with latest params included
    getPendingDiagnosis: async (): Promise<PatientWithParams[]> => {
        // Use the new simplified endpoint that returns only parameters without diagnosis
        const data = await fetchApi<ParametresApiResponse[]>('/parametres/pending');

        // Map ParametresApiResponse to PatientWithParams
        return data.map(param => ({
            id: param.patientId || param.id, // Assuming param has patientId or we use param.id as fallback, though ParametresResponseDTO uses identifiantPatient mostly
            identifiantPatient: param.identifiantPatient,
            age: param.agePatient || 0,
            semaineGrossesse: param.semaineGrossesse,
            dispositifId: param.dispositifId || 0,
            dispositif: param.dispositif ? {
                id: param.dispositif.id,
                codeDispositif: param.dispositif.codeDispositif || '',
                nomCentreDeSante: param.dispositif.nomCentreDeSante || '',
                localisation: param.dispositif.localisation || '',
                contact: param.dispositif.contact || '',
                statut: 'actif'
            } : {
                id: 0,
                codeDispositif: '',
                nomCentreDeSante: 'Centre non assigné',
                localisation: '',
                contact: '',
                statut: 'inconnu'
            },
            statut: (param.statut as any) || 'en_attente',
            telephone: '',
            latestParams: param
        }));
    },

    // Get a specific patient by ID (returns with params)
    getById: async (id: number): Promise<PatientWithParams | null> => {
        const allPatients = await patientsApi.getAllWithParams();
        return allPatients.find(p => p.id === id) || null;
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
    getAverageProcessingTime: async (): Promise<number> => {
        const response = await fetchApi<number | { average: number }>('/diagnostics/stats/average-time');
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
    temperature: number;
    pressionArterielleSystolique: number;
    pressionArterielleDiastolique: number;
    frequenceFoetale: number;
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
    temperature: number;
    pressionSystolique: number;
    pressionDiastolique: number;
    frequenceFoetale: number;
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
    }
};
