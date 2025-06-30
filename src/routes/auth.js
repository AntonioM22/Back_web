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
    name: user.name,
    email: user.email,
    role: user.role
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

router.post('/register', async (ctx) => {
  try {
    const { role, name, email, password } = ctx.request.body;
    
    // Validaciones
    if (!name || !email || !password) {
      ctx.status = 400;
      ctx.body = { message: 'Faltan campos requeridos' };
      return;
    }

    // Verificar si el usuario ya existe
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      ctx.status = 400;
      ctx.body = { message: 'El usuario ya existe' };
      return;
    }

    const user = await User.create({ 
      role: role || 'jugador', 
      name, 
      email, 
      password 
    });

    ctx.status = 201;
    ctx.body = { 
      message: 'Usuario registrado exitosamente',
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    };
  } catch (error) {
    console.error('Error en registro:', error);
    if (error.name === 'SequelizeValidationError') {
      ctx.status = 400;
      ctx.body = { message: 'Datos inválidos: ' + error.errors.map(e => e.message).join(', ') };
    } else {
      ctx.status = 500;
      ctx.body = { message: 'Error interno del servidor' };
    }
  }
});

module.exports = router;