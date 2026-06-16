const router = require('express').Router();
const ctrl = require('../controllers/book.controller');
const { auth, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const bookUpload = upload.fields([{ name: 'file', maxCount: 1 }, { name: 'cover', maxCount: 1 }]);

router.get('/', ctrl.list);
router.get('/categories', ctrl.listCategories);
router.get('/:id', ctrl.getById);
router.post('/', auth, authorize('super_admin'), bookUpload, ctrl.create);
router.put('/:id', auth, authorize('super_admin'), bookUpload, ctrl.update);
router.delete('/:id', auth, authorize('super_admin'), ctrl.remove);
router.post('/categories', auth, authorize('super_admin'), ctrl.createCategory);

module.exports = router;
