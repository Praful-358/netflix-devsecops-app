# Build the React frontend
FROM node:22-alpine AS frontend-build
WORKDIR /build/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# Install only backend production dependencies
FROM node:22-alpine AS backend-deps
WORKDIR /build/backend
COPY backend/package*.json ./
RUN npm install --omit=dev

# Minimal runtime image
FROM node:22-alpine AS runtime
ENV NODE_ENV=production APP_ENV=production PORT=3000
WORKDIR /app
RUN addgroup -S app && adduser -S app -G app
COPY --from=backend-deps --chown=app:app /build/backend/node_modules ./node_modules
COPY --chown=app:app backend/package.json ./package.json
COPY --chown=app:app backend/src ./src
COPY --from=frontend-build --chown=app:app /build/frontend/dist ./public
USER app
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 CMD node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "src/server.js"]
