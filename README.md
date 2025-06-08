# Vue.js CRUD Application avec SSR, Docker et Webpack

Une application CRUD complète pour la gestion des utilisateurs et des voitures, construite avec Vue.js 3, Webpack, Docker, et supportant le Server-Side Rendering (SSR).

## 🚀 Fonctionnalités

- ✅ Gestion CRUD complète pour les Utilisateurs et les Voitures.
- ✅ Server-Side Rendering (SSR) pour une meilleure performance et SEO.
- ✅ Client-Side Rendering (CSR) / Static Site Compatible (SSC) comme alternative.
- ✅ Recherche en temps réel.
- ✅ Validation des formulaires.
- ✅ Interface responsive.
- ✅ Confirmation de suppression.
- ✅ Messages de feedback.

## 🛠 Technologies utilisées

- **Vue.js 3** - Framework JavaScript progressif
- **Vue Router** - Routage côté client et serveur
- **Webpack** - Bundler pour les assets et le code
- **Node.js & Express.js** - Pour le serveur SSR
- **Nginx** - Reverse proxy pour SSR et serveur statique pour SSC/CSR
- **Docker & Docker Compose** - Conteneurisation et orchestration
- **CSS moderne** - Styling responsive
- **Babel** - Transpilation JavaScript

## 📁 Structure du projet

```
vue-crud-app/
├── dist/                     # Dossier de build (généré)
│   ├── client/               # Bundles et assets pour le client
│   └── server/               # Bundle pour le serveur SSR
├── src/
│   ├── components/           # Composants Vue (UserList, UserForm, CarList, CarForm)
│   ├── services/             # Logique métier (UserService, CarService)
│   ├── models/               # Modèles de données (User, Car)
│   ├── App.vue               # Composant racine
│   ├── main.js               # Point d'entrée principal (logique de création app/router)
│   ├── entry-client.js       # Point d'entrée pour le client (hydration)
│   └── entry-server.js       # Point d'entrée pour le serveur (rendering SSR)
├── docker-compose.yaml       # Configuration Docker Compose
├── Dockerfile                # Docker multi-stage pour dev, build et prod SSR
├── package.json              # Dépendances Node.js et scripts
├── server.js                 # Serveur Express pour le SSR
├── webpack.base.config.js    # Configuration Webpack de base
├── webpack.client.config.js  # Configuration Webpack pour le client
├── webpack.server.config.js  # Configuration Webpack pour le serveur
├── nginx.conf                # Configuration Nginx pour le reverse proxy SSR
├── nginx-ssc.conf            # Configuration Nginx pour le mode SSC/CSR
├── babel.config.js           # Configuration Babel
└── index.html                # Template HTML principal (utilisé par Webpack et SSR)
```

## 🚀 Démarrage et Modes d'Exécution

### Prérequis
- Docker et Docker Compose installés
- PHPStorm (optionnel mais recommandé, voir configuration)

### Étapes initiales

1.  **Cloner ou créer le projet** et s'assurer que tous les fichiers listés ci-dessus sont présents.
2.  **Construire les images et les bundles initiaux**:
    Avant de lancer un mode spécifique pour la première fois, il est souvent nécessaire de construire les bundles via le service `vue-build`.
    ```bash
    docker-compose up --build vue-build
    ```
    Cela va créer le dossier `dist/` avec les bundles client et serveur. Certains services dépendent de la réussite de ce build.

### Modes d'exécution avec Docker Compose

*   **Mode SSR (Production-like)**:
    *   **Commande**: `docker-compose up --build nginx-ssr` (le `--build` est optionnel si `vue-build` a déjà été exécuté)
    *   **Accès**: `http://localhost:8081`
    *   **Description**: Application complète en Server-Side Rendering. Nginx agit comme reverse proxy pour le serveur Node.js (`vue-ssr-app`) qui effectue le rendu. Les assets statiques sont servis par Nginx.

