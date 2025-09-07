import sequelize from '../config/database.js';
import User from './User.js';
import Breakdown from './Breakdown.js';
import BreakdownIssue from './BreakdownIssue.js';
import IssueType from './IssueType.js';

const db = {
  sequelize,
  Sequelize: sequelize,
  User,
  Breakdown,
  IssueType,
  BreakdownIssue,
};

Object.values(db).forEach(model => {
  if (model.associate) model.associate(db);
});

export default db;
