const Router = require('@koa/router');
const { Game, User, Request } = require('../models');

const router = new Router();

router.get('/games', async (ctx) => {
  try {
    const games = await Game.findAll({
        include: {
            model: User,
            through: { attributes: [] }
  }
});
    ctx.body = { games };
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

router.post('/newgames', async (ctx) => {
  try {
    const game = await Game.create(ctx.request.body);
    ctx.status = 201;
    ctx.body = { game };
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

router.put('/entergame/:id', async (ctx) => {
  try {
    const gameId = ctx.params.id;
    const { userIds } = ctx.request.body;

    const game = await Game.findByPk(gameId);
    if (!game) {
      ctx.status = 404;
      ctx.body = { message: 'Game not found' };
      return;
    }

    const users = await User.findAll({
      where: { id: userIds }
    });

    if (game.privacy) {
      // Juego privado: crear solicitudes si no existen
      const solicitudes = [];

      for (const user of users) {
        const existing = await Request.findOne({
          where: {
            userId: user.id,
            gameId: game.id
          }
        });

        if (!existing) {
          const solicitud = await Request.create({
            userId: user.id,
            gameId: game.id,
            estate: 'pendiente'
          });
          solicitudes.push(solicitud);
        }
      }

      ctx.status = 201;
      ctx.body = {
        message: 'Solicitudes creadas porque el juego es privado',
        solicitudes
      };
    } else {
      // Juego público: añadir usuarios directamente
      await game.addUsers(users);

      const updatedGame = await Game.findByPk(gameId, {
        include: {
          model: User,
          through: { attributes: [] }
        }
      });

      ctx.status = 200;
      ctx.body = { message: 'Users added to the game', updatedGame };
    }

  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});


router.put('/leavegame/:id', async (ctx) => {
  try {
    const gameId = ctx.params.id;
    const { userIds } = ctx.request.body;

    const game = await Game.findByPk(gameId);
    if (!game) {
      ctx.status = 404;
      ctx.body = { message: 'Game not found' };
      return;
    }

    const users = await User.findAll({
      where: { id: userIds }
    });

    await game.removeUsers(users);

    const updatedGame = await Game.findByPk(gameId, {
    include: {
        model: User,
        through: { attributes: [] }
        }
    });

    ctx.status = 200;
    ctx.body = { message: 'Users removed from the game', updatedGame };
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

module.exports = router;