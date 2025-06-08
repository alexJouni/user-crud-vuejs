# Étape 1 : Base Node pour dev et build
FROM node:20-alpine AS base
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY src/ ./src/
COPY webpack.config.js ./
COPY index.html ./

# Étape 2 : Développement
FROM base AS dev
ENV NODE_ENV=development
EXPOSE 8080
CMD ["npx", "webpack-dev-server", "--config", "webpack.config.js", "--mode", "development", "--host", "0.0.0.0"]

# Étape 3 : Build production
FROM base AS build
ENV NODE_ENV=production
RUN npm run build

# Étape 4 : Serveur nginx
FROM nginx:1.25-alpine AS prod
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]