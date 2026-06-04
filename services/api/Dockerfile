FROM node:24-alpine AS build

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

COPY tsconfig*.json ./
COPY packages ./packages
COPY services ./services
COPY data ./data
COPY assets ./assets

RUN npm run build:services

FROM node:24-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci --omit=dev

COPY --from=build /app/dist ./dist
COPY data ./data
COPY assets ./assets

ENV APP_ROOT=/app
ENV API_PORT=4000

EXPOSE 4000
CMD ["npm", "run", "start:api"]
