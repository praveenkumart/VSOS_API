import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const IssueType = sequelize.define('IssueType', {
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  amount: {
    type: DataTypes.FLOAT,
    allowNull: false,
    validate: {
      min: 0,
    },
  },
}, {
  tableName: 'issue_types',
  timestamps: true,
});

IssueType.associate = (db) => {
  IssueType.belongsToMany(db.Breakdown, {
    through: db.BreakdownIssue,
    foreignKey: 'issueTypeId',
    otherKey: 'breakdownId',
    as: 'Breakdowns'
  });
};

export default IssueType;
