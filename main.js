const Koa = require('koa');
const app = new Koa();
const db = require('./src/models');

const HelloWorldRoutes = require('./src/routes/Hola_mundo');
app.use(HelloWorldRoutes.routes()).use(HelloWorldRoutes.allowedMethods());

const port = 3002;
// process.env.PORT || 3002;

db.sequelize.sync().then(() => {
  app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
    console.log('Database connection established');
  });
}).catch((error) => {
  console.error('Unable to connect to the database:', error);
});