*   **Mode SSC/CSR (Static Client-Side Serving)**:
    *   **Commande**: `docker-compose up --build vue-ssc`
    *   **Accès**: `http://localhost:8082`
    *   **Description**: Application en Client-Side Rendering. Nginx sert les fichiers statiques générés par le build client. Utile si le SSR n'est pas requis.

*   **Mode Développement CSR (Webpack Dev Server)**:
    *   **Commande**: `docker-compose up --build vue-dev`
    *   **Accès**: `http://localhost:8080`
    *   **Description**: Client-Side Rendering avec Webpack Dev Server. Bénéficie du Hot Module Replacement (HMR) pour un développement rapide. Le backend SSR n'est pas utilisé ici.

### Alternative sans Docker (Développement Local)

Si vous préférez exécuter sans Docker pour le développement :

1.  **Installer les dépendances**:
    ```bash
    npm install
    ```
2.  **Lancer en mode développement CSR (Webpack Dev Server)**:
    ```bash
    npm run dev
    ```
    Accès : `http://localhost:8080` (ou le port configuré dans `webpack.client.config.js`)

3.  **Lancer en mode développement SSR (Node.js + Webpack builds)**:
    ```bash
    npm run dev:ssr
    ```
    Accès : `http://localhost:3000` (serveur Node.js) ou via un Nginx local si configuré. Ce script build les bundles en mode développement et lance `server.js` avec `nodemon`.

## 🎯 Configuration PHPStorm (Adaptée)

1.  **Ouvrir le projet dans PHPStorm**.
2.  **Installer les plugins recommandés**: Vue.js, Docker, JavaScript and TypeScript.
3.  **Configuration de l'interpréteur Node.js**:
    *   File → Settings → Languages & Frameworks → Node.js.
    *   Vous pouvez utiliser votre Node.js local ou configurer un interpréteur distant pointant vers Node.js dans l'un des conteneurs Docker (par ex., `vue-dev` ou `vue-ssr-app`).
4.  **Configuration du débogage JavaScript**:
    *   Run → Edit Configurations.
    *   Ajouter une configuration "JavaScript Debug".
    *   **CSR (vue-dev)**: URL `http://localhost:8080`.
    *   **SSR (Node.js)**: Si vous voulez déboguer le code côté serveur de `server.js` ou `entry-server.js`, ajoutez une configuration "Node.js". Pointez vers `server.js` et assurez-vous que les variables d'environnement et les ports correspondent. Le débogage du code SSR dans le navigateur nécessite des sourcemaps correctement configurés et peut être plus complexe.

## 📝 Utilisation

L'application permet de gérer des listes d'utilisateurs et de voitures. Les fonctionnalités CRUD (Créer, Lire, Mettre à jour, Supprimer) sont disponibles pour chaque module. La recherche et la validation sont également implémentées.

## 🔧 Développement

### Scripts `npm` disponibles

*   `npm run dev`: Lance Webpack Dev Server pour le développement CSR (client uniquement) avec HMR.
*   `npm run build`: Construit l'application pour la production (bundles client et serveur).
*   `npm run build:client`: Construit uniquement le bundle client pour la production.
*   `npm run build:server`: Construit uniquement le bundle serveur pour la production.
*   `npm run build:dev`: Construit les bundles client et serveur pour le développement (non minifiés, avec sourcemaps).
*   `npm run serve:ssr`: Lance le serveur Node.js SSR en mode production (nécessite un `npm run build` préalable).
*   `npm run dev:ssr`: Lance un build de développement et démarre le serveur SSR avec `nodemon` pour le redémarrage automatique lors de modifications.

### Structure des composants et services

- Les composants Vue sont dans `src/components/`.
- La logique métier (simulation API) est dans `src/services/`.
- Les points d'entrée `entry-client.js` et `entry-server.js` gèrent respectivement l'initialisation de l'application côté client (montage/hydration) et côté serveur (rendu HTML).
- `main.js` contient la logique commune de création de l'application Vue et du routeur.

