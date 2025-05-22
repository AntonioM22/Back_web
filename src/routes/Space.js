const Router = require('@koa/router');
const { Space } = require('../models'); 
const router = new Router();

router.get('/space/:id', async (ctx) => {
  try {
    const spaces = await Space.findAll({
      where: { dataId: ctx.params.id }
    });

    ctx.body = { spaces };
    ctx.status = 200
    
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

router.put('/space/:id', async (ctx) => {
  try {
    const spaceId = ctx.params.id;
    const space = await Space.findByPk(spaceId);

    if (!space) {
      ctx.status = 404;
      ctx.body = { message: 'Space not found' };
      return;
    }

    await space.update(ctx.request.body);
    ctx.body = { space };
    ctx.status = 200;
    
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

module.exports = router;