FROM node:24-alpine
WORKDIR /app
COPY package.json server.ts ./
COPY public ./public
COPY src ./src
USER node
EXPOSE 4173
CMD ["node", "server.ts"]
