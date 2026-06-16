const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const School = sequelize.define('School', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(255), allowNull: false },
  state: { type: DataTypes.STRING(100) },
  city: { type: DataTypes.STRING(100) },
  status: { type: DataTypes.ENUM('active', 'disabled'), defaultValue: 'active' },
  createdAt: { type: DataTypes.DATE, field: 'created_at' },
  updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
}, { tableName: 'schools' });

module.exports = School;
