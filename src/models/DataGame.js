module.exports = (sequelize, DataTypes) => {
    const DataGame = sequelize.define('DataGame', {
        turn: {
            type: DataTypes.INTEGER,
            allowNull: true
            },
        puntos: {
            type: DataTypes.ARRAY(DataTypes.FLOAT),
            allowNull: true
        },
        ganador: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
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