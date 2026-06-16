const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const UserAchievement = sequelize.define('UserAchievement', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes.INTEGER, field: 'user_id', allowNull: false },
  achievementId: { type: DataTypes.INTEGER, field: 'achievement_id', allowNull: false },
  earnedAt: { type: DataTypes.DATE, field: 'earned_at', defaultValue: DataTypes.NOW }
}, { tableName: 'user_achievements', timestamps: false });

module.exports = UserAchievement;
