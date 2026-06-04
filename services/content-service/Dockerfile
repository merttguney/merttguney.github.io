FROM node:24-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

COPY tsconfig*.json ./
COPY services ./services
COPY data ./data

EXPOSE 4100
CMD ["npm", "run", "dev:content"]
