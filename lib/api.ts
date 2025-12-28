import axios from 'axios';
import type {
    Dispositif,
    Parametres,
    Diagnostic,
    DiagnosticRequest,
    DispositifRequest,
    ParametresRequest,
    Medecin
} from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

// Create axios instance
const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Dispositif API
export const dispositifApi = {
    getAll: () => api.get<Dispositif[]>('/dispositifs'),
    getById: (id: number) => api.get<Dispositif>(`/dispositifs/${id}`),
    create: (data: DispositifRequest) => api.post<Dispositif>('/dispositifs', data),
    update: (id: number, data: DispositifRequest) =>
        api.put<Dispositif>(`/dispositifs/${id}`, data),
    delete: (id: number) => api.delete(`/dispositifs/${id}`),
    searchByNomCentre: (nomCentre: string) =>
        api.get<Dispositif[]>(`/dispositifs/search?nomCentre=${nomCentre}`),
};

// Parametres API
export const parametresApi = {
    getAll: () => api.get<Parametres[]>('/parametres'),
    getById: (id: number) => api.get<Parametres>(`/parametres/${id}`),
    create: (data: ParametresRequest) => api.post<Parametres>('/parametres', data),
    update: (id: number, data: ParametresRequest) =>
        api.put<Parametres>(`/parametres/${id}`, data),
    delete: (id: number) => api.delete(`/parametres/${id}`),
    getByDispositif: (dispositifId: number) =>
        api.get<Parametres[]>(`/parametres/dispositif/${dispositifId}`),
    getByStatut: (statut: string) =>
        api.get<Parametres[]>(`/parametres/statut/${statut}`),
};

// Diagnostic API
export const diagnosticApi = {
    getAll: () => api.get<Diagnostic[]>('/diagnostics'),
    getById: (id: number) => api.get<Diagnostic>(`/diagnostics/${id}`),
    create: (data: DiagnosticRequest) => api.post<Diagnostic>('/diagnostics', data),
    update: (id: number, data: DiagnosticRequest) =>
        api.put<Diagnostic>(`/diagnostics/${id}`, data),
    delete: (id: number) => api.delete(`/diagnostics/${id}`),
    getByMedecin: (medecinId: number) =>
        api.get<Diagnostic[]>(`/diagnostics/medecin/${medecinId}`),
    getByParametres: (parametresId: number) =>
        api.get<Diagnostic[]>(`/diagnostics/parametres/${parametresId}`),
};

// Medecin API
export const medecinApi = {
    getAll: () => api.get<Medecin[]>('/medecins'),
    getById: (id: number) => api.get<Medecin>(`/medecins/${id}`),
};

export default api;
