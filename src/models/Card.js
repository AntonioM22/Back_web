module.exports = (sequelize, DataTypes) => {
    const Card = sequelize.define('Card', {
        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        efect: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        state: {
            type: DataTypes.STRING,
            defaultValue: 'nueva',
            allowNull: false,
            validate: {
                isIn: [['nueva', 'descubierta', 'cubierta', 'mach', 'store', 'con_dueño']]
            }
        },
        cost: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        ownerId: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        gameId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        description: {
            type: DataTypes.STRING,
            allowNull: true
        },
        type: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: 'normal',
            validate: {
                isIn: [['ataque', 'defensa', 'trampa', 'normal']]
                }
            },
        image: {
            type: DataTypes.STRING,
            allowNull: false
        }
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