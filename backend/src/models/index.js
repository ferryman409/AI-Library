const sequelize = require('../config/database');
const School = require('./School');
const User = require('./User');
const Book = require('./Book');
const BookCategory = require('./BookCategory');
const ReadingSession = require('./ReadingSession');
const ReadingRecord = require('./ReadingRecord');
const Bookmark = require('./Bookmark');
const Highlight = require('./Highlight');
const Note = require('./Note');
const Favorite = require('./Favorite');
const Achievement = require('./Achievement');
const UserAchievement = require('./UserAchievement');
const Quiz = require('./Quiz');
const QuizResult = require('./QuizResult');

const opts = { onDelete: 'CASCADE', hooks: true };

// School - User
School.hasMany(User, { foreignKey: 'school_id', onDelete: 'SET NULL' });
User.belongsTo(School, { foreignKey: 'school_id' });

// BookCategory - Book
BookCategory.hasMany(Book, { foreignKey: 'category_id', onDelete: 'SET NULL' });
Book.belongsTo(BookCategory, { foreignKey: 'category_id' });

// BookCategory self-reference
BookCategory.hasMany(BookCategory, { foreignKey: 'parent_id', as: 'children', onDelete: 'SET NULL' });
BookCategory.belongsTo(BookCategory, { foreignKey: 'parent_id', as: 'parent' });

// User - ReadingSession
User.hasMany(ReadingSession, { foreignKey: 'user_id', ...opts });
ReadingSession.belongsTo(User, { foreignKey: 'user_id' });
Book.hasMany(ReadingSession, { foreignKey: 'book_id', ...opts });
ReadingSession.belongsTo(Book, { foreignKey: 'book_id' });

// User - ReadingRecord
User.hasMany(ReadingRecord, { foreignKey: 'user_id', ...opts });
ReadingRecord.belongsTo(User, { foreignKey: 'user_id' });
Book.hasMany(ReadingRecord, { foreignKey: 'book_id', ...opts });
ReadingRecord.belongsTo(Book, { foreignKey: 'book_id' });

// User - Bookmark
User.hasMany(Bookmark, { foreignKey: 'user_id', ...opts });
Bookmark.belongsTo(User, { foreignKey: 'user_id' });
Book.hasMany(Bookmark, { foreignKey: 'book_id', ...opts });
Bookmark.belongsTo(Book, { foreignKey: 'book_id' });

// User - Highlight
User.hasMany(Highlight, { foreignKey: 'user_id', ...opts });
Highlight.belongsTo(User, { foreignKey: 'user_id' });
Book.hasMany(Highlight, { foreignKey: 'book_id', ...opts });
Highlight.belongsTo(Book, { foreignKey: 'book_id' });

// User - Note
User.hasMany(Note, { foreignKey: 'user_id', ...opts });
Note.belongsTo(User, { foreignKey: 'user_id' });
Book.hasMany(Note, { foreignKey: 'book_id', ...opts });
Note.belongsTo(Book, { foreignKey: 'book_id' });

// User - Favorite
User.hasMany(Favorite, { foreignKey: 'user_id', ...opts });
Favorite.belongsTo(User, { foreignKey: 'user_id' });
Book.hasMany(Favorite, { foreignKey: 'book_id', ...opts });
Favorite.belongsTo(Book, { foreignKey: 'book_id' });

// User - UserAchievement - Achievement
User.hasMany(UserAchievement, { foreignKey: 'user_id', ...opts });
UserAchievement.belongsTo(User, { foreignKey: 'user_id' });
Achievement.hasMany(UserAchievement, { foreignKey: 'achievement_id', ...opts });
UserAchievement.belongsTo(Achievement, { foreignKey: 'achievement_id' });

// Book - Quiz - QuizResult
Book.hasMany(Quiz, { foreignKey: 'book_id', ...opts });
Quiz.belongsTo(Book, { foreignKey: 'book_id' });
Quiz.hasMany(QuizResult, { foreignKey: 'quiz_id', ...opts });
QuizResult.belongsTo(Quiz, { foreignKey: 'quiz_id' });
User.hasMany(QuizResult, { foreignKey: 'user_id', ...opts });
QuizResult.belongsTo(User, { foreignKey: 'user_id' });
Book.hasMany(QuizResult, { foreignKey: 'book_id', ...opts });
QuizResult.belongsTo(Book, { foreignKey: 'book_id' });

module.exports = {
  sequelize, School, User, Book, BookCategory,
  ReadingSession, ReadingRecord, Bookmark, Highlight, Note, Favorite,
  Achievement, UserAchievement, Quiz, QuizResult
};
