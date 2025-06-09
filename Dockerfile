# Étape 1 : Base Node pour installer les dépendances et copier les sources
FROM node:20-alpine AS base
WORKDIR /app

# Copier les fichiers de dépendances et installer toutes les dépendances (pour build)
COPY package*.json ./
RUN npm ci

# Copier le reste des fichiers nécessaires pour le build
COPY . .
# Alternativement, pour être plus explicite et éviter de copier des fichiers inutiles :
# COPY src/ ./src/
# COPY babel.config.js .
# COPY index.html .
# COPY webpack.base.config.js .
# COPY webpack.client.config.js .
# COPY webpack.server.config.js .
# COPY server.js . # server.js n'est pas nécessaire pour le build, mais pour l'étape prod

# Étape 2 : Développement (pour le mode CSR dev)
FROM base AS dev
# Cette étape hérite de WORKDIR /app et de toutes les sources copiées dans 'base'
ENV NODE_ENV=development
# Port du webpack-dev-server
EXPOSE 8080
# La commande CMD doit être dans le contexte du WORKDIR /app
CMD ["npx", "webpack-dev-server", "--config", "webpack.client.config.js", "--mode", "development", "--host", "0.0.0.0"]

# Étape 3 : Build production (client et serveur)
FROM base AS build
# Cette étape hérite de WORKDIR /app et de toutes les sources copiées dans 'base'
ENV NODE_ENV=production
# Assurez-vous que toutes les sources sont là si vous n'avez pas fait COPY . . dans base
# RUN npm prune --production # Si vous voulez nettoyer les devDependencies avant build (optionnel)
# Construit les bundles client et serveur dans /app/dist
RUN npm run build

# Étape 4 : Production SSR Node Server
FROM node:20-alpine AS prod
WORKDIR /app
ENV NODE_ENV=production

# Copier les fichiers de package et installer uniquement les dépendances de production
COPY package*.json ./
 # Installe uniquement les deps de prod en utilisant package-lock.json
RUN npm ci --omit=dev

# Copier les artefacts construits depuis l'étape 'build'
COPY --from=build /app/dist ./dist

# Copier le script serveur qui va exécuter l'application
COPY server.js .
# Port sur lequel notre serveur Node.js va écouter
EXPOSE 3000
# Lance 'NODE_ENV=production node server.js'
CMD ["npm", "run", "serve:ssr"]