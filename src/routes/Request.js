const Router = require('@koa/router');
const { Request, Game, User } = require('../models'); 
const router = new Router();

router.get('/request/:id', async (ctx) => {
  try {
    const requests = await Request.findAll({
      where: { gameId: ctx.params.id }
    });

    ctx.body = { requests };
    ctx.status = 200;

  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

router.put('/request/:id/accept', async (ctx) => {
  try {
    const requestId = ctx.params.id;
    const request = await Request.findByPk(requestId);

    if (!request) {
      ctx.status = 404;
      ctx.body = { message: 'Request not found' };
      return;
    }

    request.estate = 'aceptada';
    await request.save();

    const game = await Game.findByPk(request.gameId);
    const user = await User.findByPk(request.userId);

    await game.addUser(user);

    ctx.status = 200;
    ctx.body = { message: 'Request accepted and user added to the game' };

  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

router.put('/request/:id/reject', async (ctx) => {
  try {
    const requestId = ctx.params.id;
    const request = await Request.findByPk(requestId);

    if (!request) {
      ctx.status = 404;
      ctx.body = { message: 'Request not found' };
      return;
    }

    request.estate = 'rechazada';
    await request.save();

    const game = await Game.findByPk(request.gameId);
    const user = await User.findByPk(request.userId);

    await game.removeUser(user);

    ctx.status = 200;
    ctx.body = { message: 'Request reject' };

  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

router.delete('/request/:id/delete', async (ctx) => {
  try {
    const requestId = ctx.params.id;
    const request = await Request.findByPk(requestId);

    await request.destroy();
    ctx.body = { message: 'Request delete' };
    ctx.status = 200;

  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

module.exports = router;