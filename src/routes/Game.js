const Router = require('@koa/router');
const { Game, User, Request, DataGame, Card, Space } = require('../models');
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
    ctx.status = 200;

  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

router.post('/newgames', async (ctx) => {
  try {

    const game = await Game.create(ctx.request.body);

    let data = await DataGame.findOne({ where: { GameId: game.id } });

    if (!data) {
      data = await DataGame.create({
        GameId: game.id,
        jugadoresId: [game.creatorId]
      });

      const size = game.size;
      const cards = [];
      const spaces = [];

      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const card = await Card.create({
            gameid: game.id,
          });

          cards.push(card);

          const space = await Space.create({
            gameId: game.id,
            coordinate_x: x,
            coordinate_y: y,
            cardId: card.id,
            dataId: data.id
          });

          spaces.push(space);
        }
      }
    }

    ctx.status = 201;
    ctx.body = {
      message: 'Game created',
      gameId: game.id,
      dataId: data.id
    };

  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

router.put('/game/:id', async (ctx) => {
  try {
    const gameId = ctx.params.id;
    const game = await Game.findByPk(gameId);

    if (!game) {
      ctx.status = 404;
      ctx.body = { message: 'Game not found' };
      return;
    }

    await game.update(ctx.request.body);
    ctx.body = { game };
    ctx.status = 200;
    
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

router.put('/accessgame/:id', async (ctx) => {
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

router.delete('/game/:id/delete', async (ctx) => {
  try {
    const gameId = ctx.params.id;
    const game = await Game.findByPk(gameId);

    await game.destroy();
    ctx.body = { message: 'Game deleted' };
    ctx.status = 200;
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

module.exports = router;