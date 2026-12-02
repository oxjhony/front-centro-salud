# syntax=docker/dockerfile:1
FROM node:22-alpine AS compilar
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

# Angular empaqueta Express y el resto de dependencias del servidor: no hace falta node_modules.
FROM node:22-alpine
ENV NODE_ENV=production PORT=4000
WORKDIR /app
COPY --from=compilar /app/dist/centro-salud ./dist/centro-salud
USER node
EXPOSE 4000
HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=5 \
  CMD wget -qO- http://127.0.0.1:${PORT}/pdfjs/pdf.worker.min.mjs >/dev/null || exit 1
CMD ["node", "dist/centro-salud/server/server.mjs"]
