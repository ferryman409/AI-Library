const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Note = sequelize.define('Note', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes.INTEGER, field: 'user_id', allowNull: false },
  bookId: { type: DataTypes.INTEGER, field: 'book_id', allowNull: false },
  content: { type: DataTypes.TEXT, allowNull: false },
  page: { type: DataTypes.INTEGER },
  createdAt: { type: DataTypes.DATE, field: 'created_at' },
  updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
}, { tableName: 'notes' });

module.exports = Note;
