const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Book = sequelize.define('Book', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  title: { type: DataTypes.STRING(500), allowNull: false },
  author: { type: DataTypes.STRING(255) },
  isbn: { type: DataTypes.STRING(50) },
  publisher: { type: DataTypes.STRING(255) },
  publishDate: { type: DataTypes.DATEONLY, field: 'publish_date' },
  categoryId: { type: DataTypes.INTEGER, field: 'category_id' },
  language: { type: DataTypes.STRING(10), defaultValue: 'en' },
  format: { type: DataTypes.ENUM('pdf', 'epub'), defaultValue: 'pdf' },
  filePath: { type: DataTypes.STRING(500), field: 'file_path' },
  coverPath: { type: DataTypes.STRING(500), field: 'cover_path' },
  description: { type: DataTypes.TEXT },
  copyrightInfo: { type: DataTypes.TEXT, field: 'copyright_info' },
  status: { type: DataTypes.ENUM('active', 'disabled'), defaultValue: 'active' },
  createdAt: { type: DataTypes.DATE, field: 'created_at' },
  updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
}, { tableName: 'books' });

module.exports = Book;
