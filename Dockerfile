# Dockerfile 
From node:18-alpine

WORKDIR /user/src/app

COPY package.json ./
RUN npm install --only=production

RUN npm install
COPY . .

EXPOSE 3002

ENV NODE_ENV development

CMD ["nodemon", "main.js"]
 
# Comandos utiles
# npx sequelize dp:drop
# npx sequelize db:migrate
# "--config config/config.js

