
FROM node:20-alpine

RUN apk add --no-cache openssl

WORKDIR /app

COPY package*.json ./
RUN npm install --ignore-scripts

COPY . .

RUN npx prisma generate

# Dummy env vars so Next.js build doesn't fail trying to connect to DB
ENV DATABASE_URL=postgresql://build:build@localhost:5432/build
ENV NEXTAUTH_SECRET=build_secret
ENV NEXTAUTH_URL=http://localhost

RUN npm run build

EXPOSE 3000

CMD ["sh", "-c", "npx prisma db push --accept-data-loss && npm run seed && npm start"]