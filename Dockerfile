FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY index.html vite.config.js ./
COPY public ./public
COPY src ./src
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3001
COPY package*.json ./
RUN npm ci --omit=dev
COPY server ./server
COPY public ./public
COPY brand-assets ./brand-assets
COPY --from=builder /app/dist ./dist
# Ship the seeded database and real service photos inside the image so a
# fresh deploy (e.g. free-tier hosts with ephemeral disks) restores them.
COPY data/store.sqlite ./data/store.sqlite
COPY uploads ./uploads
RUN mkdir -p /app/data /app/uploads
EXPOSE 3001
CMD ["node", "server/index.js"]
