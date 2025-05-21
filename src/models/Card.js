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
        description: DataTypes.STRING
    });

    Card.associate = models => {
        Card.belongsTo(models.User, {
            foreignKey: 'gameId',
            as: 'game'
        });
        Card.belongsTo(models.User, {
            foreignKey: 'userId',
            as: 'user'
        });
        Card.belongsTo(models.Space)
    };
    
    return Card;
};