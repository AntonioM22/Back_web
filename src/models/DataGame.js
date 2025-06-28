module.exports = (sequelize, DataTypes) => {
    const DataGame = sequelize.define('DataGame', {
        turn: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0,
            comment: 'Índice del jugador cuyo turno es actualmente (0 o 1)'
        },
        puntos: {
            type: DataTypes.ARRAY(DataTypes.FLOAT),
            allowNull: false,
            defaultValue: [5.0, 5.0],
            comment: 'Puntos disponibles de cada jugador [jugador1, jugador2]'
        },
        ganador: {
            type: DataTypes.INTEGER,
            allowNull: true,
            comment: 'ID del usuario ganador'
        },
        jugadoresId: {
            type: DataTypes.ARRAY(DataTypes.INTEGER),
            allowNull: false,
            comment: 'IDs de los jugadores [jugador1_id, jugador2_id]'
        },
        flippedCards: {
            type: DataTypes.ARRAY(DataTypes.INTEGER),
            allowNull: false,
            defaultValue: [],
            comment: 'IDs de las cartas de memoria actualmente volteadas (máximo 2)'
        },
        gameState: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: 'en_progreso',
            validate: {
                isIn: [['esperando', 'en_progreso', 'esperando_resolucion', 'terminado']]
            },
            comment: 'Estado actual del juego'
        },
        memoriceScore: {
            type: DataTypes.ARRAY(DataTypes.INTEGER),
            allowNull: false,
            defaultValue: [0, 0],
            comment: 'Puntaje del memorice (pares encontrados) [jugador1, jugador2]'
        },
        GameId: {
            type: DataTypes.INTEGER,
            allowNull: false
        }
    });

    DataGame.associate = models => {
        DataGame.belongsTo(models.Game, {
            foreignKey: 'GameId',
            onDelete: 'CASCADE'
        });
        DataGame.hasMany(models.Space)
    };
    
    return DataGame;
};