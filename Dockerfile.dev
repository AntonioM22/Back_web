# Dockerfile.dev
FROM node:18-alpine

WORKDIR /user/src/app

# Solo copiamos package.json para instalar dependencias
COPY package.json ./

# Instalamos dependencias incluyendo nodemon (debería estar en devDependencies)
RUN npm install

# Instalamos nodemon globalmente por seguridad (opcional)
RUN npm install -g nodemon

# Expone el puerto
EXPOSE 3002

CMD ["nodemon", "--legacy-watch", "main.js"]
