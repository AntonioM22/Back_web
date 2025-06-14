const bcrypt = require('bcrypt');
const saltRounds = 10;

module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    role: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'jugador',
      validate: {
          isIn: [['jugador', 'admin']]
          }
      },
    name: {
      type: DataTypes.STRING,
      allowNull: false
      },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true
      }
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        len: [6, 30],
        is: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,30}$/
      }
    }
  }, {
    hooks: {
      beforeCreate: async (user) => {
        const salt = await bcrypt.genSalt(saltRounds);
        user.password = await bcrypt.hash(user.password, salt);
      },
      beforeUpdate: async (user) => {
        if (user.changed('password')) {
          const salt = await bcrypt.genSalt(saltRounds);
          user.password = await bcrypt.hash(user.password, salt);
        }
      }
    }
  });

    User.associate = models => {
    User.belongsToMany(models.Game, { through: 'UserGroups' });
    User.hasMany(models.Game);
    User.hasMany(models.Request);
    User.hasMany(models.Card)
};
  return User;
};
