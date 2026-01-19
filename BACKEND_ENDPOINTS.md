# Endpoints Backend Requis par le Frontend MaterniCare

Ce document détaille les endpoints API nécessaires pour que le frontend puisse fonctionner avec un backend réel au lieu des données mock actuelles.

---

## État Actuel du Frontend

| Fonctionnalité | Source Actuelle | Backend Requis |
|----------------|-----------------|----------------|
| Login (`/login`) | `AuthContext` (mock) | ✅ Oui |
| Admin - Médecins | `mockMedecins` | ✅ Oui |
| Admin - Infirmiers | `mockInfirmiers` | ✅ Oui |
| Admin - Dispositifs | `mockDispositifs` | ✅ Oui |
| Admin - Statistiques | `getStatistics()` mock | ✅ Oui |
| Médecin - Dashboard | `mockPatients` | ✅ Oui |
| Médecin - Fiche Patient | `mockPatients` + `generatePatientHistory()` | ✅ Oui |
| Médecin - Diagnostic IA | **API réelle** (`/diagnostics-ia`) | ✅ Déjà connecté |

---

## 1. Authentification ✅ IMPLÉMENTÉ

**Fichier source :** `app/login/page.tsx`, `lib/AuthContext.tsx`

| Méthode | Endpoint | Body | Réponse | Description |
|---------|----------|------|---------|-------------|
| `POST` | `/auth/login` | `{ email, motDePasse }` | `LoginResponseDTO` | Connexion unifiée (cherche admin puis médecin) |

**Réponse `LoginResponseDTO` :**

```json
{
  "id": 1,
  "nom": "Mbarga",
  "prenom": "Jean-Pierre",
  "email": "jp.mbarga@hopital.cm",
  "role": "medecin",
  "specialite": null,
  "telephone": "+237 699 111 222",
  "statut": "actif"
}
```

> **Le champ `role`** peut être `"admin"` ou `"medecin"` selon la table où l'utilisateur a été trouvé.

---

## 2. Admin - Gestion des Médecins

**Fichier source :** `app/admin/medecins/page.tsx`

| Action UI | Méthode | Endpoint | Body | Description |
|-----------|---------|----------|------|-------------|
| Lister | `GET` | `/medecins` | - | Liste tous les médecins |
| Créer | `POST` | `/medecins` | `{ nom, prenom, email, tel, specialite, numeroCarteIdentite }` | Ajoute un médecin |
| Modifier statut | `PUT` | `/medecins/{id}` | `{ statut: "actif" \| "inactif" }` | Change le statut |
| Supprimer | `DELETE` | `/medecins/{id}` | - | Supprime un médecin |

**Champs retournés :**

```json
{
  "id": 1,
  "nom": "Mbarga",
  "prenom": "Jean-Pierre",
  "email": "jp.mbarga@hopital.cm",
  "tel": "+237 699 111 222",
  "specialite": "Gynécologie-Obstétrique",
  "numeroCarteIdentite": "1122334455",
  "statut": "actif",
  "dateInscription": "2024-01-01",
  "nombreDiagnostics": 145,
  "derniereConnexion": "2025-12-22T20:30:00"
}
```

---

## 3. Admin - Gestion des Infirmiers

**Fichier source :** `app/admin/infirmiers/page.tsx`

| Action UI | Méthode | Endpoint | Body | Description |
|-----------|---------|----------|------|-------------|
| Lister | `GET` | `/infirmiers` | - | Liste tous les infirmiers |
| Créer | `POST` | `/infirmiers` | `{ nom, prenom, telephone1, telephone2?, zoneAffectation }` | Ajoute un infirmier |
| Modifier statut | `PUT` | `/infirmiers/{id}` | `{ statut: "actif" \| "inactif" }` | Change le statut |
| Supprimer | `DELETE` | `/infirmiers/{id}` | - | Supprime un infirmier |

**Champs retournés :**

```json
{
  "id": 1,
  "nom": "Nguemo",
  "prenom": "Sarah",
  "telephone1": "+237 699 000 001",
  "telephone2": null,
  "zoneAffectation": "Yaoundé - Mfoundi",
  "statut": "actif"
}
```

---

## 4. Admin - Gestion des Dispositifs

**Fichier source :** `app/admin/dispositifs/page.tsx`

| Action UI | Méthode | Endpoint | Body | Description |
|-----------|---------|----------|------|-------------|
| Lister | `GET` | `/dispositifs` | - | Liste tous les dispositifs |
| Créer | `POST` | `/dispositifs` | `{ codeDispositif, devEUI?, infirmierId?, nomCentreDeSante, localisation, contact }` | Ajoute un dispositif |
| Modifier statut | `PUT` | `/dispositifs/{id}` | `{ statut: "actif" \| "inactif" \| "maintenance" }` | Change le statut |
| Supprimer | `DELETE` | `/dispositifs/{id}` | - | Supprime un dispositif |

