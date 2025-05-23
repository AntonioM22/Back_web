module.exports = (sequelize, DataTypes) => {
    const Card = sequelize.define('Card', {
        name: DataTypes.STRING,
        efect: DataTypes.STRING,
        estate: DataTypes.STRING,
        cost: DataTypes.INTEGER,
        ownerid: DataTypes.STRING,
        gameId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        description: DataTypes.STRING,
        type: DataTypes.STRING // 'trampa', 'ataque', 'defensa', etc.
    });

    Card.associate = models => {
        Card.belongsTo(models.Game, {
            foreignKey: 'gameId',
            onDelete: 'CASCADE'
        });
        Card.belongsTo(models.User, {
            foreignKey: 'userId',
            onDelete: 'CASCADE'
        });
        Card.belongsTo(models.Space)
    };
    
    return Card;
};