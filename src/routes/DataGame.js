const Router = require('@koa/router');
const { DataGame} = require('../models'); 
const router = new Router();

router.get('/data/:id', async (ctx) => {
  try {
    const id = ctx.params.id;
    const data = await DataGame.findAll({
      where: { GameId: ctx.params.id }
    });

    if (data.length === 0) {
      ctx.status = 404;
      ctx.body = { message: 'Data not found' };
      return;
    }
    
    ctx.body = { data };
    ctx.status = 200;

  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

router.put('/data/:id', async (ctx) => {
  try {
    const dataId = ctx.params.id;
    const data = await DataGame.findByPk(dataId);

    if (!data) {
      ctx.status = 404;
      ctx.body = { message: 'Data not found' };
      return;
    }

    await data.update(ctx.request.body);
    ctx.body = { data };
    ctx.status = 200;
    
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

// Avanzar turno manualmente
router.post('/data/:id/next-turn', async (ctx) => {
  try {
    const dataId = ctx.params.id;
    const data = await DataGame.findByPk(dataId);
    if (!data) {
      ctx.status = 404;
      ctx.body = { message: 'Data not found' };
      return;
    }
    let nextTurn = (data.turn + 1) % data.jugadoresId.length;
    await data.update({ turn: nextTurn });
    ctx.status = 200;
    ctx.body = { message: 'Turn advanced', nextTurn };
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

// Consultar estado actual del juego (ahora muestra ganador si existe)
router.get('/data/:id/status', async (ctx) => {
  try {
    const dataId = ctx.params.id;
    const data = await DataGame.findByPk(dataId);
    if (!data) {
      ctx.status = 404;
      ctx.body = { message: 'Data not found' };
      return;
    }
    ctx.status = 200;
    ctx.body = {
      turn: data.turn,
      puntos: data.puntos,
      jugadoresId: data.jugadoresId,
      ganador: data.ganador || null
    };
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

// Obtener tablero actual del juego (cartas de ambos jugadores y estado de DataGame)
router.get('/data/:id/board', async (ctx) => {
  try {
    const dataId = ctx.params.id;
    const { DataGame, Card } = require('../models');
    const data = await DataGame.findByPk(dataId);
    if (!data) {
      ctx.status = 404;
      ctx.body = { message: 'Data not found' };
      return;
    }
    // Obtener cartas de ambos jugadores
    const cartas = await Card.findAll({ where: { gameId: data.GameId } });
    ctx.status = 200;
    ctx.body = {
      turn: data.turn,
      puntos: data.puntos,
      jugadoresId: data.jugadoresId,
      cartas
    };
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

module.exports = router;