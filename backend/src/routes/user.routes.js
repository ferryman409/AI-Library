const router = require('express').Router();
const ctrl = require('../controllers/user.controller');
const { auth, authorize } = require('../middleware/auth');

router.get('/', auth, authorize('super_admin', 'school_admin'), ctrl.list);
router.get('/:id', auth, ctrl.getById);
router.post('/', auth, authorize('super_admin'), ctrl.create);
router.put('/:id', auth, ctrl.update);
router.patch('/:id/status', auth, authorize('super_admin'), ctrl.toggleStatus);
router.get('/:id/reading-records', auth, ctrl.getReadingRecords);

module.exports = router;
