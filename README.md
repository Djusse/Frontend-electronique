# MaterniCare - Frontend IoT

Application Next.js pour la surveillance maternelle via dispositifs IoT LoRaWAN.

## 🚀 Fonctionnalités

- **Page de présentation** : Présentation complète du dispositif IoT et de la technologie LoRaWAN
- **Gestion des dispositifs** : Liste et recherche des dispositifs déployés
- **Espace médecin** : Interface de diagnostic pour les professionnels de santé
- **Mode sombre/clair** : Basculement automatique entre thèmes avec persistance
- **Design premium** : Interface moderne avec animations et glassmorphism

## 🛠️ Technologies

- **Next.js 14** avec App Router
- **TypeScript** pour la sécurité des types
- **Tailwind CSS** pour le styling
- **Axios** pour les appels API
- **Lucide React** pour les icônes
- **date-fns** pour la gestion des dates

## 📦 Installation

```bash
npm install
```

## 🔧 Configuration

Créez un fichier `.env.local` à la racine du projet :

```env
NEXT_PUBLIC_API_URL=http://localhost:8080
```

## 🚀 Démarrage

### Mode développement

```bash
npm run dev
```

L'application sera accessible sur [http://localhost:3000](http://localhost:3000)

### Build production

```bash
npm run build
npm start
```

## 📁 Structure du projet

```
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

L'application se connecte au backend Spring Boot sur `http://localhost:8080` par défaut.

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
