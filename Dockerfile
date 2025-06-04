# Dockerfile 
From node:18-alpine

WORKDIR /user/src/app

# Solo copiamos package.json para instalar dependencias
COPY package.json ./

# Instalamos dependencias incluyendo nodemon (debería estar en devDependencies)
RUN npm install

# Instalamos nodemon globalmente por seguridad (opcional)
RUN npm install -g nodemon

# Expone el puerto
EXPOSE 3002

ENV NODE_ENV development

CMD ["node", "main.js"]
 
# Comandos utiles
# npx sequelize dp:drop
# npx sequelize db:migrate
# "--config config/config.js
