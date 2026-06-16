const { User, School, ReadingRecord, Book } = require('../models');
const { Op } = require('sequelize');

exports.list = async (req, res) => {
  try {
    const { page = 1, limit = 20, role, status, schoolId, state, city, search, registeredFrom, registeredTo } = req.query;
    const where = {};
    if (role) where.role = role;
    if (status) where.status = status;
    if (schoolId) where.schoolId = schoolId;
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } }
      ];
    }
    if (registeredFrom || registeredTo) {
      where.createdAt = {};
      if (registeredFrom) where.createdAt[Op.gte] = new Date(registeredFrom);
      if (registeredTo) where.createdAt[Op.lte] = new Date(registeredTo);
    }

    const include = [{ model: School }];
    if (state || city) {
      include[0].where = {};
      if (state) include[0].where.state = state;
      if (city) include[0].where.city = city;
    }

    const offset = (page - 1) * limit;
    const { count, rows } = await User.findAndCountAll({
      where, include, offset, limit: Number(limit),
      order: [['createdAt', 'DESC']],
      attributes: { exclude: ['passwordHash'] }
    });
    res.json({ total: count, page: Number(page), limit: Number(limit), data: rows });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      include: [School],
      attributes: { exclude: ['passwordHash'] }
    });
    if (!user) return res.status(404).json({ message: 'User not found' });
    const readingRecords = await ReadingRecord.findAll({
      where: { userId: user.id },
      include: [{ model: Book }]
    });
    const totalBooks = await ReadingRecord.count({ where: { userId: user.id } });
    const totalDuration = await ReadingRecord.sum('total_duration', { where: { userId: user.id } }) || 0;
    res.json({
      ...user.toJSON(),
      readingStats: { totalBooks, totalDuration, readingRecords }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { email, password, name, role, schoolId, phone, icNumber } = req.body;
    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(400).json({ message: 'Email already exists' });
    const user = await User.create({ email, passwordHash: password, name, role, schoolId, phone, icNumber });
    const { passwordHash, ...userData } = user.toJSON();
    res.status(201).json(userData);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const { name, phone, avatar, icNumber, languagePref, schoolId } = req.body;
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    await user.update({ name, phone, avatar, icNumber, languagePref, schoolId });
    const { passwordHash, ...userData } = user.toJSON();
    res.json(userData);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.toggleStatus = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.status = user.status === 'active' ? 'disabled' : 'active';
    await user.save();
    res.json({ message: 'Status updated', status: user.status });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getReadingRecords = async (req, res) => {
  try {
    const records = await ReadingRecord.findAll({
      where: { userId: req.params.id },
      include: [{ model: Book }],
      order: [['updatedAt', 'DESC']]
    });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
