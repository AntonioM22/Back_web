const Router = require('@koa/router');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

const router = new Router();
const SECRET = process.env.JWT_SECRET;

router.post('/login', async (ctx) => {
  try {
    const { email, password } = ctx.request.body;

    const user = await User.findOne({ where: { email } });

    if (!user) {
      ctx.status = 401;
      ctx.body = { message: 'Usuario no encontrado' };
      return;
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      ctx.status = 401;
      ctx.body = { message: 'Contraseña incorrecta' };
      return;
    }
    const userData = {
    id: user.id,
    username: user.username,
    email: user.email
    };

    const token = jwt.sign(userData, SECRET, { expiresIn: '24h' });
    ctx.body = {
    token,
    user: userData
  };;
  } catch (error) {
    console.error('Error en /login:', error);
    ctx.status = 500;
    ctx.body = { message: 'Error interno del servidor' };
  }
});

module.exports = router;