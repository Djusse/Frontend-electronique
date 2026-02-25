
export interface Thresholds {
    temperatureMin: number;
    temperatureMax: number;
    frequenceFoetaleMin: number;
    frequenceFoetaleMax: number;
    frequenceCardiaqueMereMin: number;
    frequenceCardiaqueMereMax: number;
    pressionSystoliqueMax: number;
    pressionDiastoliqueMax: number;
    glycemieMax: number;
    saturationOxygeneMin: number;
}

export const DEFAULT_THRESHOLDS: Thresholds = {
    temperatureMin: 35.5,
    temperatureMax: 38.5,
    frequenceFoetaleMin: 110,
    frequenceFoetaleMax: 160,
    frequenceCardiaqueMereMin: 60,
    frequenceCardiaqueMereMax: 100,
    pressionSystoliqueMax: 140,
    pressionDiastoliqueMax: 90,
    glycemieMax: 7.0,
    saturationOxygeneMin: 95
};

export interface Alert {
    type: 'warning' | 'danger';
    message: string;
    field: string;
}

/** 
 * Unifie la logique de calcul des alertes entre le dashboard et le détail 
 */
export const calculateAlerts = (params: any, thresholds: Thresholds = DEFAULT_THRESHOLDS): Alert[] => {
    const alerts: Alert[] = [];
    if (!params) return alerts;

    // Température
    if (params.temperature < thresholds.temperatureMin) {
        alerts.push({ type: 'warning', message: 'Température basse', field: 'temperature' });
    } else if (params.temperature > thresholds.temperatureMax) {
        alerts.push({ type: 'danger', message: 'Température élevée', field: 'temperature' });
    }

    // Tension
    if (params.pressionArterielleSystolique > thresholds.pressionSystoliqueMax) {
        alerts.push({ type: 'danger', message: 'Tension systolique élevée', field: 'pressionArterielleSystolique' });
    }
    if (params.pressionArterielleDiastolique > thresholds.pressionDiastoliqueMax) {
        alerts.push({ type: 'danger', message: 'Tension diastolique élevée', field: 'pressionArterielleDiastolique' });
    }

    // Fréquence Foetale
    if (params.frequenceFoetale < thresholds.frequenceFoetaleMin) {
        alerts.push({ type: 'warning', message: 'Fréquence fœtale basse', field: 'frequenceFoetale' });
    } else if (params.frequenceFoetale > thresholds.frequenceFoetaleMax) {
        alerts.push({ type: 'danger', message: 'Fréquence fœtale élevée', field: 'frequenceFoetale' });
    }

    // Fréquence Cardiaque Mère
    if (params.frequenceCardiaqueMere) {
        if (params.frequenceCardiaqueMere < thresholds.frequenceCardiaqueMereMin) {
            alerts.push({ type: 'warning', message: 'Fréquence cardiaque mère basse', field: 'frequenceCardiaqueMere' });
        } else if (params.frequenceCardiaqueMere > thresholds.frequenceCardiaqueMereMax) {
            alerts.push({ type: 'danger', message: 'Fréquence cardiaque mère élevée', field: 'frequenceCardiaqueMere' });
        }
    }

    // Glycémie
    if (params.glycemie) {
        if (params.glycemie > 11.0) {
            alerts.push({ type: 'danger', message: 'Hyperglycémie sévère', field: 'glycemie' });
        } else if (params.glycemie > thresholds.glycemieMax) {
            alerts.push({ type: 'warning', message: 'Glycémie élevée', field: 'glycemie' });
        }
    }

    // Saturation
    if (params.saturationOxygene) {
        if (params.saturationOxygene < 90) {
            alerts.push({ type: 'danger', message: 'Hypoxémie', field: 'saturationOxygene' });
        } else if (params.saturationOxygene < thresholds.saturationOxygeneMin) {
            alerts.push({ type: 'warning', message: 'Saturation O₂ basse', field: 'saturationOxygene' });
        }
    }

    return alerts;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:9080/api';

export const seuilsApi = {
    /** Récupérer les seuils actuels depuis le backend */
    getSeuils: async (): Promise<Thresholds> => {
        try {
            const response = await fetch(`${API_URL}/seuils-maintenance`);
            if (!response.ok) throw new Error('Erreur lors de la récupération des seuils');
            return await response.json();
        } catch (err) {
            console.error('Fallback to default thresholds:', err);
            return DEFAULT_THRESHOLDS;
        }
    },

    /** Mettre à jour les seuils via le backend */
    updateSeuils: async (thresholds: Thresholds): Promise<Thresholds> => {
        const response = await fetch(`${API_URL}/seuils-maintenance`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(thresholds)
        });
        if (!response.ok) throw new Error('Erreur lors de la mise à jour des seuils');
        return await response.json();
    },

    /** Réinitialiser aux valeurs par défaut */
    resetSeuils: async (): Promise<Thresholds> => {
        const response = await fetch(`${API_URL}/seuils-maintenance/reset`, {
            method: 'POST'
        });
        if (!response.ok) throw new Error('Erreur lors de la réinitialisation des seuils');
        return await response.json();
    }
};
