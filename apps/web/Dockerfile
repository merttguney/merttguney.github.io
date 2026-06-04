FROM node:24-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

COPY apps ./apps
COPY assets ./assets

EXPOSE 5173
CMD ["npm", "run", "dev:web"]
