const Router = require('@koa/router');
const { Card } = require('../models'); 
const router = new Router();

router.get('/card/:id_game', async (ctx) => {
  try {
    const cards = await Card.findAll({
      where: { gameId: ctx.params.id_game }
    });

    ctx.body = { cards };
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

router.get('/card/:id_game/:id_user', async (ctx) => {
  try {
    const cards = await Card.findAll({
      where: { 
        gameId: ctx.params.id_game, 
        ownerId: ctx.params.id_user 
      }
    });

    ctx.body = { cards };
    ctx.status = 200;
    
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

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

module.exports = router;