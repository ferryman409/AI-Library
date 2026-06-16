const jwt = require('jsonwebtoken');
const config = require('../config');
const { User, School } = require('../models');

exports.login = async (req, res) => {
  try {
    const { email, password, role } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(401).json({ message: 'Account does not exist' });
    if (user.status === 'disabled') return res.status(403).json({ message: 'Account has been disabled' });
    const valid = await user.validatePassword(password);
    if (!valid) return res.status(401).json({ message: 'Incorrect password' });
    if (role && user.role !== role) {
      return res.status(403).json({ message: 'Role does not match, please select the correct role' });
    }
    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name, role: user.role, schoolId: user.schoolId },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn }
    );
    const { passwordHash, ...userData } = user.toJSON();
    res.json({ token, user: userData });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.register = async (req, res) => {
  try {
    const { email, password, name, schoolId, icNumber } = req.body;
    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(400).json({ message: 'Email already registered' });
    if (icNumber) {
      const icExists = await User.findOne({ where: { icNumber } });
      if (!icExists) return res.status(400).json({ message: 'IC number not found in system, unable to register' });
    }
    const user = await User.create({
      email, passwordHash: password, name, schoolId, icNumber, role: 'student'
    });
    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name, role: user.role, schoolId: user.schoolId },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn }
    );
    const { passwordHash, ...userData } = user.toJSON();
    res.status(201).json({ token, user: userData });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
