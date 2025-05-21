module.exports = (sequelize, DataTypes) => {
    const Application = sequelize.define('Application', {
        estate: DataTypes.STRING,
        userId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        gameId: {
            type: DataTypes.INTEGER,
            allowNull: false
        }
    });

    Application.associate = models => {
        Application.belongsTo(models.User, {
            foreignKey: 'userId',
            as: 'user'
        });
        Application.belongsTo(models.Game, {
            foreignKey: 'gameId',
            as: 'game'
        })
    };
    
    return Application;
};