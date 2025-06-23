const Router = require('@koa/router');
const { Card } = require('../models'); 
const router = new Router();
// Mantener solo endpoints de cartas y cartas trampa en este archivo

router.get('/cards', async (ctx) => {
  try {
    const cards = await Card.findAll();
    ctx.body = { cards };
    ctx.status = 200;
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

// GET /card/:id - Obtener cartas por gameId (corregir a gameId y userId si es necesario)
router.get('/card/:id', async (ctx) => {
  try {
    const cards = await Card.findAll({
      where: { gameId: ctx.params.id }
    });
    ctx.body = { cards };
    ctx.status = 200;
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

// PUT /card/:id - Actualizar una carta
router.put('/card/:id', async (ctx) => {
  try {
    const cardId = ctx.params.id;
    const card = await Card.findByPk(cardId);
    if (!card) {
      ctx.status = 404;
      ctx.body = { message: 'Card not found' };
      return;
    }
    await card.update(ctx.request.body);
    ctx.body = { card };
    ctx.status = 200;
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

// GET /game/:gameId/user/:userId/cards - Obtener cartas de un usuario en un juego
router.get('/game/:gameId/user/:userId/cards', async (ctx) => {
  try {
    const { gameId, userId } = ctx.params;
    const cards = await Card.findAll({ where: { gameId, userId } });
    ctx.status = 200;
    ctx.body = { cards };
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

// POST /card/:id/use - Usar una carta (solo lógica de carta, no de turno ni de avance de juego)
router.post('/card/:id/use', async (ctx) => {
  try {
    const cardId = ctx.params.id;
    const card = await Card.findByPk(cardId);
    if (!card) {
      ctx.status = 404;
      ctx.body = { message: 'Card not found' };
      return;
    }
    // Cambiar estado de la carta a "usada"
    await card.update({ state: 'usada' });
    ctx.status = 200;
    ctx.body = { message: 'Card used', card };
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

// POST /card/:id/set-trap - Colocar una carta trampa (boca abajo)
router.post('/card/:id/set-trap', async (ctx) => {
  try {
    const cardId = ctx.params.id;
    const card = await Card.findByPk(cardId);
    if (!card || card.type !== 'trampa') {
      ctx.status = 404;
      ctx.body = { message: 'Trap card not found' };
      return;
    }
    await card.update({ state: 'colocada' });
    ctx.status = 200;
    ctx.body = { message: 'Trap card set', card };
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

// POST /card/:id/activate-trap - Activar una carta trampa (boca arriba)
router.post('/card/:id/activate-trap', async (ctx) => {
  try {
    const cardId = ctx.params.id;
    const card = await Card.findByPk(cardId);
    if (!card || card.type !== 'trampa' || card.state !== 'colocada') {
      ctx.status = 404;
      ctx.body = { message: 'Trap card not found or not set' };
      return;
    }
    await card.update({ state: 'activada' });
    ctx.status = 200;
    ctx.body = { message: 'Trap card activated', card };
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

// GET /game/:gameId/traps/active - Consultar cartas trampa activas en un juego
router.get('/game/:gameId/traps/active', async (ctx) => {
  try {
    const { gameId } = ctx.params;
    const traps = await Card.findAll({ where: { gameId, type: 'trampa', state: 'activada' } });
    ctx.status = 200;
    ctx.body = { traps };
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

// GET /game/:gameId/user/:userId/traps/set - Consultar cartas trampa colocadas por usuario
router.get('/game/:gameId/user/:userId/traps/set', async (ctx) => {
  try {
    const { gameId, userId } = ctx.params;
    const traps = await Card.findAll({ where: { gameId, userId, type: 'trampa', state: 'colocada' } });
    ctx.status = 200;
    ctx.body = { traps };
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

module.exports = router;