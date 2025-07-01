const Router = require('@koa/router');
const { Game, User, Request, DataGame, Card, Space } = require('../models');
const authMiddleware = require('../middleware/authMiddleware');
const router = new Router();

// Obtener todas las partidas disponibles
router.get('/games', authMiddleware, async (ctx) => {
  const userId = ctx.state.user.id;
  try {
    const games = await Game.findAll({
      include: {
          model: User,
          through: { attributes: [] }
      },
      order: [['createdAt', 'DESC']]
    });

    const requests = await Request.findAll({
      where: { userId },
    });

    const requestedGameIds = requests.map(r => r.gameId);

    // Obtener información de DataGame para cada partida
    const enrichedGames = await Promise.all(games.map(async (game) => {
      const isMember = game.Users.some(user => user.id === userId);
      const hasRequest = requestedGameIds.includes(game.id);
      
      // Obtener DataGame para información de estado y jugadores
      const dataGame = await DataGame.findOne({ where: { GameId: game.id } });
      
      return {
        ...game.toJSON(),
        isMember,
        hasRequest,
        dataGame: dataGame ? {
          gameState: dataGame.gameState,
          jugadoresId: dataGame.jugadoresId,
          memoriceScore: dataGame.memoriceScore,
          turn: dataGame.turn
        } : null,
        playerCount: dataGame ? dataGame.jugadoresId.length : 0
      };
    }));

    ctx.body = { games: enrichedGames };
    ctx.status = 200;

  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

// Obtener un juego específico con todas sus cartas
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
          model: Card,
          include: {
            model: Space,
            attributes: ['coordinate_x', 'coordinate_y']
          }
        }
      ]
    });
    
    if (!game) {
      ctx.status = 404;
      ctx.body = { message: 'Game not found' };
      return;
    }

    // Separar cartas de memoria (tablero) de cartas de poder (inventario)
    const memoryCards = game.Cards.filter(card => card.type === 'memoria');
    const powerCards = game.Cards.filter(card => card.type !== 'memoria');

    ctx.status = 200;
    ctx.body = { 
      game: {
        ...game.toJSON(),
        memoryCards,
        powerCards
      }
    };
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

