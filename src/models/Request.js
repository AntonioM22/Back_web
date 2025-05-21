module.exports = (sequelize, DataTypes) => {
    const Request = sequelize.define('Request', {
        estate: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: 'pendiente',
            validate: {
                isIn: [['pendiente', 'aceptada', 'rechazada']]
                }
            },
        userId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        gameId: {
            type: DataTypes.INTEGER,
            allowNull: false
        }
        }, {
        indexes: [
            {
            unique: true,
            fields: ['userId', 'gameId']
            }
        ]
    });

    Request.associate = models => {
        Request.belongsTo(models.User, {
            foreignKey: 'userId',
            onDelete: 'CASCADE'
        });
        Request.belongsTo(models.Game, {
            foreignKey: 'gameId',
            onDelete: 'CASCADE'
        })
    };
    
    return Request;
};