FROM node:lts-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY tsconfig.json ./
COPY src ./src
COPY replace-backend-host.sh ./
COPY .env ./

RUN npm run build
RUN mkdir -p generated-reports

EXPOSE 3000

CMD ["node", "dist/index.js", "--api", "rest"]