// Crear nueva partida con tablero de memorice y cartas de poder
router.post('/newgame', authMiddleware, async (ctx) => {
  try {
    const { name, size, privacy } = ctx.request.body;
    const creatorId = ctx.state.user.id;
    
    // Validar tamaño del tablero
    if (![4, 6, 8].includes(size)) {
      ctx.status = 400;
      ctx.body = { message: 'Tamaño de tablero inválido. Debe ser 4, 6 u 8.' };
      return;
    }

    const game = await Game.create({ 
      name, 
      size, 
      privacy: privacy || false, 
      creatorId, 
      state: 'nueva' 
    });

    // Crear DataGame inicial
    const dataGame = await DataGame.create({
      GameId: game.id,
      jugadoresId: [creatorId],
      turn: 0,
      puntos: [5.0],
      memoriceScore: [0],
      gameState: 'esperando',
      flippedCards: []
    });

    ctx.status = 201;
    ctx.body = {
      game,
      dataGame,
      message: 'Partida creada. Esperando segundo jugador para inicializar tablero.' 
    };
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

// Unirse a una partida (solo para juegos públicos o aceptar solicitud)
router.post('/accessgame', authMiddleware, async (ctx) => {
  try {
    const { gameId } = ctx.request.body;
    const userId = ctx.state.user.id;

    const game = await Game.findByPk(gameId);
    if (!game) {
      ctx.status = 404;
      ctx.body = { message: 'Game not found' };
      return;
    }

    const dataGame = await DataGame.findOne({ where: { GameId: gameId } });
    
    // Verificar que el juego no esté lleno (máximo 2 jugadores)
    if (dataGame.jugadoresId.length >= 2) {
      ctx.status = 400;
      ctx.body = { message: 'La partida ya está llena' };
      return;
    }

    // Verificar que el usuario no esté ya en el juego
    if (dataGame.jugadoresId.includes(userId)) {
      ctx.status = 400;
      ctx.body = { message: 'Ya estás en esta partida' };
      return;
    }

    if (game.privacy) {
      // Juego privado: crear solicitud
        const existing = await Request.findOne({
        where: { userId, gameId }
        });

        if (!existing) {
        await Request.create({
          userId,
          gameId,
            state: 'pendiente'
          });
      }

      ctx.status = 200;
      ctx.body = { message: 'Solicitud enviada para unirse al juego privado' };
    } else {
      // Juego público: unirse directamente
      const updatedJugadores = [...dataGame.jugadoresId, userId];
      const updatedPuntos = [...dataGame.puntos, 5.0];
      const updatedScore = [...dataGame.memoriceScore, 0];

      await dataGame.update({
        jugadoresId: updatedJugadores,
        puntos: updatedPuntos,
        memoriceScore: updatedScore,
        gameState: 'en_progreso'
      });

      // Si ahora hay 2 jugadores, inicializar el tablero y cartas
      console.log(`Jugadores actuales: ${updatedJugadores.length}`);
      if (updatedJugadores.length === 2) {
        await initializeGameBoard(game, dataGame, updatedJugadores);
      }

      const user = await User.findByPk(userId);
      await game.addUser(user);

      ctx.status = 200;
      ctx.body = { message: 'Te has unido al juego exitosamente' };
    }
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

// Función auxiliar para inicializar tablero y cartas
async function initializeGameBoard(game, dataGame, playerIds) {
  const size = game.size;
  const totalCards = size * size;
  
  // Debe ser número par para hacer parejas
  if (totalCards % 2 !== 0) {
    throw new Error('El tablero debe tener un número par de cartas');
  }

  const pairsCount = totalCards / 2;
  
  // Lista de todas las imágenes disponibles
  const availableImages = [
    '/images/cards/Imagen1.jpeg',
    '/images/cards/Imagen2.jpeg', 
    '/images/cards/Imagen3.jpeg',
    '/images/cards/Imagen4.jpeg',
    '/images/cards/Imagen5.jpeg',
    '/images/cards/Imagen6.jpeg',
    '/images/cards/Imagen7.jpeg',
    '/images/cards/Imagen8.jpeg',
    '/images/cards/Imagen9.jpeg',
    '/images/cards/Imagen10.jpeg',
    '/images/cards/imagen11.jpeg',
    '/images/cards/imagen12.jpeg',
    '/images/cards/Imagen13.jpeg',
    '/images/cards/Imagen14.jpeg',
    '/images/cards/Imagen15.jpeg',
    '/images/cards/Imagen16.jpeg',
    '/images/cards/Imagen17.jpeg',
    '/images/cards/Imagen18.jpeg',
    '/images/cards/Imagen19.jpeg',
    '/images/cards/Imagen20.jpeg',
    '/images/cards/Imagen21.jpeg',
    '/images/cards/Imagen22.jpeg',
    '/images/cards/Imagen23.jpeg',
    '/images/cards/Imagen24.jpeg',
    '/images/cards/Imagen25.jpeg',
    '/images/cards/Imagen26.jpeg',
    '/images/cards/Imagen27.jpeg',
    '/images/cards/Imagen28.jpeg',
    '/images/cards/Imagen29.jpeg',
    '/images/cards/Imagen30.jpeg',
    '/images/cards/Imagen31.jpeg',
    '/images/cards/Imagen32.jpeg',
  ];

  // Verificar que tenemos suficientes imágenes
  if (pairsCount > availableImages.length) {
    throw new Error(`No hay suficientes imágenes para un tablero ${size}x${size}. Se necesitan ${pairsCount} imágenes únicas.`);
  }
  
  // Seleccionar imágenes aleatorias sin repetir
  const shuffledImages = shuffleArray([...availableImages]);
  const selectedImages = shuffledImages.slice(0, pairsCount);
  
  // Crear cartas por pareja
  const memoryCardPromises = [];

  for (let pairId = 1; pairId <= pairsCount; pairId++) {
    const imageUrl = selectedImages[pairId - 1];
    for (let i = 0; i < 2; i++) {
      memoryCardPromises.push(
        Card.create({
          name: `Par ${pairId}`,
          type: 'memoria',
          image: imageUrl,
          gameId: game.id,
          pairId,
          state: 'cubierta'
        })
      );
    }
  }
  
  const memoryCards = await Promise.all(memoryCardPromises);
  
  // Mezclar cartas y asignar posiciones
  
  const shuffledCards = shuffleArray([...memoryCards]);

  // Crear espacios (casillas) y asociarles cartas
  let index = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const space = await Space.create({
        coordinate_x: x,
        coordinate_y: y,
        gameId: game.id,
        dataId: dataGame.id
      });

      const card = shuffledCards[index++];
      await card.update({ spaceId: space.id });
    }
  }

  // Crear cartas de poder básicas para cada jugador
  const powerCardTypes = [
    { name: 'Ataque Básico', type: 'ataque', cost: 2, efect: 'Voltea una carta adicional', description: 'Te permite voltear una carta extra en tu turno' },
    { name: 'Defensa Básica', type: 'defensa', cost: 1, efect: 'Bloquea el siguiente ataque', description: 'Protege contra el próximo efecto de ataque' },
    { name: 'Trampa Básica', type: 'trampa', cost: 1, efect: 'El oponente pierde su turno', description: 'El oponente pierde su próximo turno' }
  ];

  const powerCardPromises = [];
  
  for (const playerId of playerIds) {
    for (const cardType of powerCardTypes) {
      powerCardPromises.push(
        Card.create({
          ...cardType,
          gameId: game.id,
          ownerId: playerId,
          image: '/images/cards/card0.png',
          state: 'nueva'
        })
      );
    }
  }
  
  await Promise.all(powerCardPromises);
  
  console.log(`Tablero ${size}x${size} inicializado con ${pairsCount} parejas únicas`);
}

// Función auxiliar para mezclar array
function shuffleArray(array) {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

// Voltear carta en el memorice
router.put('/game/:gameId/flip/:cardId', authMiddleware, async (ctx) => {
  try {
    const { gameId, cardId } = ctx.params;
    const userId = ctx.state.user.id;

    const game = await Game.findByPk(gameId);
    const dataGame = await DataGame.findOne({ where: { GameId: gameId } });
    
    if (!game || !dataGame) {
      ctx.status = 404;
      ctx.body = { message: 'Juego no encontrado' };
      return;
    }

    // Verificar que es el turno del jugador
    const currentPlayerIndex = dataGame.turn;
    const currentPlayerId = dataGame.jugadoresId[currentPlayerIndex];
    
    if (currentPlayerId !== userId) {
      ctx.status = 400;
      ctx.body = { message: 'No es tu turno' };
      return;
    }

    // Verificar estado del juego
    if (dataGame.gameState === 'esperando_resolucion') {
      ctx.status = 400;
      ctx.body = { message: 'Debes esperar a que se resuelva el turno actual' };
      return;
    }

    if (dataGame.gameState === 'terminado') {
      ctx.status = 400;
      ctx.body = { message: 'El juego ya terminó' };
      return;
    }

    // Obtener la carta
    const card = await Card.findByPk(cardId);
    if (!card || card.gameId !== parseInt(gameId) || card.type !== 'memoria') {
      ctx.status = 404;
      ctx.body = { message: 'Carta no encontrada o no es una carta de memoria' };
      return;
    }

    if (card.state !== 'cubierta') {
      ctx.status = 400;
      ctx.body = { message: 'Esta carta no se puede voltear' };
      return;
    }

    // No permitir más de 2 cartas volteadas
    if (dataGame.flippedCards.length >= 2) {
      ctx.status = 400;
      ctx.body = { message: 'Ya hay 2 cartas volteadas. Espera la resolución.' };
      return;
    }

    // Voltear la carta
    await card.update({ state: 'descubierta' });
    
    const newFlippedCards = [...dataGame.flippedCards, parseInt(cardId)];
    await dataGame.update({ flippedCards: newFlippedCards });

    // Si es la segunda carta, verificar si es pareja
    if (newFlippedCards.length === 2) {
      const card1 = await Card.findByPk(newFlippedCards[0]);
      const card2 = await Card.findByPk(newFlippedCards[1]);
      
      const isMatch = card1.pairId === card2.pairId;
      
      if (isMatch) {
        // Es pareja: marcar como encontradas y sumar punto
        await card1.update({ state: 'encontrada' });
        await card2.update({ state: 'encontrada' });
        
        const newScore = [...dataGame.memoriceScore];
        newScore[currentPlayerIndex] += 1;
        
        // Verificar condición de victoria (encontrar todas las parejas)
        const totalPairs = (game.size * game.size) / 2;
        const totalFound = newScore[0] + newScore[1];
        
        if (totalFound === totalPairs) {
          // Juego terminado
          const winnerId = newScore[0] > newScore[1] ? dataGame.jugadoresId[0] : 
                          newScore[1] > newScore[0] ? dataGame.jugadoresId[1] : null;
          
          await dataGame.update({
            memoriceScore: newScore,
            flippedCards: [],
            gameState: 'terminado',
            ganador: winnerId
          });
          
          ctx.body = {
            message: winnerId ? `¡Jugador ${winnerId} ganó!` : '¡Empate!',
            match: true,
            gameEnded: true,
            winner: winnerId,
            scores: newScore
          };
        } else {
          // Continúa el juego, mismo jugador juega de nuevo
          await dataGame.update({
            memoriceScore: newScore,
            flippedCards: []
          });
          
          ctx.body = {
            message: '¡Pareja encontrada! Juega de nuevo.',
            match: true,
            scores: newScore
          };
        }
      } else {
        // No es pareja: programar que se cubran en 1.5 segundos
        await dataGame.update({ gameState: 'esperando_resolucion' });
        
        setTimeout(async () => {
          await card1.update({ state: 'cubierta' });
          await card2.update({ state: 'cubierta' });
          
          // Cambiar turno
          const nextTurn = (currentPlayerIndex + 1) % dataGame.jugadoresId.length;
          await dataGame.update({
            flippedCards: [],
            turn: nextTurn,
            gameState: 'en_progreso'
          });
        }, 1500);
        
        ctx.body = {
          message: 'No es pareja. Las cartas se cubrirán en 1.5 segundos.',
          match: false,
          turnChanges: true
        };
      }
    } else {
      // Primera carta volteada
      ctx.body = {
        message: 'Carta volteada. Voltea una segunda carta.',
        match: null
      };
    }

    ctx.status = 200;
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

// Usar carta de poder
router.put('/game/:gameId/usepower/:cardId', authMiddleware, async (ctx) => {
  try {
    const { gameId, cardId } = ctx.params;
    const userId = ctx.state.user.id;

    const game = await Game.findByPk(gameId);
    const dataGame = await DataGame.findOne({ where: { GameId: gameId } });
    
    if (!game || !dataGame) {
      ctx.status = 404;
      ctx.body = { message: 'Juego no encontrado' };
      return;
    }

    // Verificar que es el turno del jugador
    const currentPlayerIndex = dataGame.turn;
    const currentPlayerId = dataGame.jugadoresId[currentPlayerIndex];
    
    if (currentPlayerId !== userId) {
      ctx.status = 400;
      ctx.body = { message: 'No es tu turno' };
      return;
    }

    if (dataGame.gameState !== 'en_progreso') {
      ctx.status = 400;
      ctx.body = { message: 'No puedes usar cartas de poder en este momento' };
      return;
    }

    // Obtener la carta de poder
    const powerCard = await Card.findByPk(cardId);
    if (!powerCard || powerCard.gameId !== parseInt(gameId) || powerCard.ownerId !== userId) {
      ctx.status = 404;
      ctx.body = { message: 'Carta no encontrada o no te pertenece' };
      return;
    }

    if (powerCard.state === 'usada') {
      ctx.status = 400;
      ctx.body = { message: 'Esta carta ya fue usada' };
      return;
    }

    // Verificar puntos suficientes
    const playerPuntos = dataGame.puntos[currentPlayerIndex];
    if (playerPuntos < powerCard.cost) {
      ctx.status = 400;
      ctx.body = { message: 'No tienes suficientes puntos para usar esta carta' };
      return;
    }

    // Descontar puntos y marcar carta como usada
    const newPuntos = [...dataGame.puntos];
    newPuntos[currentPlayerIndex] -= powerCard.cost;
    
    await powerCard.update({ state: 'usada' });
    await dataGame.update({ puntos: newPuntos });

    // Aplicar efecto según tipo de carta
    let efectMessage = '';
    switch (powerCard.type) {
      case 'ataque':
        efectMessage = 'Puedes voltear una carta adicional en este turno';
        // Aquí podrías implementar lógica para permitir carta extra
        break;
      case 'defensa':
        efectMessage = 'Estás protegido contra el próximo ataque';
        // Aquí podrías marcar al jugador como protegido
        break;
      case 'trampa':
        efectMessage = 'El oponente perderá su próximo turno';
        // Aquí podrías implementar lógica para saltar turno
        break;
      default:
        efectMessage = 'Efecto aplicado';
    }

    ctx.status = 200;
    ctx.body = {
      message: `Carta "${powerCard.name}" usada: ${efectMessage}`,
      effect: powerCard.efect,
      puntosRestantes: newPuntos[currentPlayerIndex]
    };
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

// Obtener estado actual del juego
router.get('/game/:gameId/status', authMiddleware, async (ctx) => {
  try {
    const { gameId } = ctx.params;
    
    const dataGame = await DataGame.findOne({ where: { GameId: gameId } });
    if (!dataGame) {
      ctx.status = 404;
      ctx.body = { message: 'Datos del juego no encontrados' };
      return;
    }

    ctx.status = 200;
    ctx.body = { dataGame };
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

// Obtener cartas de poder de un jugador
router.get('/game/:gameId/player/:userId/powercards', authMiddleware, async (ctx) => {
  try {
    const { gameId, userId } = ctx.params;
    
    const powerCards = await Card.findAll({
      where: {
        gameId: parseInt(gameId),
        ownerId: parseInt(userId),
        type: ['ataque', 'defensa', 'trampa']
      }
    });

    ctx.status = 200;
    ctx.body = { powerCards };
  } catch (error) {
    console.error('Error:', error);
    ctx.status = 500;
    ctx.body = { message: 'Internal server error' };
  }
});

router.delete('/game/:id', async (ctx) => {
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