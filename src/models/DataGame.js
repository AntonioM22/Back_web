module.exports = (sequelize, DataTypes) => {
    const DataGame = sequelize.define('DataGame', {
        turn: DataTypes.INTEGER,
        puntos: DataTypes.ARRAY(DataTypes.FLOAT), // ahora puede ser float
        ganador: DataTypes.INTEGER, // id del jugador ganador
        jugadoresId: {
            type: DataTypes.ARRAY(DataTypes.INTEGER),
            allowNull: false
        },
        GameId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
    });

    DataGame.associate = models => {
        DataGame.belongsTo(models.Game, {
            foreignKey: 'gameId',
            onDelete: 'CASCADE'
        });
        DataGame.hasMany(models.Space)
    };
    
    return DataGame;
};