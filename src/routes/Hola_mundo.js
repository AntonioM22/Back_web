const Router = require('koa-router');
const router = new Router();

router.get('/hello', (ctx) => {
  ctx.body = 'Hola mundo';
});

module.exports = router;