module.exports = (sequelize, DataTypes) => {
    const Space = sequelize.define('Space', {
        coordinate_x: {
            type: DataTypes.INTEGER,
            allowNull: true
            },
        coordinate_y: {
            type: DataTypes.INTEGER,
            allowNull: true
            },
        cardId: {
            type: DataTypes.INTEGER,
            allowNull: false
            },
        dataId: {
            type: DataTypes.INTEGER,
            allowNull: false
        }
    });

    Space.associate = models => {
        Space.belongsTo(models.DataGame, {
            foreignKey: 'dataId',
            onDelete: 'CASCADE'
        });
        Space.belongsTo(models.Card, {
            foreignKey: 'cardId',
            onDelete: 'CASCADE'
        });
    };
    
    return Space;
};