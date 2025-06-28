const Router = require('@koa/router');
const { Game, User, Request, DataGame, Card, Space } = require('../models');
const authMiddleware = require('../middleware/authMiddleware');
const router = new Router();

router.get('/games', authMiddleware, async (ctx) => {
  const userId = ctx.state.user.id;
  try {
    const games = await Game.findAll({
      include: {
          model: User,
          through: { attributes: [] }
      }
    });

    const requests = await Request.findAll({
      where: { userId },
    });

    const requestedGameIds = requests.map(r => r.gameId);

    const enrichedGames = games.map(game => {
      const isMember = game.Users.some(user => user.id === userId);
      const hasRequest = requestedGameIds.includes(game.id);
      return {
        ...game.toJSON(),
        isMember,
        hasRequest,
      };
    });

    ctx.body = { games: enrichedGames };
    ctx.status = 200;

  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

// Obtener un juego específico
router.get('/game/:id', async (ctx) => {
  try {
    const gameId = ctx.params.id;
    const game = await Game.findByPk(gameId, {
      include: [
        {
          model: User,
          through: { attributes: [] }
        },
        {
          model: Card
        }
      ]
    });
    if (!game) {
      ctx.status = 404;
      ctx.body = { message: 'Game not found' };
      return;
    }
    ctx.status = 200;
    ctx.body = { game };
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

// Obtener usuarios de un juego
router.get('/game/:gameId/user/:userId', async (ctx) => {
  try {
    const { gameId, userId } = ctx.params;

    const game = await Game.findByPk(gameId);
    if (!game) {
      ctx.status = 404;
      ctx.body = { message: 'Game not found' };
      return;
    }

    const users = await game.getUsers();
    const user = users.find(u => u.id === parseInt(userId));

    if (!user) {
      ctx.status = 404;
      ctx.body = { message: 'User not found in this game' };
      return;
    }

    ctx.status = 200;
    ctx.body = { user };
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

router.post('/newgame', authMiddleware, async (ctx) => {
  try {
    const { name, size, privacy} = ctx.request.body;
    const creatorId = ctx.state.user.id;
    const state = 'nueva';
    const game = await Game.create({ name, size, privacy, creatorId, state });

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
            name: 'Prueba',
            gameId: game.id,
            image: '/images/cards/card0.png'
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
    const users = await game.getUsers();
    ctx.status = 200;
    ctx.body = { users };
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

// Corregir endpoint de creación de juego a POST /games
router.post('/games', async (ctx) => {
  try {
    const { name, size, creatorId, privacy, state, playerIds } = ctx.request.body;
    if (!name || !size || !creatorId || !playerIds || playerIds.length !== 2) {
      ctx.status = 400;
      ctx.body = { message: 'Missing required fields or playerIds must be array of 2' };
      return;
    }
    const game = await Game.create({ name, size, creatorId, privacy, state });
    const { User, Card, DataGame } = require('../models');
    const players = await User.findAll({ where: { id: playerIds } });
    await game.addUsers(players);
    const dataGame = await DataGame.create({ GameId: game.id, jugadoresId: playerIds, turn: 0, puntos: [5,5] });
    // Cartas base con costos
    const cartasBase = [
      { name: 'Ataque', efect: 'Ataca', state: 'nueva', cost: 2, description: 'Carta de ataque', type: 'ataque' },
      { name: 'Defensa', efect: 'Defiende', state: 'nueva', cost: 2, description: 'Carta de defensa', type: 'defensa' },
      { name: 'Trampa', efect: 'Trampa', state: 'nueva', cost: 1, description: 'Carta trampa', type: 'trampa' }
    ];
    // Repartir cartas al azar a cada jugador, máximo 5 puntos en total
    const maxPuntos = 5;
    for (const playerId of playerIds) {
      let puntosRestantes = maxPuntos;
      let cartasJugador = [];
      // Mezclar cartas base
      let opciones = [...cartasBase];
      while (puntosRestantes > 0 && opciones.length > 0) {
        // Elegir carta al azar
        const idx = Math.floor(Math.random() * opciones.length);
        const carta = opciones[idx];
        if (carta.cost <= puntosRestantes) {
          const nuevaCarta = await Card.create({ ...carta, userId: playerId, gameId: game.id });
          cartasJugador.push(nuevaCarta);
          puntosRestantes -= carta.cost;
        }
        // Eliminar opción para evitar repetir indefinidamente
        opciones.splice(idx, 1);
      }
    }
    ctx.status = 201;
    ctx.body = {
      game,
      dataGame,
      message: 'Juego creado con cartas aleatorias y jugadores asignados (máx 5 puntos por jugador)'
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

router.post('/accessgame', authMiddleware, async (ctx) => {
  try {
    const { gameId } = ctx.request.body;
    const userIds  = ctx.state.user.id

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
            state: 'pendiente'
          });
          solicitudes.push(solicitud);
        }
      }

      ctx.status = 200;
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

// Endpoints de lógica de juego (sin lógica de cartas específica)

// PUT /game/:gameId/user/:userId/use-card/:cardId - Usar una carta en el contexto del juego (asume acierto automático)
router.put('/game/:gameId/user/:userId/use-card/:cardId', async (ctx) => {
  try {
    const { gameId, userId, cardId } = ctx.params;
    const { Card, DataGame } = ctx.models || require('../models');
    const card = await Card.findOne({ where: { id: cardId, gameId, userId } });
    if (!card) {
      ctx.status = 404;
      ctx.body = { message: 'Card not found or not owned by user' };
      return;
    }
    // Validar turno
    const dataGame = await DataGame.findOne({ where: { GameId: gameId } });
    if (!dataGame) {
      ctx.status = 404;
      ctx.body = { message: 'Game data not found' };
      return;
    }
    if (dataGame.jugadoresId[dataGame.turn] !== parseInt(userId)) {
      ctx.status = 400;
      ctx.body = { message: 'Not your turn' };
      return;
    }
    // Validar puntos suficientes
    const idx = dataGame.jugadoresId.findIndex(id => id === parseInt(userId));
    if (dataGame.puntos[idx] < card.cost) {
      ctx.status = 400;
      ctx.body = { message: 'Not enough points to use this card' };
      return;
    }
    // Descontar puntos
    let nuevosPuntos = [...dataGame.puntos];
    nuevosPuntos[idx] -= card.cost;
    // Asumimos acierto automático: sumar puntos según tipo de carta
    if (card.type === 'ataque') {
      nuevosPuntos[idx] += 1;
    }
    if (card.type === 'defensa') {
      nuevosPuntos[idx] += 0.5;
    }
    // Si es trampa, no suma puntos
    // Revisar condición de victoria
    let ganador = null;
    if (nuevosPuntos[idx] >= 3) {
      ganador = userId;
    }
    // Actualizar DataGame
    let updateObj = { puntos: nuevosPuntos };
    if (ganador) updateObj.ganador = ganador;
    // Avanzar turno solo si no hay ganador
    let nextTurn = ganador ? dataGame.turn : (dataGame.turn + 1) % dataGame.jugadoresId.length;
    updateObj.turn = nextTurn;
    await dataGame.update(updateObj);
    // Marcar carta como usada
    await card.update({ state: 'usada' });
    ctx.status = 200;
    ctx.body = {
      message: ganador ? `¡Jugador ${userId} ha ganado la partida!` : 'Card used in game context, turn advanced',
      nextTurn,
      puntos: nuevosPuntos,
      ganador
    };
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

// PUT /game/:gameId/flip/:cardId - Voltear carta y manejar lógica de memorice
router.put('/game/:gameId/flip/:cardId', authMiddleware, async (ctx) => {
  try {
    const { gameId, cardId } = ctx.params;
    const userId = ctx.state.user.id;
    // Obtener el juego y las cartas
    const game = await Game.findByPk(gameId, { include: [Card] });
    if (!game) {
      ctx.status = 404;
      ctx.body = { message: 'Game not found' };
      return;
    }
    // Obtener cartas y estado actual
    const cards = game.Cards;
    // Buscar cartas descubiertas actualmente
    const discovered = cards.filter(c => c.state === 'descubierta');
    // Si ya hay 2 cartas descubiertas, no permitir más hasta que se tapen
    if (discovered.length === 2) {
      ctx.status = 400;
      ctx.body = { message: 'Debes esperar a que se resuelva el turno.' };
      return;
    }
    // Voltear la carta seleccionada
    const card = cards.find(c => c.id === parseInt(cardId));
    if (!card) {
      ctx.status = 404;
      ctx.body = { message: 'Card not found' };
      return;
    }
    if (card.state === 'descubierta') {
      ctx.status = 400;
      ctx.body = { message: 'Esta carta ya está descubierta.' };
      return;
    }
    await card.update({ state: 'descubierta' });
    // Volver a consultar cartas actualizadas
    await game.reload({ include: [Card] });
    const updatedCards = game.Cards;
    // Si ahora hay 2 cartas descubiertas, comparar
    const nowDiscovered = updatedCards.filter(c => c.state === 'descubierta');
    let match = false;
    if (nowDiscovered.length === 2) {
      if (nowDiscovered[0].image === nowDiscovered[1].image) {
        match = true;
        // Ambas quedan descubiertas
      } else {
        // Tapar ambas después de un tiempo (el frontend debe refrescar luego de 1s)
        setTimeout(async () => {
          await nowDiscovered[0].update({ state: 'nueva' });
          await nowDiscovered[1].update({ state: 'nueva' });
        }, 1000);
      }
    }
    ctx.body = {
      cards: updatedCards.map(c => ({ id: c.id, image: c.image, state: c.state })),
      match,
      message: match ? '¡Par encontrado!' : 'Carta volteada',
    };
    ctx.status = 200;
  } catch (error) {
    console.error('Error en flip:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

module.exports = router;