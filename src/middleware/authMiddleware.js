const jwt = require('jsonwebtoken');
const SECRET = process.env.JWT_SECRET;

module.exports = async function (ctx, next) {
  const auth = ctx.headers['authorization'];
  if (!auth) {
    ctx.status = 401;
    ctx.body = { message: 'Token no proporcionado' };
    return;
  }

  const token = auth.split(' ')[1];
  try {
    const payload = jwt.verify(token, SECRET);
    ctx.state.user = payload;
    await next();
  } catch (err) {
    ctx.status = 401;
    ctx.body = { message: 'Token inválido' };
  }
};