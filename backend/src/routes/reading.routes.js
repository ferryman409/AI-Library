const router = require('express').Router();
const ctrl = require('../controllers/reading.controller');
const { auth } = require('../middleware/auth');

router.post('/sessions', auth, ctrl.startSession);
router.put('/sessions', auth, ctrl.endSession);
router.get('/records', auth, ctrl.getRecords);
router.get('/records/:userId', auth, ctrl.getUserRecords);
router.post('/bookmarks', auth, ctrl.createBookmark);
router.get('/bookmarks/:bookId', auth, ctrl.getBookmarks);
router.delete('/bookmarks/:id', auth, ctrl.deleteBookmark);
router.post('/highlights', auth, ctrl.createHighlight);
router.get('/highlights', auth, ctrl.getHighlights);
router.get('/highlights/:bookId', auth, ctrl.getHighlights);
router.post('/notes', auth, ctrl.createNote);
router.get('/notes', auth, ctrl.getNotes);
router.get('/notes/:bookId', auth, ctrl.getNotes);
router.post('/favorites', auth, ctrl.toggleFavorite);
router.get('/favorites', auth, ctrl.getFavorites);
router.post('/complete', auth, ctrl.completeBook);

module.exports = router;
