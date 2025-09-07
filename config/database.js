import { Sequelize } from 'sequelize';
import { DB_CONFIG } from './constants.js';

const sequelize = new Sequelize(
  DB_CONFIG.DB_NAME,
  DB_CONFIG.DB_USER,
  DB_CONFIG.DB_PASS,
  {
    host: DB_CONFIG.DB_HOST,
    dialect: DB_CONFIG.DIALECT,
    logging: false,
  }
);

export default sequelize;
