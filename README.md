# NN3_back_s2 - Backend Memorice Híbrido

## Descripción General
Backend para un juego híbrido que combina **Memorice clásico** con **cartas de poder**, desarrollado en Node.js con Koa y Sequelize. El sistema permite partidas por turnos entre dos jugadores, donde cada jugador puede usar cartas especiales además de jugar el memorice tradicional.

**URL de despliegue:** https://nn3-back-s2.onrender.com

## Tecnologías Utilizadas
- **Node.js** con **Koa** framework
- **Sequelize** ORM con **PostgreSQL**
- **JWT** para autenticación
- **Bcrypt** para encriptación de contraseñas
- **Docker** y **Docker Compose** para desarrollo
- **ESLint** para calidad de código

## Estructura del Proyecto
```
NN3_back_s2/
├── main.js                 # Punto de entrada del servidor
├── src/
│   ├── models/            # Modelos Sequelize
│   │   ├── User.js        # Modelo de usuario
│   │   ├── Game.js        # Modelo de partida
│   │   ├── Card.js        # Modelo de cartas (memoria + poder)
│   │   ├── DataGame.js    # Estado dinámico del juego
│   │   ├── Request.js     # Solicitudes para partidas privadas
│   │   ├── Space.js       # Espacios del tablero
│   │   └── index.js       # Configuración de modelos
│   ├── routes/            # Rutas RESTful
│   │   ├── auth.js        # Autenticación (login/register)
│   │   ├── Game.js        # Lógica principal del juego
│   │   ├── User.js        # Gestión de usuarios
│   │   └── ...            # Otras rutas
│   ├── middleware/
│   │   └── authMiddleware.js # Middleware de autenticación JWT
│   └── config/
│       └── config.json    # Configuración de base de datos
├── docker-compose.yml     # Configuración Docker
└── README.md             # Este archivo
```

## Sistema de Juego Híbrido

### Conceptos Principales
1. **Memorice Clásico**: Tablero con cartas que deben ser emparejadas
2. **Cartas de Poder**: Cada jugador tiene cartas especiales que puede usar
3. **Sistema de Puntos**: Los jugadores gastan puntos para usar cartas de poder
4. **Turnos Alternados**: Los jugadores se turnan para hacer memorice o usar poderes

### Tipos de Cartas

#### Cartas de Memoria (type: 'memoria')
- Se colocan en el tablero en posiciones fijas
- Forman parejas con el mismo `pairId`
- Estados: `cubierta`, `descubierta`, `encontrada`

#### Cartas de Poder (type: 'ataque', 'defensa', 'trampa')
- **Ataque Básico (2 pts)**: Permite voltear una carta adicional
- **Defensa Básica (1 pt)**: Protege contra el próximo ataque
- **Trampa Básica (1 pt)**: El oponente pierde su turno
- Estados: `nueva`, `usada`

### Flujo de Juego
1. **Creación**: Un jugador crea una partida (4x4, 6x6, u 8x8)
2. **Unión**: Un segundo jugador se une (público) o solicita unirse (privado)
3. **Inicialización**: Se crea el tablero de memorice y se reparten cartas de poder
4. **Juego**: Los jugadores alternan turnos haciendo memorice o usando poderes
5. **Victoria**: Quien encuentre más parejas gana

## Modelos de Datos

### User
```javascript
{
  id: INTEGER (PK),
  name: STRING,
  email: STRING (unique),
  password: STRING (encriptado),
  role: ENUM('jugador', 'admin')
}
```

### Game
```javascript
{
  id: INTEGER (PK),
  name: STRING,
  size: INTEGER (4, 6, 8),
  privacy: BOOLEAN,
  state: ENUM('nueva', 'en_juego', 'terminado'),
  creatorId: INTEGER (FK -> User)
}
```

### Card
```javascript
{
  id: INTEGER (PK),
  name: STRING,
  type: ENUM('ataque', 'defensa', 'trampa', 'normal', 'memoria'),
  efect: STRING,
  cost: INTEGER,
  description: STRING,
  image: STRING,
  state: ENUM('nueva', 'descubierta', 'cubierta', 'encontrada', 'usada'),
  pairId: INTEGER (para cartas de memoria),
  position_x: INTEGER (para cartas de memoria),
  position_y: INTEGER (para cartas de memoria),
  ownerId: INTEGER (FK -> User, para cartas de poder),
  gameId: INTEGER (FK -> Game)
}
```

### DataGame
```javascript
{
  id: INTEGER (PK),
  turn: INTEGER (índice del jugador activo: 0 o 1),
  puntos: ARRAY[FLOAT] (puntos disponibles de cada jugador),
  memoriceScore: ARRAY[INTEGER] (pares encontrados por cada jugador),
  ganador: INTEGER (FK -> User),
  jugadoresId: ARRAY[INTEGER] (IDs de los jugadores),
  flippedCards: ARRAY[INTEGER] (cartas actualmente volteadas),
  gameState: ENUM('en_progreso', 'esperando_resolucion', 'terminado'),
  GameId: INTEGER (FK -> Game)
}
```

## API Endpoints

### Autenticación
- `POST /login` - Iniciar sesión
- `POST /register` - Registrar usuario

