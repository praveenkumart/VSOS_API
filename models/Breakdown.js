import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Breakdown = sequelize.define('Breakdown', {
  issueDescription: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  lat: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  lng: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  providerLat: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  providerLng: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  providerId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM(
      'pending',
      'in_progress',
      'resolved',
    ),
    defaultValue: 'pending',
  },
  requestedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  amount: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  rating: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 1,
      max: 5,
    },
  },
  feedback: {
    type: DataTypes.TEXT,
    allowNull: true,
  }
}, {
  tableName: 'breakdowns',
  timestamps: true,
});

Breakdown.associate = (db) => {
  Breakdown.belongsTo(db.User, {
    as: 'User',
    foreignKey: 'userId',
  });

  Breakdown.belongsTo(db.User, {
    as: 'Provider',
    foreignKey: 'providerId',
  });

  Breakdown.belongsToMany(db.IssueType, {
    through: db.BreakdownIssue,
    foreignKey: 'breakdownId',
    otherKey: 'issueTypeId',
    as: 'IssueTypes',
  });
};

export default Breakdown;
