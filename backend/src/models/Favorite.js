const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Favorite = sequelize.define('Favorite', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes.INTEGER, field: 'user_id', allowNull: false },
  bookId: { type: DataTypes.INTEGER, field: 'book_id', allowNull: false },
  createdAt: { type: DataTypes.DATE, field: 'created_at' }
}, { tableName: 'favorites', timestamps: false });

module.exports = Favorite;
