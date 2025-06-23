module.exports = (sequelize, DataTypes) => {
    const Game = sequelize.define('Game', {
        state: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: 'nueva',
            validate: {
                isIn: [['nueva', 'en_juego', 'terminado']]
                }
            },
        privacy: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false
        },
        size: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 4,
            validate: {
                isIn: [[4, 6, 8]]
                }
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
        Game.hasMany(models.Card, {
            foreignKey: 'gameId',
            onDelete: 'CASCADE'
        });

    };
    
    return Game;
};