const router = require('express').Router();
const ctrl = require('../controllers/dashboard.controller');
const { auth, authorize } = require('../middleware/auth');

router.get('/super-admin', auth, authorize('super_admin'), ctrl.superAdmin);
router.get('/super-admin/details', auth, authorize('super_admin'), ctrl.superAdminDetails);
router.get('/school-admin', auth, authorize('super_admin', 'school_admin'), ctrl.schoolAdmin);

module.exports = router;
