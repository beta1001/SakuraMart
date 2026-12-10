FROM node:22.22-alpine3.24

WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev

COPY src ./src

EXPOSE 5000

CMD ["npm", "start"]
