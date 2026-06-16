const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ReadingSession = sequelize.define('ReadingSession', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes.INTEGER, field: 'user_id', allowNull: false },
  bookId: { type: DataTypes.INTEGER, field: 'book_id', allowNull: false },
  startTime: { type: DataTypes.DATE, field: 'start_time', defaultValue: DataTypes.NOW },
  endTime: { type: DataTypes.DATE, field: 'end_time' },
  currentPage: { type: DataTypes.INTEGER, field: 'current_page', defaultValue: 1 },
  totalPages: { type: DataTypes.INTEGER, field: 'total_pages', defaultValue: 0 },
  durationSeconds: { type: DataTypes.INTEGER, field: 'duration_seconds', defaultValue: 0 }
}, { tableName: 'reading_sessions', timestamps: false });

module.exports = ReadingSession;
