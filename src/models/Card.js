module.exports = (sequelize, DataTypes) => {
    const Card = sequelize.define('Card', {
        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        efect: {
            type: DataTypes.STRING,
            allowNull: true,
            comment: 'Descripción del efecto que tiene la carta'
        },
        state: {
            type: DataTypes.STRING,
            defaultValue: 'cubierta',
            allowNull: false,
            validate: {
                isIn: [['nueva', 'descubierta', 'cubierta', 'encontrada', 'usada']]
            }
        },
        cost: {
            type: DataTypes.INTEGER,
            allowNull: true,
            defaultValue: 0,
            comment: 'Costo en puntos para usar la carta'
        },
        ownerId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            comment: 'ID del jugador que posee esta carta'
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
                isIn: [['ataque', 'defensa', 'trampa', 'normal', 'memoria']]
                }
            },
        image: {
            type: DataTypes.STRING,
            allowNull: false
        },
        pairId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            comment: 'Para cartas de memoria: ID del par que forman'
        },
        spaceId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            comment: 'ID del espacio donde se encuentra la carta',
            references: {
                model: 'Spaces',
                key: 'id'
            }
        }
    });

    Card.associate = models => {
        Card.belongsTo(models.Game, {
            foreignKey: 'gameId',
            onDelete: 'CASCADE'
        });
        Card.belongsTo(models.User, {
            foreignKey: 'ownerId',
            onDelete: 'SET NULL'
        });
        Card.belongsTo(models.Space, {
            foreignKey: 'spaceId',
            onDelete: 'CASCADE'
        })
    };
    
    return Card;
};