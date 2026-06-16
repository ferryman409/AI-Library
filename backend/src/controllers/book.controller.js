const { Book, BookCategory } = require('../models');
const { Op } = require('sequelize');
const path = require('path');
const fs = require('fs');

exports.list = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, categoryId, language, format, status, sort } = req.query;
    const where = {};
    if (status) where.status = status; else where.status = 'active';
    if (categoryId) where.categoryId = categoryId;
    if (language) where.language = language;
    if (format) where.format = format;
    if (search) {
      where[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { author: { [Op.like]: `%${search}%` } },
        { isbn: { [Op.like]: `%${search}%` } }
      ];
    }
    const orderMap = {
      'title_asc': ['title', 'ASC'],
      'recent': ['createdAt', 'DESC'],
      'popular': ['createdAt', 'DESC'],
    };
    const order = orderMap[sort] || ['createdAt', 'DESC'];
    const offset = (page - 1) * limit;
    const { count, rows } = await Book.findAndCountAll({
      where, include: [BookCategory], order: [order], offset, limit: Number(limit)
    });
    res.json({ total: count, page: Number(page), limit: Number(limit), data: rows });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const book = await Book.findByPk(req.params.id, { include: [BookCategory] });
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.json(book);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { title, author, isbn, publisher, publishDate, categoryId, language, format, description, copyrightInfo } = req.body;
    const filePath = req.files?.file ? '/uploads/' + req.files.file[0].filename : null;
    const coverPath = req.files?.cover ? '/uploads/' + req.files.cover[0].filename : null;
    const book = await Book.create({
      title, author, isbn, publisher, publishDate, categoryId, language, format,
      filePath, coverPath, description, copyrightInfo
    });
    res.status(201).json(book);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const book = await Book.findByPk(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    const { title, author, isbn, publisher, publishDate, categoryId, language, description, copyrightInfo, status } = req.body;
    const updateData = { title, author, isbn, publisher, publishDate, categoryId, language, description, copyrightInfo, status };
    if (req.files?.file) {
      if (book.filePath) fs.unlinkSync(path.join(__dirname, '../..', book.filePath));
      updateData.filePath = '/uploads/' + req.files.file[0].filename;
    }
    if (req.files?.cover) {
      if (book.coverPath) fs.unlinkSync(path.join(__dirname, '../..', book.coverPath));
      updateData.coverPath = '/uploads/' + req.files.cover[0].filename;
    }
    await book.update(updateData);
    res.json(book);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const book = await Book.findByPk(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    if (book.filePath) {
      const fp = path.join(__dirname, '../..', book.filePath);
      if (fs.existsSync(fp)) fs.unlinkSync(fp);
    }
    if (book.coverPath) {
      const cp = path.join(__dirname, '../..', book.coverPath);
      if (fs.existsSync(cp)) fs.unlinkSync(cp);
    }
    await book.destroy();
    res.json({ message: 'Book deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Categories
exports.listCategories = async (req, res) => {
  try {
    const categories = await BookCategory.findAll({
      include: [{ model: BookCategory, as: 'children' }],
      order: [['sortOrder', 'ASC']]
    });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createCategory = async (req, res) => {
  try {
    const { name, language, parentId, sortOrder } = req.body;
    const cat = await BookCategory.create({ name, language, parentId, sortOrder });
    res.status(201).json(cat);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
