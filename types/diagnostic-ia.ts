// Types pour les diagnostics IA

export interface ParametreInfluent {
    nom: string;
    valeur: number;
    shapValue: number;
    impact: 'positif' | 'negatif';
}

export interface Explication {
    parametresInfluents: ParametreInfluent[];
    methode: string;
    baseValue: number;
}

export interface Recommandation {
    categorie: string;
    description: string;
    priorite: 'haute' | 'moyenne' | 'basse';
}

export interface DiagnosticIA {
    id: number;
    classePredite: string;
    scoreConfiance: number;
    probabilites: Record<string, number>;
    explication?: Explication;
    recommandations: Recommandation[];
    parametresId: number;
    identifiantPatient: string;
    valideParMedecin?: boolean | null;
    commentaireMedecin?: string;
    medecinValidateurId?: number;
    medecinValidateurNom?: string;
    noteIa?: number | null;
    createdAt: string;
    updatedAt: string;
}

export interface DiagnosticIARequest {
    parametresId: number;
    includeExplanation?: boolean;
}

export interface DiagnosticIAValidation {
    isValid: boolean;
    medecinId: number;
    commentaire?: string;
}

// Traductions des classes
export const CLASSE_LABELS: Record<string, string> = {
    normal: 'Normal',
    pre_eclampsie: 'Pré-éclampsie',
    diabete_gestationnel: 'Diabète gestationnel',
    infection: 'Infection',
    souffrance_foetale: 'Souffrance fœtale',
    travail_premature: 'Travail prématuré',
};

// Couleurs par classe
export const CLASSE_COLORS: Record<string, string> = {
    normal: 'bg-green-100 text-green-800 border-green-300',
    pre_eclampsie: 'bg-red-100 text-red-800 border-red-300',
    diabete_gestationnel: 'bg-orange-100 text-orange-800 border-orange-300',
    infection: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    souffrance_foetale: 'bg-purple-100 text-purple-800 border-purple-300',
    travail_premature: 'bg-pink-100 text-pink-800 border-pink-300',
};

// Traductions des paramètres
export const PARAMETRE_LABELS: Record<string, string> = {
    poids_patient: 'Poids',
    temperature: 'Température',
    pression_arterielle_systolique: 'PA Systolique',
    pression_arterielle_diastolique: 'PA Diastolique',
    frequence_foetale: 'Fréquence Fœtale',
    age_patient: 'Âge Patiente',
    glycemie: 'Glycémie',
};
