const { School, User } = require('../models');

exports.list = async (req, res) => {
  try {
    const { state, city, status } = req.query;
    const where = {};
    if (state) where.state = state;
    if (city) where.city = city;
    if (status) where.status = status;
    const schools = await School.findAll({
      where,
      include: [{ model: User, attributes: ['id', 'name', 'role'] }],
      order: [['name', 'ASC']]
    });
    const data = schools.map(s => {
      const json = s.toJSON();
      json.studentCount = json.Users ? json.Users.filter(u => u.role === 'student').length : 0;
      json.adminCount = json.Users ? json.Users.filter(u => u.role === 'school_admin').length : 0;
      delete json.Users;
      return json;
    });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const school = await School.findByPk(req.params.id, {
      include: [{ model: User, attributes: { exclude: ['passwordHash'] } }]
    });
    if (!school) return res.status(404).json({ message: 'School not found' });
    res.json(school);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { name, state, city } = req.body;
    const school = await School.create({ name, state, city });
    res.status(201).json(school);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const { name, state, city } = req.body;
    const school = await School.findByPk(req.params.id);
    if (!school) return res.status(404).json({ message: 'School not found' });
    await school.update({ name, state, city });
    res.json(school);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.toggleStatus = async (req, res) => {
  try {
    const school = await School.findByPk(req.params.id);
    if (!school) return res.status(404).json({ message: 'School not found' });
    school.status = school.status === 'active' ? 'disabled' : 'active';
    await school.save();
    res.json({ message: 'Status updated', status: school.status });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
