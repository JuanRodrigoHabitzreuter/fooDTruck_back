import { Sequelize } from "sequelize";

import dotenv from "dotenv";

dotenv.config();

const sequelize = new Sequelize(
  process.env.DB_NAME!,
  process.env.DB_USER!,
  process.env.DB_PASSWORD!,
  {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    dialect: "postgres",
    dialectOptions: {
      ssl: process.env.DB_SSL === "true" ? {
        require: true,
        rejectUnauthorized: false,
        //ca: fs.readFileSync("./aiven-ca.crt").toString(),
        ca: process.env.DB_CA_CERT, // vem direto do .env
      } : false
    },
    logging: console.log, // Mostra todas as queries no console
  }
);

export default sequelize;
