module.exports = (sequelize, DataTypes) => {
    const Space = sequelize.define('Space', {
        coordinate_x: DataTypes.INTEGER,
        coordinate_y: DataTypes.INTEGER,
        cardId: DataTypes.INTEGER,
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
        Space.hasOne(models.Card);
    };
    
    return Space;
};