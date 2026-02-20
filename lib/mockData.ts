// Mock Data for the application - Updated based on backend structure

// Enum types matching backend
export type Genre = 'MASCULIN' | 'FEMININ';

export type SpecialiteMedecin =
    | 'GYNECOLOGIE_OBSTETRIQUE'
    | 'MEDECINE_GENERALE'
    | 'PEDIATRIE'
    | 'SAGE_FEMME'
    | 'ANESTHESIE_REANIMATION'
    | 'RADIOLOGIE';

export const SPECIALITE_LABELS: Record<SpecialiteMedecin, string> = {
    'GYNECOLOGIE_OBSTETRIQUE': 'Gynécologie obstétrique',
    'MEDECINE_GENERALE': 'Médecine générale',
    'PEDIATRIE': 'Pédiatrie',
    'SAGE_FEMME': 'Sage-femme',
    'ANESTHESIE_REANIMATION': 'Anesthésie réanimation',
    'RADIOLOGIE': 'Radiologie'
};

export interface Dispositif {
    id: number;
    devEUI?: string;
    appKey?: string;
    appEUI?: string;
    infirmierId?: number;
    infirmierNom?: string;
    nomCentreDeSante: string;
    localisation: string;
    contact?: string;
    statut: 'actif' | 'inactif' | 'maintenance' | 'en_attente' | 'non_attribue';
    dateInstallation: string;
    nombrePatients: number;
    derniereMesure?: string;
    administrateurId?: number;
    administrateurNom?: string;
}

export interface Medecin {
    id: number;
    nom: string;
    prenom: string;
    email: string;
    tel: string;
    genre?: Genre;
    specialite?: SpecialiteMedecin;
    numeroCarteIdentite?: string;
    statut: 'actif' | 'inactif' | 'suspendu';
    dateInscription: string;
    nombreDiagnostics: number;
    derniereConnexion?: string;
}

export interface Infirmier {
    id: number;
    nom: string;
    prenom: string;
    telephone1: string;
    telephone2?: string;
    zoneAffectation: string;
    genre?: Genre;
    statut: 'actif' | 'inactif';
}

// Patient = Parametres dans le backend (identifié par identifiantPatient)
export interface Patient {
    id: number;
    identifiantPatient: string;
    age: number;
    semaineGrossesse: number;
    dispositifId: number;
    dispositif: Dispositif;
    telephone: string;
    statut: 'en_attente' | 'diagnostique' | 'archive';
}

export interface Parametres {
    id: number;
    patientId: number;
    poidsPatient: number;
    taillePatient: number; // Taille en cm
    temperature: number;
    pressionArterielleSystolique: number;
    pressionArterielleDiastolique: number;
    frequenceFoetale: number;
    frequenceCardiaqueMere: number; // Nouveau paramètre
    dateMesure: string;
    semaineGrossesse: number;
    glycemie: number; // Nouveau paramètre IA
    saturationOxygene?: number; // SpO2 en %
    dateDernieresRegles?: string; // DDR - Date des dernières règles
    verrouilleParMedecinId?: number; // Lock field
    verrouilleParMedecinNom?: string; // Nom du médecin qui verrouille
    verrouilleAt?: string; // Lock timestamp
    lockTimeoutMinutes?: number; // Lock timeout in minutes
    statut?: 'en_attente' | 'diagnostique' | 'archive';
    identifiantPatient?: string;
    agePatient?: number;
    nomCentreDeSante?: string;
    deveui?: string;
    localisation?: string;
    contact?: string;
    dispositifId?: number;
    diagnostic?: Diagnostic; // Lien avec la consultation
}

export interface Diagnostic {
    id: number;
    contenu: string;
    dateDiagnostic: string;
    medecinId: number;
    medecinNom?: string;
    patientId: number;
    niveauUrgence?: string;
}

