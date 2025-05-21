module.exports = (sequelize, DataTypes) => {
    const Game = sequelize.define('Game', {
        estate: DataTypes.STRING,
        privacy: DataTypes.BOOLEAN,
        name: DataTypes.STRING,
        size: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        creatorId: {
            type: DataTypes.INTEGER,
            allowNull: false
        }
    });

    Game.associate = models => {
        Game.belongsToMany(models.User, { through: 'UserGames' });
        Game.belongsTo(models.User, {
            foreignKey: 'creatorId',
            onDelete: 'CASCADE'
        });
        Game.hasOne(models.DataGame);
        Game.hasMany(models.Request);
        Game.hasMany(models.Card);
    };
    
    return Game;
};