import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const BreakdownIssue = sequelize.define('BreakdownIssue', {
  breakdownId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  issueTypeId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
}, {
  tableName: 'breakdown_issues',
  timestamps: false,
});

export default BreakdownIssue;
