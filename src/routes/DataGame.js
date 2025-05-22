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

module.exports = router;