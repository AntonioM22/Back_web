const Router = require('@koa/router');
const { User } = require('../models');

const router = new Router();

router.get('/users', async (ctx) => {
  try {
    const users = await User.findAll();
    ctx.body = { users };
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

router.post('/newuser', async (ctx) => {
  try {
    const user = await User.create(ctx.request.body);
    ctx.status = 201;
    ctx.body = { user };
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

module.exports = router;