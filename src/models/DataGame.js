module.exports = (sequelize, DataTypes) => {
    const DataGame = sequelize.define('DataGame', {
        turn: DataTypes.INTEGER,
        puntos: DataTypes.ARRAY(DataTypes.STRING),
        jugadoresId: {
            type: DataTypes.ARRAY(DataTypes.INTEGER),
            allowNull: false
        },
        GameId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        puntos: {
            type: DataTypes.ARRAY(DataTypes.INTEGER),
            allowNull: false
        },

    });

    DataGame.associate = models => {
        DataGame.belongsTo(models.Game, {
            foreignKey: 'gameId',
            as: 'game'
        });
        DataGame.hasMany(models.Space)
    };
    
    return DataGame;
};