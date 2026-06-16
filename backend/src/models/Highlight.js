const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Highlight = sequelize.define('Highlight', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes.INTEGER, field: 'user_id', allowNull: false },
  bookId: { type: DataTypes.INTEGER, field: 'book_id', allowNull: false },
  text: { type: DataTypes.TEXT, allowNull: false },
  color: { type: DataTypes.STRING(20), defaultValue: '#FFEB3B' },
  page: { type: DataTypes.INTEGER, allowNull: false },
  startOffset: { type: DataTypes.INTEGER, field: 'start_offset', defaultValue: 0 },
  endOffset: { type: DataTypes.INTEGER, field: 'end_offset', defaultValue: 0 },
  createdAt: { type: DataTypes.DATE, field: 'created_at' }
}, { tableName: 'highlights', timestamps: false });

module.exports = Highlight;
