# Frontend Next.js - Interface Médecin pour Diagnostics IA

## 🎨 Composants créés

### Pages

1. **`/medecin/diagnostic-ia/page.tsx`** - Liste des diagnostics IA
   - Filtres : Tous / En attente / Validés
   - Grille de cartes de diagnostics
   - Actualisation en temps réel

2. **`/medecin/diagnostic-ia/[id]/page.tsx`** - Détails d'un diagnostic
   - Vue complète du diagnostic
   - Score de confiance (gauge circulaire)
   - Explications SHAP
   - Recommandations cliniques
   - Historique du patient
   - Actions de validation/rejet

### Composants

1. **`DiagnosticIACard.tsx`** - Carte de diagnostic
   - Badge de classe avec couleurs
   - Score de confiance
   - Statut de validation
   - Recommandations prioritaires

2. **`ConfidenceGauge.tsx`** - Jauge de confiance circulaire
   - Animation SVG
   - Couleurs selon le score (vert/jaune/rouge)
   - Tailles configurables (sm/md/lg)

3. **`ExplanationChart.tsx`** - Graphique SHAP
   - Bar chart horizontal (Recharts)
   - Paramètres influents triés par importance
   - Couleurs par impact (positif/négatif)
   - Détails des valeurs SHAP

4. **`RecommendationsList.tsx`** - Liste de recommandations
   - Groupement par priorité
   - Icônes et couleurs par priorité
   - Badges de catégorie

5. **`PatientHistory.tsx`** - Historique patient
   - Timeline des diagnostics
   - Graphique d'évolution de confiance
   - Statistiques (total, validés, en attente)

### Types

**`types/diagnostic-ia.ts`** - Types TypeScript complets

- Interfaces pour toutes les entités
- Traductions des classes et paramètres
- Couleurs par classe

## 🚀 Utilisation

### Installation

```bash
cd frontend_electronique

# Installer les dépendances (dont recharts)
npm install

# Configurer l'environnement
cp .env.example .env.local
# Éditer .env.local si nécessaire

# Démarrer le serveur de développement
npm run dev
```

### Accès

- **Liste des diagnostics** : `http://localhost:3000/medecin/diagnostic-ia`
- **Détail d'un diagnostic** : `http://localhost:3000/medecin/diagnostic-ia/1`

## 📊 Fonctionnalités

### Page de liste

- ✅ Affichage en grille de cartes
- ✅ Filtres : Tous / En attente / Validés
- ✅ Bouton d'actualisation
- ✅ Navigation vers les détails

### Page de détails

- ✅ Score de confiance avec gauge circulaire animée
- ✅ Graphique SHAP des paramètres influents
- ✅ Liste des recommandations par priorité
- ✅ Historique comparatif du patient
- ✅ Actions de validation/rejet
- ✅ Toutes les probabilités de classes

## 🎨 Design

- **Framework CSS** : Tailwind CSS
- **Bibliothèque de graphiques** : Recharts
- **Icônes** : Lucide React
- **Dates** : date-fns avec locale française
- **Responsive** : Mobile-first design

## 🔧 Configuration

### Variables d'environnement

Créer `.env.local` :

```bash
NEXT_PUBLIC_API_URL=http://localhost:9080/api
```

### Dépendances ajoutées

```json
{
  "recharts": "^2.10.3"
}
```

## 📝 Notes

- Les composants sont tous en mode `'use client'` pour l'interactivité
- L'ID du médecin est hardcodé (TODO: système d'authentification)
- Les couleurs sont cohérentes avec le système de design
- Tous les textes sont en français

## 🎯 Prochaines étapes

1. Intégrer l'authentification médecin
2. Ajouter la génération de diagnostics depuis l'interface
3. Implémenter les notifications en temps réel
4. Ajouter l'export PDF des diagnostics
5. Tests unitaires avec Jest
