# Étape 1 : Build de l'application frontend avec Node.js 22
FROM node:22-alpine AS builder

WORKDIR /app

# Copie des définitions de paquets
COPY package.json ./

# Installation propre des dépendances
RUN npm install

# Copie de l'ensemble du code source
COPY . .

# Construction des assets optimisés pour la production
RUN npm run build

# Étape 2 : Runtime léger de production
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# Copie des fichiers de configuration et dépendances de production
COPY package.json ./
RUN npm install --omit=dev

# Copie des fichiers compilés et du serveur Node
COPY --from=builder /app/dist ./dist
COPY server.ts ./
COPY tsconfig.json ./

# Exposition du port
EXPOSE 3000

# Commande de démarrage officielle
CMD ["node", "server.ts"]
