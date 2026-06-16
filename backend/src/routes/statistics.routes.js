const router = require('express').Router();
const ctrl = require('../controllers/statistics.controller');
const { auth, authorize } = require('../middleware/auth');

router.get('/reading', auth, ctrl.readingStats);
router.post('/export', auth, authorize('super_admin', 'school_admin'), ctrl.exportReport);

module.exports = router;
