const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Quiz = sequelize.define('Quiz', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  bookId: { type: DataTypes.INTEGER, field: 'book_id', allowNull: false },
  questions: { type: DataTypes.JSON, allowNull: false },
  createdAt: { type: DataTypes.DATE, field: 'created_at' }
}, { tableName: 'quizzes', timestamps: false });

module.exports = Quiz;
