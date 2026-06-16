const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const QuizResult = sequelize.define('QuizResult', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes.INTEGER, field: 'user_id', allowNull: false },
  quizId: { type: DataTypes.INTEGER, field: 'quiz_id', allowNull: false },
  bookId: { type: DataTypes.INTEGER, field: 'book_id', allowNull: false },
  score: { type: DataTypes.INTEGER, defaultValue: 0 },
  totalQuestions: { type: DataTypes.INTEGER, field: 'total_questions', defaultValue: 5 },
  passed: { type: DataTypes.BOOLEAN, defaultValue: false },
  pointsEarned: { type: DataTypes.INTEGER, field: 'points_earned', defaultValue: 0 },
  createdAt: { type: DataTypes.DATE, field: 'created_at' }
}, { tableName: 'quiz_results', timestamps: false });

module.exports = QuizResult;
