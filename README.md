# Vue.js CRUD Application avec Docker

Une application CRUD complète pour la gestion des utilisateurs, construite avec Vue.js 3, Vite, et Docker.

## 🚀 Fonctionnalités

- ✅ Créer des utilisateurs
- ✅ Lire/Afficher la liste des utilisateurs
- ✅ Mettre à jour les utilisateurs
- ✅ Supprimer des utilisateurs
- ✅ Recherche en temps réel
- ✅ Validation des formulaires
- ✅ Interface responsive
- ✅ Confirmation de suppression
- ✅ Messages de feedback

## 🛠 Technologies utilisées

- **Vue.js 3** - Framework JavaScript progressif
- **Vue Router** - Routage côté client
- **Vite** - Outil de build moderne
- **Docker** - Conteneurisation
- **CSS moderne** - Styling responsive

## 📁 Structure du projet

```
vue-crud-app/
├── src/
│   ├── components/
│   │   ├── UserList.vue      # Liste des utilisateurs
│   │   └── UserForm.vue      # Formulaire création/édition
│   ├── services/
│   │   └── userService.js    # Service API simulé
│   ├── App.vue               # Composant racine
│   └── main.js               # Point d'entrée
├── docker-compose.yml        # Configuration Docker Compose
├── Dockerfile               # Image Docker
├── package.json             # Dépendances Node.js
├── vite.config.js          # Configuration Vite
└── index.html              # Template HTML
```

## 🚀 Installation et démarrage

### Prérequis
- Docker et Docker Compose installés
- PHPStorm (optionnel mais recommandé)

### Étapes d'installation

1. **Cloner ou créer le projet**
   ```bash
   mkdir vue-crud-app
   cd vue-crud-app
   ```

2. **Créer tous les fichiers** selon la structure fournie

3. **Démarrer avec Docker**
   ```bash
   # Construire et démarrer le conteneur
   docker-compose up --build
   
   # En arrière-plan
   docker-compose up -d --build
   ```

4. **Accéder à l'application**
    - Ouvrir http://localhost:3000 dans votre navigateur

### Alternative sans Docker

Si vous préférez exécuter sans Docker :

```bash
# Installer les dépendances
npm install

# Démarrer le serveur de développement
npm run dev
```

## 🎯 Configuration PHPStorm

1. **Ouvrir le projet dans PHPStorm**
2. **Installer les plugins recommandés :**
    - Vue.js
    - Docker
    - JavaScript and TypeScript

3. **Configuration de l'interpréteur Node.js :**
    - File → Settings → Languages & Frameworks → Node.js
    - Pointer vers Node.js dans le conteneur Docker

4. **Configuration du débogage :**
    - Run → Edit Configurations
    - Ajouter une configuration "JavaScript Debug"
    - URL: http://localhost:3000

## 📝 Utilisation

### Gestion des utilisateurs

1. **Voir la liste** : Page d'accueil affiche tous les utilisateurs
2. **Ajouter** : Cliquer sur "Ajouter un utilisateur"
3. **Modifier** : Cliquer sur "Modifier" dans la ligne de l'utilisateur
4. **Supprimer** : Cliquer sur "Supprimer" et confirmer
5. **Rechercher** : Utiliser la barre de recherche

### Validation des données

- **Nom et Prénom** : Requis, minimum 2 caractères
- **Email** : Requis, format email valide, unique
- **Âge** : Optionnel, entre 1 et 120 ans

## 🔧 Développement

### Scripts disponibles

```bash
# Développement
npm run dev

# Build de production
npm run build

# Prévisualisation du build
npm run preview
```

### Structure des composants

- **App.vue** : Layout principal avec navigation
- **UserList.vue** : Affichage et gestion de la liste
- **UserForm.vue** : Formulaire création/édition
- **userService.js** : Logique métier et simulation API

### Stockage des données

Les données sont stockées dans le localStorage du navigateur pour simulation. Dans un vrai projet, vous remplacerez `userService.js` par des appels API réels.

## 🐳 Docker

### Commandes utiles

```bash
# Voir les logs
docker-compose logs -f

# Arrêter les conteneurs
docker-compose down

# Reconstruire l'image
docker-compose build --no-cache

# Accéder au conteneur
docker-compose exec vue-app sh
```

### Volumes

Le code source est monté en volume pour le développement en temps réel. Les modifications sont automatiquement reflétées.

## 🚀 Déploiement

Pour le déploiement en production :

1. **Build de production**
   ```bash
   npm run build
   ```

2. **Servir les fichiers statiques**
   Les fichiers générés dans `dist/` peuvent être servis par nginx, Apache, etc.

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature
3. Commit les changements
4. Push sur la branche
5. Ouvrir une Pull Request

## 📄 Licence

Ce projet est sous licence MIT.

## 🆘 Support

Pour toute question ou problème :
1. Vérifier que Docker est en cours d'exécution
2. Vérifier les logs avec `docker-compose logs`
3. S'assurer que le port 3000 n'est pas utilisé par une autre application

Bon développement ! 🎉