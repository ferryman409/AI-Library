const router = require('express').Router();
const ctrl = require('../controllers/school.controller');
const { auth, authorize } = require('../middleware/auth');

router.get('/', auth, ctrl.list);
router.get('/:id', auth, ctrl.getById);
router.post('/', auth, authorize('super_admin'), ctrl.create);
router.put('/:id', auth, authorize('super_admin'), ctrl.update);
router.patch('/:id/status', auth, authorize('super_admin'), ctrl.toggleStatus);

module.exports = router;