**Champs retournés :**

```json
{
  "id": 1,
  "codeDispositif": "DISP-YDE-001",
  "devEUI": "A840410001819123",
  "infirmierId": 1,
  "nomCentreDeSante": "Centre de Santé de Yaoundé",
  "localisation": "Yaoundé, Mfoundi",
  "contact": "+237 699 123 456",
  "statut": "actif",
  "dateInstallation": "2024-01-15",
  "nombrePatients": 45,
  "derniereMesure": "2025-12-22T21:30:00"
}
```

---

## 5. Admin - Statistiques

**Fichier source :** `app/admin/statistiques/page.tsx`

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `GET` | `/statistiques` | Retourne toutes les statistiques agrégées |

**Réponse attendue :**

```json
{
  "totalDispositifs": 6,
  "dispositifsActifs": 4,
  "dispositifsInactifs": 1,
  "dispositifsMaintenance": 1,
  "totalMedecins": 5,
  "medecinsActifs": 4,
  "medecinsInactifs": 1,
  "totalPatients": 8,
  "patientsEnAttente": 8,
  "patientsDiagnostiques": 0,
  "totalDiagnostics": 565,
  "diagnosticsAujourdHui": 12,
  "diagnosticsCetteSemaine": 42,
  "diagnosticsCeMois": 180,
  "tauxReponse": 94.5,
  "tempsReponseMoyen": "1h 35min"
}
```

---

## 6. Médecin - Liste des Patients en Attente

**Fichier source :** `app/medecin/page.tsx`

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `GET` | `/patients?statut=en_attente` | Liste des patients en attente de diagnostic |

**Réponse attendue :**

```json
[
  {
    "id": 1,
    "identifiantPatient": "DISP-YDE-001-P01",
    "age": 28,
    "semaineGrossesse": 32,
    "telephone": "+237 699 001 001",
    "statut": "en_attente",
    "dispositif": {
      "id": 1,
      "nomCentreDeSante": "Centre de Santé de Yaoundé",
      "localisation": "Yaoundé, Mfoundi"
    }
  }
]
```

---

## 7. Médecin - Fiche Patient Détaillée

**Fichier source :** `app/medecin/patient/[id]/page.tsx`

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `GET` | `/patients/{id}` | Détails du patient |
| `GET` | `/patients/{id}/parametres` | Historique des paramètres médicaux (10 derniers) |
| `POST` | `/diagnostics` | Créer un diagnostic après consultation |
| `POST` | `/notifications` | Envoyer SMS à l'infirmier |

**Paramètres médicaux (réponse) :**

```json
{
  "id": 101,
  "patientId": 1,
  "poidsPatient": 62.5,
  "temperature": 36.8,
  "pressionArterielleSystolique": 120,
  "pressionArterielleDiastolique": 75,
  "frequenceFoetale": 142,
  "glycemie": 5.2,
  "dateMesure": "2025-12-22T14:30:00",
  "semaineGrossesse": 32,
  "diagnostic": null
}
```

---

## 8. Diagnostics IA (Déjà Connecté)

**Fichier source :** `app/medecin/diagnostic-ia/page.tsx`, `app/medecin/diagnostic-ia/[id]/page.tsx`

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `GET` | `/diagnostics-ia` | Liste tous les diagnostics IA |
| `GET` | `/diagnostics-ia/pending` | Liste les diagnostics en attente de validation |
| `GET` | `/diagnostics-ia/{id}` | Détails d'un diagnostic IA |
| `GET` | `/diagnostics-ia/patient/{patientId}/history` | Historique IA d'un patient |
| `PUT` | `/diagnostics-ia/{id}/validate` | Valider/rejeter un diagnostic IA |
| `PUT` | `/diagnostics-ia/{id}/rate` | Noter la qualité du diagnostic IA |

---

## Résumé des Priorités

| Priorité | Endpoints | Raison |
|----------|-----------|--------|
| 🔴 **Haute** | Auth, Patients, Paramètres | Core médecin flow |
| 🟠 **Moyenne** | Médecins, Infirmiers, Dispositifs, Statistiques | Admin management |
| 🟢 **Basse** | Diagnostics-IA (déjà fonctionnel) | Déjà connecté |

---

## Actions Requises sur le Backend

1. **Créer `PatientController`** avec CRUD + endpoint `/patients/{id}/parametres`
2. **Modifier `DiagnosticController`** pour supporter l'envoi SMS via `NotificationService`
3. **Créer `StatistiquesController`** pour l'endpoint `/statistiques`
4. **Mettre à jour les DTOs** pour inclure tous les champs affichés dans le frontend
