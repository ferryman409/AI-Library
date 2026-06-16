const { User, School, ReadingRecord, QuizResult, Book } = require('../models');
const { Op, fn, col, literal } = require('sequelize');

exports.list = async (req, res) => {
  try {
    const { type = 'points', period = 'all', region, regionType = 'school', page = 1, limit = 50 } = req.query;
    const where = {};
    if (period === 'month') {
      const start = new Date();
      start.setDate(1); start.setHours(0, 0, 0, 0);
      where.createdAt = { [Op.gte]: start };
    } else if (period === 'year') {
      const start = new Date();
      start.setMonth(0); start.setDate(1); start.setHours(0, 0, 0, 0);
      where.createdAt = { [Op.gte]: start };
    }

    // Get users with reading stats
    const userWhere = { role: 'student', status: 'active' };
    let include = [{ model: School }];
    if (region && regionType) {
      if (regionType === 'school') include[0].where = { id: region };
      else if (regionType === 'city') include[0].where = { city: region };
      else if (regionType === 'state') include[0].where = { state: region };
    }

    const users = await User.findAll({
      where: userWhere,
      include,
      attributes: ['id', 'name', 'schoolId']
    });

    const leaderboard = [];
    for (const user of users) {
      const readingCount = await ReadingRecord.count({
        where: { userId: user.id, ...(where.createdAt ? { updatedAt: where.createdAt } : {}) }
      });
      const totalDuration = await ReadingRecord.sum('total_duration', {
        where: { userId: user.id, ...(where.createdAt ? { updatedAt: where.createdAt } : {}) }
      }) || 0;
      const totalPoints = await QuizResult.sum('points_earned', {
        where: { userId: user.id, ...(where.createdAt ? { createdAt: where.createdAt } : {}) }
      }) || 0;

      leaderboard.push({
        userId: user.id,
        name: user.name,
        schoolName: user.School?.name,
        readingCount,
        totalDuration,
        totalPoints
      });
    }

    // Sort: points desc, then readingCount desc for ties
    const sorted = leaderboard.sort((a, b) => {
      if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
      return b.readingCount - a.readingCount;
    });

    const paged = sorted.slice((page - 1) * limit, page * limit);
    const ranked = paged.map((item, idx) => ({ rank: (page - 1) * limit + idx + 1, ...item }));

    res.json({ total: sorted.length, page: Number(page), limit: Number(limit), data: ranked });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