### Gestión de Partidas
- `GET /games` - Listar partidas disponibles
- `POST /newgame` - Crear nueva partida
- `POST /accessgame` - Unirse a una partida
- `GET /game/:id` - Obtener datos de una partida específica
- `GET /game/:gameId/status` - Obtener estado actual del juego

### Jugabilidad
- `PUT /game/:gameId/flip/:cardId` - Voltear carta de memoria
- `PUT /game/:gameId/usepower/:cardId` - Usar carta de poder
- `GET /game/:gameId/player/:userId/powercards` - Obtener cartas de poder de un jugador

### Usuarios
- `GET /users` - Listar usuarios
- `POST /newuser` - Crear usuario (alternativo)
- `PUT /user/:id` - Actualizar usuario

## Instalación y Configuración

### Requisitos Previos
- Node.js (v16+)
- Docker y Docker Compose
- PostgreSQL (si no usas Docker)

### Configuración con Docker (Recomendado)
```bash
# Clonar el repositorio
git clone <repo-url>
cd NN3_back_s2

# Crear archivo .env
cp .env.example .env
# Editar .env con tus configuraciones

# Levantar los servicios
docker-compose up --build

# El backend estará disponible en http://localhost:3002
```

### Variables de Entorno Requeridas
```env
JWT_SECRET=tu_jwt_secret_super_secreto_y_largo
PORT=3002
CORS_ORIGIN=http://localhost:3000
```

### Configuración Manual (Sin Docker)
```bash
# Instalar dependencias
npm install

# Configurar base de datos PostgreSQL
# Editar src/config/config.json con tus credenciales

# Ejecutar migraciones (si las hay)
npx sequelize-cli db:migrate

# Iniciar servidor
npm run dev  # Para desarrollo
npm start    # Para producción
```

## Ejemplos de Uso

### 1. Registrar Usuario
```bash
curl -X POST http://localhost:3002/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Juan Pérez",
    "email": "juan@email.com",
    "password": "MiPassword123",
    "role": "jugador"
  }'
```

### 2. Iniciar Sesión
```bash
curl -X POST http://localhost:3002/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "juan@email.com",
    "password": "MiPassword123"
  }'
```

### 3. Crear Partida
```bash
curl -X POST http://localhost:3002/newgame \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <tu_token>" \
  -d '{
    "name": "Mi Partida",
    "size": 4,
    "privacy": false
  }'
```

### 4. Unirse a Partida
```bash
curl -X POST http://localhost:3002/accessgame \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <tu_token>" \
  -d '{
    "gameId": 1
  }'
```

### 5. Voltear Carta
```bash
curl -X PUT http://localhost:3002/game/1/flip/5 \
  -H "Authorization: Bearer <tu_token>"
```

### 6. Usar Carta de Poder
```bash
curl -X PUT http://localhost:3002/game/1/usepower/10 \
  -H "Authorization: Bearer <tu_token>"
```

## Lógica de Juego

### Inicialización de Partida
1. Se crea la partida con el primer jugador
2. Cuando se une el segundo jugador:
   - Se genera el tablero con cartas de memoria mezcladas
   - Cada jugador recibe 3 cartas de poder básicas
   - Cada jugador comienza con 5 puntos

### Mecánicas de Memorice
- Los jugadores alternan turnos
- En cada turno puede voltear hasta 2 cartas
- Si encuentra una pareja, suma 1 punto y juega de nuevo
- Si no encuentra pareja, las cartas se voltean y pasa el turno

### Mecánicas de Cartas de Poder
- Se pueden usar en cualquier momento durante tu turno
- Requieren puntos para ser activadas
- Una vez usadas, no se pueden reutilizar
- Los efectos se aplican inmediatamente

### Condición de Victoria
- El juego termina cuando se encuentran todas las parejas
- Gana quien haya encontrado más parejas
- En caso de empate, se declara empate

## Calidad de Código

### ESLint
```bash
# Ejecutar linter
npm run lint

# Arreglar automáticamente lo posible
npm run lint -- --fix
```

### Estándares Seguidos
- Airbnb JavaScript Style Guide
- CamelCase para variables y funciones
- Manejo de errores consistente
- Validaciones en modelos
- Middleware para funcionalidades transversales

## Despliegue

### Desarrollo Local
```bash
npm run dev
```

### Producción
```bash
npm start
```

### Usando Docker
```bash
docker-compose up --build
```

### Variables de Entorno en Producción
Asegúrate de configurar:
- `JWT_SECRET`
- `DATABASE_URL` (para PostgreSQL en producción)
- `PORT`
- `CORS_ORIGIN`

## Testing
El sistema está diseñado para ser testeado fácilmente:
- Endpoints bien definidos
- Respuestas JSON consistentes
- Códigos de estado HTTP apropiados
- Mensajes de error descriptivos

## Contribución
1. Fork el proyecto
2. Crea una rama para tu feature
3. Commit tus cambios
4. Push a la rama
5. Abre un Pull Request

## Licencia
MIT License

## Contacto
- **Autores**: Martín Godoy, Antonio Manríquez
- **Curso**: IIC2513 - Pontificia Universidad Católica de Chile
- **Profesor**: Hernán Cabrera

---

**Última actualización**: Junio 2025

**Estado**: Sistema híbrido memorice + cartas de poder completamente funcional
