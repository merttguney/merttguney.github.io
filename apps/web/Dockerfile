FROM node:24-alpine AS build

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

COPY tsconfig.json ./
COPY packages ./packages
COPY apps ./apps

ARG VITE_ADMIN_TOKEN=dev-admin-token
ENV VITE_ADMIN_TOKEN=$VITE_ADMIN_TOKEN

RUN npm run build:web

FROM nginx:alpine

COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/web/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
