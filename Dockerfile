FROM node:24-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

RUN apk add --no-cache tzdata
ENV TZ=Asia/Jakarta

RUN npm run build

EXPOSE 3001

CMD ["npm", "start"]
