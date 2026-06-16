const { User, School, Book, ReadingSession, ReadingRecord } = require('../models');
const { Op, fn, col, literal } = require('sequelize');

exports.superAdmin = async (req, res) => {
  try {
    const studentCount = await User.count({ where: { role: 'student' } });
    const schoolCount = await School.count({ where: { status: 'active' } });
    const bookCount = await Book.count();
    const adminCount = await User.count({ where: { role: 'school_admin' } });
    const totalBooks = await Book.count();
    const booksWithCopyright = await Book.count({ where: { copyrightInfo: { [Op.ne]: null } } });
    const complianceRate = totalBooks > 0 ? Math.round((booksWithCopyright / totalBooks) * 100) : 0;

    const sessionCount = await ReadingSession.count();
    const activeUsers = await ReadingSession.count({ distinct: true, col: 'user_id' });
    const totalReadingSeconds = await ReadingSession.sum('duration_seconds') || 0;
    const booksWithRecords = await ReadingRecord.count({ distinct: true, col: 'book_id' });
    const readingRate = totalBooks > 0 ? Math.round((booksWithRecords / totalBooks) * 100) : 0;

    // 60-day reading trend
    const sixtyDaysAgo = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000);
    const sessions = await ReadingSession.findAll({
      where: { startTime: { [Op.gte]: sixtyDaysAgo } },
      attributes: [
        [fn('DATE', col('start_time')), 'date'],
        [fn('COUNT', col('id')), 'count'],
        [fn('SUM', col('duration_seconds')), 'duration']
      ],
      group: [fn('DATE', col('start_time'))],
      order: [[fn('DATE', col('start_time')), 'ASC']]
    });

    // School reading comparison
    const schools = await School.findAll({
      include: [{
        model: User,
        include: [{
          model: ReadingSession,
          attributes: [],
          required: false
        }],
        required: false
      }],
      attributes: {
        include: [
          [fn('COUNT', literal('DISTINCT `Users`.`ReadingSessions`.`id`')), 'sessionCount']
        ]
      },
      group: ['School.id']
    });

    // Category reading breakdown
    const categoryStats = await Book.sequelize.query(`
      SELECT bc.name, COUNT(DISTINCT rr.book_id) as bookCount, COALESCE(SUM(rr.total_duration), 0) as totalDuration
      FROM book_categories bc
      LEFT JOIN books b ON b.category_id = bc.id
      LEFT JOIN reading_records rr ON rr.book_id = b.id
      GROUP BY bc.id, bc.name
      ORDER BY bookCount DESC
    `, { type: Book.sequelize.QueryTypes.SELECT });

    res.json({
      cards: { studentCount, schoolCount, bookCount, adminCount, complianceRate },
      metrics: { sessionCount, activeUsers, totalReadingSeconds, readingRate },
      readingTrend: sessions,
      schoolComparison: schools,
      categoryBreakdown: categoryStats
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.superAdminDetails = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const where = {};
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt[Op.gte] = new Date(startDate);
      if (endDate) where.createdAt[Op.lte] = new Date(endDate);
    }
    const schools = await School.findAll({
      include: [{
        model: User,
        attributes: [],
        required: false
      }],
      attributes: [
        'id', 'name',
        [fn('COUNT', col('Users.id')), 'studentCount'],
        [fn('SUM', literal("CASE WHEN Users.status = 'active' THEN 1 ELSE 0 END")), 'registeredCount']
      ],
      group: ['School.id']
    });
    const data = schools.map(s => {
      const json = s.toJSON();
      json.registrationRate = json.studentCount > 0 ? Math.round((json.registeredCount / json.studentCount) * 100) : 0;
      return json;
    });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.schoolAdmin = async (req, res) => {
  try {
    const schoolId = req.user.schoolId;
    if (!schoolId) return res.status(403).json({ message: 'Not associated with any school' });

    const studentCount = await User.count({ where: { schoolId, role: 'student' } });
    const activeStudents = await User.count({ where: { schoolId, role: 'student', status: 'active' } });
    const regRate = studentCount > 0 ? Math.round((activeStudents / studentCount) * 100) : 0;

    const sessions = await ReadingSession.findAll({
      include: [{ model: User, where: { schoolId }, attributes: [] }],
      attributes: [
        [fn('COUNT', col('id')), 'count'],
        [fn('SUM', col('duration_seconds')), 'totalDuration']
      ],
      raw: true
    });

    const schoolBooks = await Book.count(); // admin sees all active books
    const readBooks = await ReadingRecord.count({
      include: [{ model: User, where: { schoolId }, attributes: [] }],
      distinct: true, col: 'book_id'
    });
    const readingRate = schoolBooks > 0 ? Math.round((readBooks / schoolBooks) * 100) : 0;

    res.json({
      studentCount,
      registrationRate: regRate,
      totalReadingDuration: sessions[0]?.totalDuration || 0,
      sessionCount: sessions[0]?.count || 0,
      readingRate
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
