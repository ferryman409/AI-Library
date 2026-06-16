const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Achievement = sequelize.define('Achievement', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(255), allowNull: false },
  description: { type: DataTypes.TEXT },
  type: { type: DataTypes.ENUM('reading_count', 'reading_duration', 'continuous_days', 'quiz_score'), allowNull: false },
  conditionValue: { type: DataTypes.INTEGER, field: 'condition_value', allowNull: false },
  badgeIcon: { type: DataTypes.STRING(500), field: 'badge_icon' },
  createdAt: { type: DataTypes.DATE, field: 'created_at' }
}, { tableName: 'achievements', timestamps: false });

module.exports = Achievement;