// Mock Dispositifs
export const mockDispositifs: Dispositif[] = [
    {
        id: 1,
        devEUI: "A840410001819123",
        appEUI: "0000000000000000",
        appKey: "2B7E151628AED2A6ABF7158809CF4F3C",
        infirmierId: 1,
        nomCentreDeSante: "Centre de Santé de Yaoundé Centre",
        localisation: "Yaoundé, Mfoundi",
        contact: "+237 699 123 456",
        statut: "actif",
        dateInstallation: "2024-01-15",
        nombrePatients: 45,
        derniereMesure: "2025-12-22T21:30:00"
    },
    {
        id: 2,
        devEUI: "A840410001819124",
        appEUI: "0000000000000000",
        appKey: "2B7E151628AED2A6ABF7158809CF4F3D",
        nomCentreDeSante: "Hôpital de District de Douala",
        localisation: "Douala, Wouri",
        contact: "+237 677 234 567",
        statut: "actif",
        dateInstallation: "2024-02-20",
        nombrePatients: 78,
        derniereMesure: "2025-12-22T20:15:00"
    },
    {
        id: 3,
        devEUI: "A840410001819125",
        appEUI: "0000000000000000",
        appKey: "2B7E151628AED2A6ABF7158809CF4F3E",
        nomCentreDeSante: "Centre Médical de Bafoussam",
        localisation: "Bafoussam, Mifi",
        contact: "+237 655 345 678",
        statut: "actif",
        dateInstallation: "2024-03-10",
        nombrePatients: 32,
        derniereMesure: "2025-12-22T19:45:00"
    },
    {
        id: 4,
        devEUI: "A840410001819126",
        appEUI: "0000000000000000",
        appKey: "2B7E151628AED2A6ABF7158809CF4F3F",
        nomCentreDeSante: "Centre de Santé de Garoua",
        localisation: "Garoua, Bénoué",
        contact: "+237 690 456 789",
        statut: "maintenance",
        dateInstallation: "2024-04-05",
        nombrePatients: 28,
        derniereMesure: "2025-12-20T14:30:00"
    },
    {
        id: 5,
        devEUI: "A840410001819127",
        appEUI: "0000000000000000",
        appKey: "2B7E151628AED2A6ABF7158809CF4F30",
        nomCentreDeSante: "Hôpital Rural de Maroua",
        localisation: "Maroua, Diamaré",
        contact: "+237 688 567 890",
        statut: "actif",
        dateInstallation: "2024-05-12",
        nombrePatients: 56,
        derniereMesure: "2025-12-22T22:00:00"
    },
    {
        id: 6,
        devEUI: "A840410001819128",
        appEUI: "0000000000000000",
        appKey: "2B7E151628AED2A6ABF7158809CF4F31",
        nomCentreDeSante: "Centre de Santé de Bertoua",
        localisation: "Bertoua, Lom-et-Djérem",
        contact: "+237 677 678 901",
        statut: "inactif",
        dateInstallation: "2024-06-01",
        nombrePatients: 0,
        derniereMesure: undefined
    }
];

// Mock Infirmiers
export const mockInfirmiers: Infirmier[] = [
    {
        id: 1,
        nom: "Nguemo",
        prenom: "Sarah",
        telephone1: "+237 699 000 001",
        zoneAffectation: "Yaoundé - Mfoundi",
        statut: "actif"
    },
    {
        id: 2,
        nom: "Fouda",
        prenom: "Alain",
        telephone1: "+237 677 000 002",
        zoneAffectation: "Douala - Wouri",
        statut: "actif"
    },
    {
        id: 3,
        nom: "Kamdem",
        prenom: "Jules",
        telephone1: "+237 655 000 003",
        zoneAffectation: "Bafoussam - Mifi",
        statut: "actif"
    },
    {
        id: 4,
        nom: "Mbia",
        prenom: "Joseph",
        telephone1: "+237 680 000 004",
        zoneAffectation: "Garoua - Bénoué",
        statut: "actif"
    },
    {
        id: 5,
        nom: "Eto'o",
        prenom: "David",
        telephone1: "+237 695 000 005",
        zoneAffectation: "Maroua - Diamaré",
        statut: "actif"
    }
];

