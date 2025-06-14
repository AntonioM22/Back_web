const Router = require('@koa/router');
const { User } = require('../models');
const bcrypt = require('bcrypt');

const router = new Router();

const saltRounds = 10;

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
    const { role, name, email, password } = ctx.request.body;
    if (!role) {
      ctx.status = 400;
      ctx.body = { message: 'Missing required field: role', body: ctx.request.body };
      return;
    }
    if (!name) {
      ctx.status = 400;
      ctx.body = { message: 'Missing required field: name', body: ctx.request.body };
      return;
    }
    if (!email) {
      ctx.status = 400;
      ctx.body = { message: 'Missing required field: email', body: ctx.request.body };
      return;
    }
    if (!password) {
      ctx.status = 400;
      ctx.body = { message: 'Missing required field: password', body: ctx.request.body };
      return;
    }
    const hashedPassword = await bcrypt.hash(password, saltRounds)

    const user = await User.create({ role, name, email, password: hashedPassword });
    ctx.status = 201;
    ctx.body = { user };
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

// Crear múltiples usuarios de una vez
router.post('/newusers', async (ctx) => {
  try {
    const users = ctx.request.body.users;
    if (!Array.isArray(users) || users.length === 0) {
      ctx.status = 400;
      ctx.body = { message: 'Body must have a users array' };
      return;
    }
    const created = [];
    for (const u of users) {
      if (u.role && u.name && u.email && u.password) {
        const user = await User.create({ role: u.role, name: u.name, email: u.email, password: u.password });
        created.push(user);
      }
    }
    ctx.status = 201;
    ctx.body = { users: created };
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