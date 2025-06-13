# NN3_back_s2

## Descripción general
Backend para un juego de cartas tipo memorice, desarrollado en Node.js con Koa y Sequelize, que permite partidas por turnos entre dos jugadores. El sistema gestiona usuarios, partidas, asignación de cartas, turnos, puntos y condición de victoria. Pensado para ser consumido por un frontend o testeado vía Postman/curl.
Render: https://nn3-back-s2.onrender.com

## Estructura del proyecto
- `main.js`: Punto de entrada del servidor Koa.
- `src/models/`: Modelos Sequelize para User, Game, Card, DataGame, Request, Space.
- `src/routes/`: Rutas RESTful para usuarios, juegos, cartas, estado de partida, etc.
- `config/`: Configuración de base de datos.
- `Dockerfile`, `docker-compose.yml`: Archivos para levantar el entorno con Docker.
- `README.md`: Documentación y ejemplos de uso.

## Modelos principales
- **User**: Jugador del sistema (campos: id, name, email, password, role).
- **Game**: Partida creada, con referencia a usuarios y estado.
- **Card**: Carta asignada a un usuario en una partida (tipo, costo, estado).
- **DataGame**: Estado dinámico de la partida (turno, puntos, ids de jugadores, ganador).
- **Request**: Solicitudes para unirse a partidas privadas.
- **Space**: (Preparado para lógica de tablero, no implementado en backend actual).

## Endpoints principales
- `POST /newuser` y `POST /newusers`: Crear usuarios.
- `POST /games`: Crear partida con dos jugadores y cartas aleatorias.
- `GET /game/:id/users`: Ver usuarios de una partida.
- `GET /game/:gameId/user/:userId/cards`: Ver cartas de un usuario en una partida.
- `PUT /game/:gameId/user/:userId/use-card/:cardId`: Usar carta (valida turno, puntos, suma puntos, avanza turno, detecta victoria).
- `GET /data/:id/status`: Ver estado de la partida (turno, puntos, ganador).
- Otros endpoints: gestión de solicitudes, tablero (futuro), etc.

## Flujo de juego resumido
1. Registrar usuarios.
2. Crear partida con dos jugadores.
3. Consultar cartas de cada jugador.
4. Usar cartas por turno, sumando puntos según tipo de carta.
5. El primero en llegar a 3 puntos (para testeo) gana la partida.

## Lógica y reglas
- Cada jugador inicia con 5 puntos y cartas aleatorias (máx 5 puntos en cartas).
- Cada carta tiene un costo y un tipo:
  - Ataque: cuesta 2, suma +1 punto.
  - Defensa: cuesta 2, suma +0.5 puntos.
  - Trampa: cuesta 1, no suma puntos.
- Solo puedes usar cartas si tienes puntos suficientes y es tu turno.
- El backend asume **acierto automático**: toda jugada es correcta (no hay lógica de tablero real).
- El primero en llegar a 3 puntos gana (valor ajustable para testeo).

## Supuestos y limitaciones
- No hay frontend ni lógica de tablero real: el backend asume que toda jugada es correcta.
- No hay lógica de empate ni de finalización por falta de cartas/puntos.
- El sistema está preparado para expandirse con lógica de tablero y más tipos de cartas.

## Instrucciones para levantar el proyecto
1. Clona el repositorio y entra a la carpeta.
2. Instala dependencias:
   ```sh
   npm install
   ```
3. Levanta el entorno con Docker:
   ```sh
   docker-compose up --build
   ```
   El backend quedará disponible en `http://localhost:3002`.
4. (Opcional) Usa Postman/curl para probar los endpoints (ver ejemplos abajo).

## Ejemplo de uso paso a paso

### 1. Crear Jugador 1
```json
POST http://localhost:3002/newuser
{
  "name": "Jugador1",
  "email": "jugador1@email.com",
  "password": "1234",
  "role": "jugador"
}
```

### 2. Crear Jugador 2
```json
POST http://localhost:3002/newuser
{
  "name": "Jugador2",
  "email": "jugador2@email.com",
  "password": "1234",
  "role": "jugador"
}
```

