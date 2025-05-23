# NN3_back_s2

## Funcionamiento del backend y flujo de juego (actualizado para entrega)

### Resumen de la lógica
- Juego por turnos, 2 jugadores.
- Cada jugador inicia con **5 puntos** y cartas aleatorias (ataque, defensa, trampa).
- Cada carta tiene un costo en puntos. Solo puedes usar una carta si tienes puntos suficientes.
- Al usar una carta:
  - Se descuentan los puntos de su costo.
  - Si es de ataque: suma +1 punto al jugador.
  - Si es de defensa: suma +0.5 puntos al jugador.
  - Si es trampa: no suma puntos.
- El turno avanza automáticamente entre los jugadores.
- **Condición de victoria para la entrega:**
  - El jugador gana solo si, al usar una carta, su puntaje real llega a 3 o más (no se fuerza la victoria al usar cualquier carta).
- **Acierto automático:**
  - El backend asume que cada jugada es correcta (acierto automático en el memorice), ya que no hay lógica de tablero ni frontend para validar si la jugada fue realmente correcta. Esto es clave para entender el flujo de testeo y la lógica de puntos.
- El endpoint de uso de carta (`POST /game/:gameId/user/:userId/use-card/:cardId`) está modificado para sumar puntos según el tipo de carta y declarar ganador solo si se alcanza el puntaje objetivo.

### Mock data utilizado para poblar y probar el flujo

#### 1. Crear Jugador 1
```json
POST http://localhost:3002/newuser
{
  "name": "Jugador1",
  "email": "jugador1@email.com",
  "password": "1234",
  "role": "jugador"
}
```

#### 2. Crear Jugador 2
```json
POST http://localhost:3002/newuser
{
  "name": "Jugador2",
  "email": "jugador2@email.com",
  "password": "1234",
  "role": "jugador"
}
```

#### 3. Crear partida
```json
POST http://localhost:3002/games
{
  "name": "Partida Test",
  "size": 2,
  "creatorId": 1,
  "privacy": false,
  "estate": "nueva",
  "playerIds": [1, 2]
}
```

#### 4. Ver cartas del Jugador 1
```http
GET http://localhost:3002/game/1/user/1/cards
```

#### 5. Usar una carta (sumar puntos y avanzar turno)
```http
POST http://localhost:3002/game/1/user/1/use-card/1
```

#### 6. Ver estado del juego
```http
GET http://localhost:3002/data/1/status
```

### Notas importantes para la entrega
- **La condición de victoria ahora es realista:** solo se gana si el puntaje real del jugador llega a 3 o más sumando el efecto de la carta.
- **Acierto automático:** el backend asume que cada jugada es correcta (acierto automático en el memorice), ya que no hay lógica de tablero ni frontend para validar si la jugada fue realmente correcta. Esto es clave para entender el flujo de testeo y la lógica de puntos.
- El flujo mostrado arriba es el utilizado para poblar y probar el backend en la entrega.
- Si se desea agregar lógica de tablero real, se debe implementar la validación de aciertos en el backend y conectar con el frontend.
- Todos los endpoints y datos de ejemplo están listos para ser copiados y pegados en Postman o curl.

---


**Última actualización:** 23 de mayo de 2025