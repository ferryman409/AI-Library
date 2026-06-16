const { ReadingSession, ReadingRecord, Bookmark, Highlight, Note, Favorite, Book, QuizResult, Quiz } = require('../models');
const { Op } = require('sequelize');

// Sessions
exports.startSession = async (req, res) => {
  try {
    const { bookId, currentPage, totalPages } = req.body;
    const session = await ReadingSession.create({
      userId: req.user.id, bookId, currentPage, totalPages
    });
    // Update or create reading record
    const [record] = await ReadingRecord.findOrCreate({
      where: { userId: req.user.id, bookId },
      defaults: { lastPage: currentPage, status: 'reading' }
    });
    if (totalPages > 0 && record.totalPages === 0) {
      record.totalPages = totalPages;
    }
    res.status(201).json(session);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.endSession = async (req, res) => {
  try {
    const { sessionId, currentPage, durationSeconds } = req.body;
    const session = await ReadingSession.findByPk(sessionId);
    if (!session) return res.status(404).json({ message: 'Session not found' });
    session.endTime = new Date();
    session.currentPage = currentPage;
    session.durationSeconds = (session.durationSeconds || 0) + Number(durationSeconds || 0);
    await session.save();

    // Update reading record
    const [record] = await ReadingRecord.findOrCreate({
      where: { userId: session.userId, bookId: session.bookId }
    });
    record.totalDuration = (record.totalDuration || 0) + Number(durationSeconds || 0);
    record.lastPage = currentPage;
    if (session.totalPages > 0) {
      record.progressPercent = Math.min(100, (currentPage / session.totalPages) * 100);
      if (record.progressPercent >= 100) {
        record.status = 'completed';
        record.completedAt = new Date();
      }
    }
    await record.save();
    res.json(session);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getRecords = async (req, res) => {
  try {
    const records = await ReadingRecord.findAll({
      where: { userId: req.user.id },
      include: [{ model: Book }],
      order: [['updatedAt', 'DESC']]
    });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getUserRecords = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const where = { userId: req.params.userId };
    if (startDate || endDate) {
      where.updatedAt = {};
      if (startDate) where.updatedAt[Op.gte] = new Date(startDate);
      if (endDate) where.updatedAt[Op.lte] = new Date(endDate);
    }
    const records = await ReadingRecord.findAll({
      where, include: [{ model: Book }], order: [['updatedAt', 'DESC']]
    });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Bookmarks
exports.createBookmark = async (req, res) => {
  try {
    const { bookId, page, label } = req.body;
    const bm = await Bookmark.create({ userId: req.user.id, bookId, page, label });
    res.status(201).json(bm);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getBookmarks = async (req, res) => {
  try {
    const bookmarks = await Bookmark.findAll({
      where: { userId: req.user.id, bookId: req.params.bookId },
      order: [['page', 'ASC']]
    });
    res.json(bookmarks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteBookmark = async (req, res) => {
  try {
    await Bookmark.destroy({ where: { id: req.params.id, userId: req.user.id } });
    res.json({ message: 'Bookmark deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Highlights
exports.createHighlight = async (req, res) => {
  try {
    const { bookId, text, color, page, startOffset, endOffset } = req.body;
    const hl = await Highlight.create({ userId: req.user.id, bookId, text, color, page, startOffset, endOffset });
    res.status(201).json(hl);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getHighlights = async (req, res) => {
  try {
    const highlights = await Highlight.findAll({
      where: { userId: req.user.id, ...(req.params.bookId ? { bookId: req.params.bookId } : {}) },
      order: [['createdAt', 'DESC']]
    });
    res.json(highlights);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Notes
exports.createNote = async (req, res) => {
  try {
    const { bookId, content, page } = req.body;
    const note = await Note.create({ userId: req.user.id, bookId, content, page });
    res.status(201).json(note);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getNotes = async (req, res) => {
  try {
    const notes = await Note.findAll({
      where: { userId: req.user.id, ...(req.params.bookId ? { bookId: req.params.bookId } : {}) },
      order: [['createdAt', 'DESC']]
    });
    res.json(notes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Favorites
exports.toggleFavorite = async (req, res) => {
  try {
    const { bookId } = req.body;
    const existing = await Favorite.findOne({ where: { userId: req.user.id, bookId } });
    if (existing) {
      await existing.destroy();
      res.json({ favorited: false });
    } else {
      await Favorite.create({ userId: req.user.id, bookId });
      res.json({ favorited: true });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getFavorites = async (req, res) => {
  try {
    const favs = await Favorite.findAll({
      where: { userId: req.user.id },
      include: [{ model: Book }],
      order: [['createdAt', 'DESC']]
    });
    res.json(favs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Quiz completion trigger
exports.completeBook = async (req, res) => {
  try {
    const { bookId } = req.body;
    const [record] = await ReadingRecord.findOrCreate({
      where: { userId: req.user.id, bookId }
    });
    record.status = 'completed';
    record.completedAt = new Date();
    record.progressPercent = 100;
    await record.save();

    // Check if quiz already exists for this book
    let quiz = await Quiz.findOne({ where: { bookId } });
    const quizResult = await QuizResult.findOne({ where: { userId: req.user.id, bookId } });
    res.json({
      completed: true,
      hasQuiz: !!quiz,
      hasTakenQuiz: !!quizResult,
      canEarnPoints: !quizResult
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
