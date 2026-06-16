const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Bookmark = sequelize.define('Bookmark', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes.INTEGER, field: 'user_id', allowNull: false },
  bookId: { type: DataTypes.INTEGER, field: 'book_id', allowNull: false },
  page: { type: DataTypes.INTEGER, allowNull: false },
  label: { type: DataTypes.STRING(255) },
  createdAt: { type: DataTypes.DATE, field: 'created_at' }
}, { tableName: 'bookmarks', timestamps: false });

module.exports = Bookmark;
