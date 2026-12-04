# Imagen de producción ligera (Node 24 trae SQLite incorporado)
FROM node:24-alpine

WORKDIR /app

ENV NODE_ENV=production \
    PORT=3000 \
    DB_FILE=/app/data/tareas.db

# Primero solo package.json para aprovechar la caché de Docker
COPY package.json ./
RUN npm install --omit=dev && npm cache clean --force

COPY src ./src
COPY public ./public

# Carpeta de la base de datos, con permisos para el usuario sin privilegios
RUN mkdir -p /app/data && chown -R node:node /app/data
VOLUME ["/app/data"]

EXPOSE 3000
USER node

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s \
  CMD wget -qO- http://localhost:3000/health || exit 1

CMD ["node", "src/server.js"]