// Mock Médecins
export const mockMedecins: Medecin[] = [
    {
        id: 1,
        nom: "Mbarga",
        prenom: "Jean-Pierre",
        email: "jp.mbarga@maternicare.cm",

        tel: "+237 699 111 222",
        genre: "MASCULIN",
        specialite: "GYNECOLOGIE_OBSTETRIQUE",
        numeroCarteIdentite: "1122334455",
        statut: "actif",
        dateInscription: "2024-01-01",
        nombreDiagnostics: 145,
        derniereConnexion: "2025-12-22T20:30:00"
    },
    {
        id: 2,
        nom: "Nkoulou",
        prenom: "Marie-Claire",
        email: "mc.nkoulou@maternicare.cm",
        tel: "+237 677 333 444",
        genre: "FEMININ",
        specialite: "MEDECINE_GENERALE",
        statut: "actif",
        dateInscription: "2024-01-15",
        nombreDiagnostics: 98,
        derniereConnexion: "2025-12-22T18:45:00"
    },
    {
        id: 3,
        nom: "Fotso",
        prenom: "Emmanuel",
        email: "e.fotso@maternicare.cm",
        tel: "+237 655 555 666",
        genre: "MASCULIN",
        specialite: "GYNECOLOGIE_OBSTETRIQUE",
        statut: "inactif",
        dateInscription: "2024-02-01",
        nombreDiagnostics: 67,
        derniereConnexion: "2025-12-15T10:00:00"
    },
    {
        id: 4,
        nom: "Atangana",
        prenom: "Béatrice",
        email: "b.atangana@maternicare.cm",
        tel: "+237 690 777 888",
        genre: "FEMININ",
        specialite: "GYNECOLOGIE_OBSTETRIQUE",
        statut: "actif",
        dateInscription: "2024-03-01",
        nombreDiagnostics: 203,
        derniereConnexion: "2025-12-22T21:00:00"
    },
    {
        id: 5,
        nom: "Tchaptchet",
        prenom: "Paul",
        email: "p.tchaptchet@maternicare.cm",
        tel: "+237 655 999 000",
        genre: "MASCULIN",
        specialite: "MEDECINE_GENERALE",
        statut: "actif",
        dateInscription: "2024-04-15",
        nombreDiagnostics: 52,
        derniereConnexion: "2025-12-22T19:30:00"
    }
];

// Mock Patients (identifiés par identifiantPatient, pas de nom)
export const mockPatients: Patient[] = [
    {
        id: 1,
        identifiantPatient: "A840410001819123-P01",
        age: 28,
        semaineGrossesse: 32,
        telephone: "+237 699 001 001",
        dispositifId: 1,
        dispositif: mockDispositifs[0],
        statut: "en_attente"
    },
    {
        id: 2,
        identifiantPatient: "A840410001819123-P02",
        age: 32,
        semaineGrossesse: 28,
        telephone: "+237 677 002 002",
        dispositifId: 1,
        dispositif: mockDispositifs[0],
        statut: "en_attente"
    },
    {
        id: 3,
        identifiantPatient: "A840410001819124-P03",
        age: 25,
        semaineGrossesse: 36,
        telephone: "+237 655 003 003",
        dispositifId: 2,
        dispositif: mockDispositifs[1],
        statut: "en_attente"
    },
    {
        id: 4,
        identifiantPatient: "A840410001819124-P04",
        age: 29,
        semaineGrossesse: 24,
        telephone: "+237 690 004 004",
        dispositifId: 2,
        dispositif: mockDispositifs[1],
        statut: "en_attente"
    },
    {
        id: 5,
        identifiantPatient: "A840410001819125-P05",
        age: 35,
        semaineGrossesse: 30,
        telephone: "+237 688 005 005",
        dispositifId: 3,
        dispositif: mockDispositifs[2],
        statut: "en_attente"
    },
    {
        id: 6,
        identifiantPatient: "A840410001819125-P06",
        age: 27,
        semaineGrossesse: 38,
        telephone: "+237 699 006 006",
        dispositifId: 3,
        dispositif: mockDispositifs[2],
        statut: "en_attente"
    },
    {
        id: 7,
        identifiantPatient: "A840410001819127-P07",
        age: 31,
        semaineGrossesse: 26,
        telephone: "+237 677 007 007",
        dispositifId: 5,
        dispositif: mockDispositifs[4],
        statut: "en_attente"
    },
    {
        id: 8,
        identifiantPatient: "A840410001819127-P08",
        age: 24,
        semaineGrossesse: 34,
        telephone: "+237 655 008 008",
        dispositifId: 5,
        dispositif: mockDispositifs[4],
        statut: "en_attente"
    }
];

