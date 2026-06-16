const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ReadingRecord = sequelize.define('ReadingRecord', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes.INTEGER, field: 'user_id', allowNull: false },
  bookId: { type: DataTypes.INTEGER, field: 'book_id', allowNull: false },
  totalDuration: { type: DataTypes.INTEGER, field: 'total_duration', defaultValue: 0 },
  lastPage: { type: DataTypes.INTEGER, field: 'last_page', defaultValue: 0 },
  progressPercent: { type: DataTypes.DECIMAL(5, 2), field: 'progress_percent', defaultValue: 0 },
  status: { type: DataTypes.ENUM('reading', 'completed'), defaultValue: 'reading' },
  completedAt: { type: DataTypes.DATE, field: 'completed_at' },
  createdAt: { type: DataTypes.DATE, field: 'created_at' },
  updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
}, { tableName: 'reading_records' });

module.exports = ReadingRecord;
