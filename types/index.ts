// Types matching backend DTOs

export interface Dispositif {
    id: number;
    devEUI: string;
    appEUI: string;
    appKey: string;
    nomCentreDeSante: string;
    localisation?: string;
    contact?: string;
    statut: string;
    dateInstallation?: string;
    createdAt: string;
    updatedAt: string;
}

export interface Medecin {
    id: number;
    nom: string;
    prenom: string;
    email: string;
    specialite?: string;
    numeroCarteIdentite?: string;
    tel?: string;
    statut: string;
    dateInscription: string;
    derniereConnexion?: string;
}

export interface Parametres {
    id: number;
    identifiantPatient: string;
    poidsPatient: number;
    temperature: number;
    pressionArterielleSystolique?: number;
    pressionArterielleDiastolique?: number;
    frequenceFoetale?: number;
    dateMesure: string;
    statut: string;
    dispositif: Dispositif;
    createdAt: string;
}

export interface Diagnostic {
    id: number;
    contenu: string;
    dateDiagnostic: string;
    medecin: Medecin;
    parametres: Parametres;
    createdAt: string;
    updatedAt: string;
}

// Request DTOs
export interface DiagnosticRequest {
    contenu: string;
    idMedecin: number;
    idParametres: number;
}

export interface DispositifRequest {
    devEUI: string;
    appEUI: string;
    appKey: string;
    nomCentreDeSante: string;
    localisation?: string;
    contact?: string;
    statut?: string;
    dateInstallation?: string;
}

export interface ParametresRequest {
    identifiantPatient: string;
    poidsPatient: number;
    temperature: number;
    pressionArterielleSystolique?: number;
    pressionArterielleDiastolique?: number;
    frequenceFoetale?: number;
    idDispositif: number;
}
