FROM node:24-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

COPY tsconfig*.json ./
COPY services ./services
COPY assets ./assets

EXPOSE 4000
CMD ["npm", "run", "dev:gateway"]
