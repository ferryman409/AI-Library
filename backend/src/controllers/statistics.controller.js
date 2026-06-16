const { User, School, ReadingSession, ReadingRecord, Book, BookCategory } = require('../models');
const { Op, fn, col, literal } = require('sequelize');
const exportService = require('../services/export.service');

exports.readingStats = async (req, res) => {
  try {
    const { state, city, schoolId, startDate, endDate, groupBy = 'day' } = req.query;
    const where = {};
    if (startDate || endDate) {
      where.startTime = {};
      if (startDate) where.startTime[Op.gte] = new Date(startDate);
      if (endDate) where.startTime[Op.lte] = new Date(endDate);
    }
    const userWhere = {};
    if (schoolId) userWhere.schoolId = schoolId;
    else if (city) userWhere.schoolId = { [Op.in]: literal(`(SELECT id FROM schools WHERE city = '${city}')`) };
    else if (state) userWhere.schoolId = { [Op.in]: literal(`(SELECT id FROM schools WHERE state = '${state}')`) };

    const groupFormat = groupBy === 'year' ? '%Y' : groupBy === 'month' ? '%Y-%m' : groupBy === 'week' ? '%Y-%u' : '%Y-%m-%d';
    const sessions = await ReadingSession.findAll({
      include: [{ model: User, where: Object.keys(userWhere).length ? userWhere : undefined, attributes: [] }],
      where,
      attributes: [
        [fn('DATE_FORMAT', col('start_time'), groupFormat), 'period'],
        [fn('COUNT', col('id')), 'sessionCount'],
        [fn('SUM', col('duration_seconds')), 'totalDuration'],
        [fn('COUNT', literal('DISTINCT user_id')), 'activeUsers']
      ],
      group: [fn('DATE_FORMAT', col('start_time'), groupFormat)],
      order: [[fn('DATE_FORMAT', col('start_time'), groupFormat), 'ASC']]
    });
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.exportReport = async (req, res) => {
  try {
    const { userIds, startDate, endDate } = req.body;
    const where = { userId: { [Op.in]: userIds } };
    if (startDate || endDate) {
      where.updatedAt = {};
      if (startDate) where.updatedAt[Op.gte] = new Date(startDate);
      if (endDate) where.updatedAt[Op.lte] = new Date(endDate);
    }
    const records = await ReadingRecord.findAll({
      where,
      include: [
        { model: User, attributes: ['id', 'name', 'email'] },
        { model: Book, attributes: ['id', 'title', 'author'] }
      ],
      order: [['updatedAt', 'DESC']]
    });
    const csv = exportService.readingReportToCSV(records);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=reading_report_${Date.now()}.csv`);
    res.send(csv);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
