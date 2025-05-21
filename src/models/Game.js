module.exports = (sequelize, DataTypes) => {
    const Game = sequelize.define('Game', {
        estate: DataTypes.STRING,
        privacy: DataTypes.BOOLEAN,
        name: DataTypes.STRING,
        creatorId: {
            type: DataTypes.INTEGER,
            allowNull: false
        }
    });

    Game.associate = models => {
        Game.belongsToMany(models.User, { through: 'UserGames' });
        Game.belongsTo(models.User, {
            foreignKey: 'creatorId',
            as: 'creator'
        });
        Game.hasOne(models.DataGame);
        Game.hasMany(models.Application);
        Game.hasMany(models.Card);
    };
    
    return Game;
};