// Générer l'historique complet des paramètres pour un patient
export const generatePatientHistory = (patientId: number, count: number = 10): Parametres[] => {
    const baseDate = new Date();
    const history: Parametres[] = [];
    const patient = mockPatients.find(p => p.id === patientId);
    const baseSemaine = patient?.semaineGrossesse || 30;

    for (let i = 0; i < count; i++) {
        const date = new Date(baseDate);
        date.setDate(date.getDate() - i * 7); // Une mesure par semaine

        // Variations réalistes
        const isAbnormal = Math.random() < 0.15; // 15% de chances d'anomalie
        const hasDiagnostic = Math.random() < 0.4; // 40% de chances d'avoir une consultation liée

        const parametre: Parametres = {
            id: patientId * 100 + i,
            patientId,
            poidsPatient: parseFloat((60 + Math.random() * 20 + (count - i) * 0.3).toFixed(1)),
            taillePatient: parseFloat((150 + Math.random() * 25).toFixed(1)),
            temperature: parseFloat((36.2 + Math.random() * (isAbnormal ? 2 : 0.8)).toFixed(1)),
            pressionArterielleSystolique: Math.floor(105 + Math.random() * (isAbnormal ? 50 : 25)),
            pressionArterielleDiastolique: Math.floor(65 + Math.random() * (isAbnormal ? 30 : 15)),
            frequenceFoetale: Math.floor(120 + Math.random() * (isAbnormal ? 50 : 30)),
            frequenceCardiaqueMere: Math.floor(70 + Math.random() * (isAbnormal ? 40 : 20)), // 70-110 (normal) or 70-150 (abnormal)
            glycemie: parseFloat((isAbnormal ? 4.0 + Math.random() * 8.0 : 4.0 + Math.random() * 2.0).toFixed(1)), // 4-12 mmol/L (anormal) ou 4-6 mmol/L (normal)
            dateMesure: date.toISOString(),
            semaineGrossesse: Math.max(12, baseSemaine - i)
        };

        if (hasDiagnostic) {
            parametre.diagnostic = {
                id: i + 1000,
                patientId,
                medecinId: 1, // Simulé
                medecinNom: "Dr. Mbarga",
                dateDiagnostic: date.toISOString(), // Même date que la mesure
                contenu: isAbnormal
                    ? "Paramètres hors normes détectés. Repos strict prescrit et surveillance accrue de la tension."
                    : "Consultation de routine. Tout est normal. Continuer le suivi habituel."
            };
        }

        history.push(parametre);
    }

    return history;
};

// Statistiques pour le dashboard admin
export const getStatistics = () => {
    const dispositifsActifs = mockDispositifs.filter(d => d.statut === 'actif').length;
    const medecinsActifs = mockMedecins.filter(m => m.statut === 'actif').length;
    const patientsEnAttente = mockPatients.filter(p => p.statut === 'en_attente').length;
    const totalDiagnostics = mockMedecins.reduce((sum, m) => sum + m.nombreDiagnostics, 0);

    return {
        totalDispositifs: mockDispositifs.length,
        dispositifsActifs,
        dispositifsInactifs: mockDispositifs.filter(d => d.statut === 'inactif').length,
        dispositifsMaintenance: mockDispositifs.filter(d => d.statut === 'maintenance').length,
        totalMedecins: mockMedecins.length,
        medecinsActifs,
        medecinsInactifs: mockMedecins.filter(m => m.statut === 'inactif').length,
        totalPatients: mockPatients.length,
        patientsEnAttente,
        patientsDiagnostiques: mockPatients.filter(p => p.statut === 'diagnostique').length,
        totalDiagnostics,
        diagnosticsAujourdHui: Math.floor(Math.random() * 15) + 8,
        diagnosticsCetteSemaine: Math.floor(Math.random() * 50) + 35,
        diagnosticsCeMois: Math.floor(Math.random() * 150) + 120,
        tauxReponse: parseFloat((90 + Math.random() * 8).toFixed(1))
    };
};

// Historique des diagnostics récents (pour les statistiques)
export const mockRecentDiagnostics: Diagnostic[] = [
    {
        id: 1,
        contenu: "Paramètres vitaux normaux. Continuer le suivi régulier.",
        dateDiagnostic: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
        medecinId: 1,
        medecinNom: "Dr. Jean-Pierre Mbarga",
        patientId: 10
    },
    {
        id: 2,
        contenu: "Tension légèrement élevée. Recommander du repos et réduire le sel.",
        dateDiagnostic: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
        medecinId: 4,
        medecinNom: "Dr. Béatrice Atangana",
        patientId: 11
    },
    {
        id: 3,
        contenu: "Fréquence fœtale dans la norme. Prochain contrôle dans 2 semaines.",
        dateDiagnostic: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
        medecinId: 2,
        medecinNom: "Dr. Marie-Claire Nkoulou",
        patientId: 12
    },
    {
        id: 4,
        contenu: "Poids stable, bon développement. RAS.",
        dateDiagnostic: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
        medecinId: 1,
        medecinNom: "Dr. Jean-Pierre Mbarga",
        patientId: 13
    },
    {
        id: 5,
        contenu: "Légère anémie détectée. Prescrire supplément en fer.",
        dateDiagnostic: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
        medecinId: 5,
        medecinNom: "Dr. Paul Tchaptchet",
        patientId: 14
    }
];
