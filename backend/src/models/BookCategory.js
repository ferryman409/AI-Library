const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const BookCategory = sequelize.define('BookCategory', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(255), allowNull: false },
  language: { type: DataTypes.STRING(10), defaultValue: 'en' },
  parentId: { type: DataTypes.INTEGER, field: 'parent_id' },
  sortOrder: { type: DataTypes.INTEGER, field: 'sort_order', defaultValue: 0 },
  createdAt: { type: DataTypes.DATE, field: 'created_at' }
}, { tableName: 'book_categories' });

module.exports = BookCategory;
