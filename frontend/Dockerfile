FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Rewrites are included in the Next.js build; this hostname resolves on the Compose network.
ENV BACKEND_URL=http://backend:5000
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
ENV BACKEND_URL=http://backend:5000
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
# TEMPORARY ROLLBACK TEST: restore CMD ["node", "server.js"] after the test.
CMD ["node", "-e", "process.exit(1)"]
