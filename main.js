const Koa = require('koa');
const app = new Koa();
const serve = require('koa-static');
const path = require('path');
const db = require('./src/models');
const bodyParser = require('koa-bodyparser');
const runSeed = require('./src/seeders/adminSeed');

(async () => {
  await runSeed();
})();

require('dotenv').config();

const cors = require('@koa/cors');

app.use(cors({
  origin: '*',
  //origin: 'http://localhost:3000',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  credentials: true,
  allowHeaders: ['Content-Type', 'Authorization']
}));

app.use(serve(path.join(__dirname, 'public')));
app.use(bodyParser());

const GamesRoutes = require('./src/routes/Game');
app.use(GamesRoutes.routes()).use(GamesRoutes.allowedMethods());

const UsersRoutes = require('./src/routes/User');
app.use(UsersRoutes.routes()).use(UsersRoutes.allowedMethods());

const RequestsRoutes = require('./src/routes/Request');
app.use(RequestsRoutes.routes()).use(RequestsRoutes.allowedMethods());

const DataGameRoutes = require('./src/routes/DataGame');
app.use(DataGameRoutes.routes()).use(DataGameRoutes.allowedMethods());

const CardRoutes = require('./src/routes/Card');
app.use(CardRoutes.routes()).use(CardRoutes.allowedMethods());

const SpaceRoutes = require('./src/routes/Space');
app.use(SpaceRoutes.routes()).use(SpaceRoutes.allowedMethods());

const auth = require('./src/routes/auth');
app.use(auth.routes()).use(auth.allowedMethods());

const port = process.env.PORT || 3002;

db.sequelize.sync().then(() => {
  app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
    console.log('Database connection established');
  });
}).catch((error) => {
  console.error('Unable to connect to the database:', error);
});