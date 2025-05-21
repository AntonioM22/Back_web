module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    role: DataTypes.STRING,
    name: DataTypes.STRING,
    email: DataTypes.STRING,
    password: DataTypes.STRING,
  });

    User.associate = models => {
    User.belongsToMany(models.Game, { through: 'UserGroups' });
    User.hasMany(models.Game);
    User.hasMany(models.Application);
    User.hasMany(models.Card)
};
  return User;
};