### Stockage des données

Les données sont actuellement stockées dans le `localStorage` du navigateur via les services (simulant une API). Pour une application réelle, ces services effectueraient des appels à une véritable API backend.

## 🐳 Docker

### Services Docker Compose clés

*   `vue-dev`: Conteneur pour le développement CSR avec Webpack Dev Server et HMR.
*   `vue-build`: Service utilitaire pour exécuter l'étape de build (`npm run build`) et rendre les artefacts (`dist/`) disponibles sur l'hôte.
*   `vue-ssr-app`: Conteneur Node.js exécutant `server.js` pour le rendu SSR en production.
*   `nginx-ssr`: Conteneur Nginx agissant comme reverse proxy pour `vue-ssr-app` et servant les assets statiques.
*   `vue-ssc`: Conteneur Nginx pour servir l'application en mode purement statique (CSR/SSC).

### Commandes utiles

```bash
# Voir les logs d'un service (ex: vue-ssr-app ou nginx-ssr)
docker-compose logs -f <nom_du_service>

# Arrêter tous les services
docker-compose down

# Reconstruire les images (si Dockerfile ou contexte de build a changé)
docker-compose build --no-cache <nom_du_service_optionnel>

# Accéder au shell d'un conteneur en exécution (ex: vue-ssr-app)
docker-compose exec vue-ssr-app sh
docker-compose exec vue-dev sh

# Forcer le build de tous les services et les démarrer
docker-compose up --build
```

### Volumes

- Le code source (`./:/app`) est monté dans `vue-dev` pour le développement en temps réel.
- Le dossier `dist/` est monté en volume par `vue-build` pour partager les artefacts de build avec l'hôte, puis utilisé par `nginx-ssr` et `vue-ssc`.

## 🚀 Déploiement

Le déploiement en production pour une expérience SSR complète se fait typiquement en utilisant le service `nginx-ssr` de Docker Compose.

1.  **Assurez-vous que votre serveur de déploiement a Docker et Docker Compose.**
2.  **Copiez votre projet sur le serveur.**
3.  **Construisez et lancez le service `nginx-ssr`**:
    ```bash
    # Option 1: Build directement sur le serveur de prod (peut être long)
    docker-compose -f docker-compose.yaml up --build nginx-ssr -d

    # Option 2: Construire les images localement ou via un CI/CD, les pusher sur un registry,
    # puis les puller sur le serveur de prod. Le docker-compose.yaml pourrait alors
    # référencer ces images pré-construites.
    ```
    L'application SSR sera accessible via le port exposé par `nginx-ssr` (par défaut 8081 dans ce projet).

Pour un déploiement statique (SSC/CSR), utilisez le service `vue-ssc`:
```bash
docker-compose -f docker-compose.yaml up --build vue-ssc -d
```
L'application sera accessible via le port exposé par `vue-ssc` (par défaut 8082).

## 🤝 Contribution

1.  Fork le projet.
2.  Créer une branche feature (`git checkout -b feature/AmazingFeature`).
3.  Commit vos changements (`git commit -m 'Add some AmazingFeature'`).
4.  Push sur la branche (`git push origin feature/AmazingFeature`).
5.  Ouvrir une Pull Request.

## 📄 Licence

Ce projet est sous licence MIT.

## 🆘 Support

Pour toute question ou problème :
1.  Vérifier que Docker et Docker Compose sont en cours d'exécution et correctement installés.
2.  Consulter les logs des conteneurs : `docker-compose logs -f <nom_du_service>`.
3.  S'assurer que les ports définis (8080, 8081, 8082, 3000) ne sont pas déjà utilisés par d'autres applications sur votre machine hôte.
4.  Vérifier que le build initial (`docker-compose up vue-build`) s'est terminé avec succès et que le dossier `dist/` est correctement peuplé.

Bon développement ! 🎉