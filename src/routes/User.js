const Router = require('@koa/router');
const { User } = require('../models');

const router = new Router();

router.get('/users', async (ctx) => {
  try {
    const users = await User.findAll();
    ctx.body = { users };
    ctx.status = 200;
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

router.put('/user/:id', async (ctx) => {
  try {
    const userId = ctx.params.id;
    const user = await User.findByPk(userId);

    if (!user) {
      ctx.status = 404;
      ctx.body = { message: 'User not found' };
      return;
    }

    await user.update(ctx.request.body);
    ctx.body = { user };
    ctx.status = 200;
    
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

router.delete('/user/:id/delete', async (ctx) => {
  try {
    const userId = ctx.params.id;
    const user = await Game.findByPk(userId);

    await user.destroy();
    ctx.body = { message: 'User deleted' };
    ctx.status = 200;
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

module.exports = router;