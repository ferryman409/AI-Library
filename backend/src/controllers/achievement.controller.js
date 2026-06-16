const { Achievement, UserAchievement } = require('../models');

exports.list = async (req, res) => {
  try {
    const achievements = await Achievement.findAll();
    res.json(achievements);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getUserAchievements = async (req, res) => {
  try {
    const ua = await UserAchievement.findAll({
      where: { userId: req.params.id },
      include: [Achievement],
      order: [['earnedAt', 'DESC']]
    });
    res.json(ua);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