### 3. Crear partida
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

### 4. Ver cartas del Jugador 1
```http
GET http://localhost:3002/game/1/user/1/cards
```

### 5. Usar una carta (sumar puntos y avanzar turno)
```http
PUT http://localhost:3002/game/1/user/1/use-card/1
```

### 6. Ver estado del juego
```http
GET http://localhost:3002/data/1/status
```

## Notas importantes para la entrega
- **La condición de victoria ahora es realista:** solo se gana si el puntaje real del jugador llega a 3 o más sumando el efecto de la carta.
- **Acierto automático:** el backend asume que cada jugada es correcta (acierto automático en el memorice), ya que no hay lógica de tablero ni frontend para validar si la jugada fue realmente correcta. Esto es clave para entender el flujo de testeo y la lógica de puntos.
- El flujo mostrado arriba es el utilizado para poblar y probar el backend en la entrega.
- Si se desea agregar lógica de tablero real, se debe implementar la validación de aciertos en el backend y conectar con el frontend.
- Todos los endpoints y datos de ejemplo están listos para ser copiados y pegados en Postman o curl.

---

**Última actualización:** 08 de junio de 2025

---

**Consideraciones a futuro** En la intalacion de @koa/cors se detecto "3 low severity vulnerabilities"

---

## Cumplimiento de directrices y requisitos de entregas

### Entrega 1: Noción general y diseño
- **Modelo de datos**: El proyecto implementa los modelos solicitados (User, Game, Card, DataGame, Request, Space) siguiendo el modelo entidad-relación propuesto en la entrega 1.
- **Reglas del juego**: Se respeta la lógica de turnos, puntos, tipos de cartas y condición de victoria, tal como se describe en el enunciado.
- **Estructura clara**: El backend está organizado en rutas, modelos y controladores, facilitando la mantenibilidad y expansión futura.

### Entrega 2: Backend funcional y robusto
- **API RESTful**: Todos los endpoints requeridos están implementados siguiendo buenas prácticas REST.
- **Creación y gestión de usuarios y partidas**: Endpoints para crear usuarios, partidas, asignar cartas y consultar estado.
- **Asignación aleatoria y justa de cartas**: Cada jugador recibe cartas aleatorias con un máximo de 5 puntos en total.
- **Gestión de turnos y puntos**: El backend controla el turno activo, valida el uso de cartas y actualiza los puntos correctamente.
- **Condición de victoria**: El sistema detecta y reporta al ganador cuando un jugador alcanza el puntaje objetivo (3 puntos para testeo, ajustable).
- **Endpoints de estado y tablero**: Permiten consultar el estado actual de la partida, puntos, turno y cartas de cada jugador.
- **Robustez y validaciones**: El backend valida turnos, puntos suficientes, existencia de usuarios/cartas/partidas y responde con mensajes claros de error.
- **Testeo sencillo**: El flujo está pensado para ser probado fácilmente con Postman/curl, y el README incluye ejemplos listos para copiar y pegar.
- **Preparado para expansión**: El modelo y la estructura permiten agregar lógica de tablero real, más tipos de cartas y reglas adicionales en el futuro.

### Supuestos y simplificaciones
- **Acierto automático**: Por la ausencia de frontend y lógica de tablero, el backend asume que toda jugada es correcta (acierto automático en el memorice), lo que permite testear la lógica de puntos y turnos sin interfaz gráfica.
- **Sin lógica de empate ni finalización por falta de cartas**: El juego termina solo cuando un jugador alcanza el puntaje objetivo.
- **Documentación exhaustiva**: Este README cubre todos los aspectos del backend, desde la estructura y reglas hasta ejemplos de uso y mock data.

### Referencias a los enunciados
- **Entrega 1**: Se siguió el modelo y las reglas propuestas en el PDF "Enunciado General Proyecto Semestre 2025-1" y "Entrega1_Memorice_Detallado".
- **Entrega 2**: Se implementaron todos los requisitos funcionales y de robustez descritos en el PDF "Enunciado Entrega 2 2025-1".

> Para más detalles, consultar los PDFs de enunciado y entregas incluidos en el repositorio.
