# 🚀 Frontend MaterniCare - Guide de Compilation et d'Installation

Ce projet est l'interface utilisateur de l'application MaterniCare, une solution de surveillance maternelle. Il est construit avec **Next.js 14 (App Router)** et **Tailwind CSS**.

---

## 🛠️ Guide d'Installation Rapide

### 1. Prérequis

- **Node.js 18.x** ou supérieur
- **npm** (ou yarn / pnpm)

### 2. Installation

1. Clonez le projet et accédez au dossier :

   ```bash
   cd frontend_electronique
   ```

2. Installez les dépendances :

   ```bash
   npm install
   ```

### 3. Configuration

Créez un fichier `.env.local` à la racine pour pointer vers l'API Backend :

```env
NEXT_PUBLIC_API_URL=http://localhost:9080/api
```

### 4. Lancement du Projet

Démarrer en mode développement (avec rafraîchissement à chaud) :

```bash
npm run dev
```

L'application sera accessible sur [http://localhost:3000](http://localhost:3000).

### 5. Build pour la Production

```bash
npm run build
npm start
```

---

## 📁 Structure du projet

```text
frontend_electronique/
├── app/                      # Pages Next.js (App Router)
│   ├── page.tsx             # Page d'accueil
│   ├── devices/             # Page des dispositifs
│   ├── diagnostics/         # Page des diagnostics
│   ├── layout.tsx           # Layout principal
│   └── globals.css          # Styles globaux
├── components/              # Composants réutilisables
│   └── ThemeToggle.tsx     # Bouton de changement de thème
├── lib/                     # Utilitaires
│   └── api.ts              # Client API Axios
├── types/                   # Types TypeScript
│   └── index.ts            # Interfaces pour les DTOs
└── public/                  # Fichiers statiques
```

## 🎨 Thèmes

L'application supporte deux thèmes :

- **Clair** : Design épuré avec fond blanc
- **Sombre** : Design moderne avec fond sombre

Le thème est automatiquement sauvegardé dans le localStorage et détecte les préférences système.

## 🔌 API Backend

L'application se connecte au backend Spring Boot sur `http://localhost:9080/api` par défaut.

### Endpoints utilisés

- `GET /dispositifs` - Liste des dispositifs
- `GET /parametres/statut/{statut}` - Paramètres par statut
- `GET /medecins` - Liste des médecins
- `POST /diagnostics` - Création d'un diagnostic

## 📱 Pages

### Page d'accueil (/)

- Présentation du dispositif MaterniCare
- Explication de la technologie LoRaWAN
- Processus en 4 étapes
- Avantages clés

### Page Dispositifs (/devices)

- Liste de tous les dispositifs
- Recherche par nom, code ou localisation
- Affichage des détails (centre de santé, localisation, contact, date d'installation)
- Indicateurs de statut

### Page Diagnostics (/diagnostics)

- Liste des paramètres en attente de diagnostic
- Affichage des signes vitaux avec alertes
- Formulaire de consultation médicale
- Envoi automatique par SMS

## 🎯 Workflow de diagnostic

1. Le dispositif collecte les paramètres vitaux
2. Les données sont transmises via LoRaWAN
3. Le médecin consulte les paramètres dans l'interface
4. Le médecin saisit son diagnostic
5. La consultation est envoyée par SMS au propriétaire du dispositif

## 🌐 Responsive Design

L'application est entièrement responsive et s'adapte aux écrans :

- Mobile (< 768px)
- Tablette (768px - 1024px)
- Desktop (> 1024px)

## 📄 License

© 2025 MaterniCare. Tous droits réservés.
