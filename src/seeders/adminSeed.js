const { User } = require('../models'); // ajusta el path a tu modelo si es distinto

async function runSeed() {
  const existingAdmin = await User.findOne({ where: { email: 'admin@admin.com' } });

  if (!existingAdmin) {

    await User.create({
      name: 'Admin',
      email: 'admin@admin.com',
      password: 'Admin123',
      role: 'admin',
    });

    console.log('Usuario administrador creado');
  } else {
    console.log('El usuario administrador ya existe');
  }
}

module.exports = runSeed;