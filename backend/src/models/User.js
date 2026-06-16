const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const bcrypt = require('bcryptjs');

const User = sequelize.define('User', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  email: { type: DataTypes.STRING(255), allowNull: false, unique: true },
  passwordHash: { type: DataTypes.STRING(255), field: 'password_hash', allowNull: false },
  name: { type: DataTypes.STRING(255), allowNull: false },
  role: { type: DataTypes.ENUM('super_admin', 'school_admin', 'student', 'parent'), defaultValue: 'student' },
  schoolId: { type: DataTypes.INTEGER, field: 'school_id' },
  phone: { type: DataTypes.STRING(50) },
  avatar: { type: DataTypes.STRING(500) },
  icNumber: { type: DataTypes.STRING(50), field: 'ic_number' },
  status: { type: DataTypes.ENUM('active', 'disabled'), defaultValue: 'active' },
  languagePref: { type: DataTypes.STRING(10), field: 'language_pref', defaultValue: 'en' },
  createdAt: { type: DataTypes.DATE, field: 'created_at' },
  updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
}, {
  tableName: 'users',
  hooks: {
    beforeCreate: async (user) => {
      user.passwordHash = await bcrypt.hash(user.passwordHash, 10);
    }
  }
});

User.prototype.validatePassword = async function (password) {
  return bcrypt.compare(password, this.passwordHash);
};

module.exports = User;
