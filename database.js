// database.js
const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : undefined,
    dialect: process.env.DB_DIALECT,
    logging: false,
    dialectOptions:
      process.env.DB_SSL === 'true'
        ? {
            ssl: {
              require: true,
              rejectUnauthorized: false,
              ca: process.env.DB_CA_CERT,
            },
          }
        : {},
    pool: { max: 5, min: 0, acquire: 30000, idle: 10000 },
    define: { freezeTableName: true },
  }
);

async function initDB() {
  await sequelize.authenticate();
  console.log('✅ Conectado ao banco com sucesso!');
  await sequelize.sync({ alter: true }); // em prod, prefira migrations
  console.log('✅ Sincronização das tabelas concluída!');
}

module.exports = { sequelize, initDB };