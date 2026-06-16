const router = require('express').Router();
const ctrl = require('../controllers/achievement.controller');
const { auth } = require('../middleware/auth');

router.get('/', auth, ctrl.list);
router.get('/users/:id', auth, ctrl.getUserAchievements);

module.exports = router;
