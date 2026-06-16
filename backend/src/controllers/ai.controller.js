const aiService = require('../services/ai.service');

exports.chat = async (req, res) => {
  try {
    const { message, bookId, bookTitle } = req.body;
    const reply = await aiService.chat(message, bookId, bookTitle);
    res.json({ reply });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.chatStream = async (req, res) => {
  try {
    const { message, bookId, bookTitle } = req.body;
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    await aiService.chatStream(message, bookId, bookTitle, res);
  } catch (err) {
    res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
    res.end();
  }
};

exports.explain = async (req, res) => {
  try {
    const { text, language, audience } = req.body;
    const reply = await aiService.explainText(text, language, audience);
    res.json({ reply });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.define = async (req, res) => {
  try {
    const { word, language } = req.body;
    const reply = await aiService.defineWord(word, language);
    res.json({ reply });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.translate = async (req, res) => {
  try {
    const { text, targetLanguage } = req.body;
    const reply = await aiService.translate(text, targetLanguage);
    res.json({ reply });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.recommend = async (req, res) => {
  try {
    const { query, language } = req.body;
    const reply = await aiService.recommendBooks(query, language);
    res.json({ reply });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.generateQuiz = async (req, res) => {
  try {
    const { bookId, bookTitle, bookContent } = req.body;
    const quiz = await aiService.generateQuiz(bookId, bookTitle, bookContent);
    res.json(quiz);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.tts = async (req, res) => {
  // DeepSeek does not provide TTS API. Use browser Web Speech API on the client side.
  res.status(501).json({ message: 'TTS not available with DeepSeek. Please use the browser Web Speech API.' });
};
