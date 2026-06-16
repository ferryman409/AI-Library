const router = require('express').Router();
const ctrl = require('../controllers/ai.controller');
const { auth } = require('../middleware/auth');

router.post('/chat', auth, ctrl.chat);
router.post('/chat/stream', auth, ctrl.chatStream);
router.post('/explain', auth, ctrl.explain);
router.post('/define', auth, ctrl.define);
router.post('/translate', auth, ctrl.translate);
router.post('/recommend', auth, ctrl.recommend);
router.post('/generate-quiz', auth, ctrl.generateQuiz);
router.post('/tts', auth, ctrl.tts);

module.exports = router;
