const OpenAI = require('openai');
const config = require('../config');
const { Quiz } = require('../models');

const deepseek = config.deepseekApiKey
  ? new OpenAI({
      apiKey: config.deepseekApiKey,
      baseURL: config.deepseekBaseUrl
    })
  : null;

const model = config.deepseekModel;

const systemPrompt = `You are an AI reading assistant for a school electronic library system.
Your role is to help students understand books, explain vocabulary, answer questions about content, and provide reading recommendations.
Keep responses friendly, age-appropriate, and educational. Support multiple languages (English, Malay, Mandarin, Tamil).`;

exports.chat = async (message, bookId, bookTitle) => {
  if (!deepseek) return 'AI service is not configured. Please set DEEPSEEK_API_KEY in .env.';
  const ctx = bookTitle ? `The student is currently reading "${bookTitle}". ` : '';
  const completion = await deepseek.chat.completions.create({
    model,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: ctx + message }
    ],
    max_tokens: 500,
    temperature: 0.7
  });
  return completion.choices[0].message.content;
};

exports.chatStream = async (message, bookId, bookTitle, res) => {
  if (!deepseek) {
    res.write(`data: ${JSON.stringify({ content: 'AI service not configured. Please set DEEPSEEK_API_KEY.' })}\n\n`);
    res.end();
    return;
  }
  const ctx = bookTitle ? `The student is currently reading "${bookTitle}". ` : '';
  const stream = await deepseek.chat.completions.create({
    model,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: ctx + message }
    ],
    max_tokens: 500,
    temperature: 0.7,
    stream: true
  });
  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content || '';
    if (content) res.write(`data: ${JSON.stringify({ content })}\n\n`);
  }
  res.write('data: [DONE]\n\n');
  res.end();
};

exports.explainText = async (text, language = 'en', audience = 'children') => {
  if (!deepseek) return 'AI service not configured.';
  const completion = await deepseek.chat.completions.create({
    model,
    messages: [
      { role: 'system', content: `Explain text in a simple way suitable for ${audience}. Respond in language code: ${language}.` },
      { role: 'user', content: `Explain this text: "${text}"` }
    ],
    max_tokens: 300,
    temperature: 0.5
  });
  return completion.choices[0].message.content;
};

exports.defineWord = async (word, language = 'en') => {
  if (!deepseek) return 'AI service not configured.';
  const completion = await deepseek.chat.completions.create({
    model,
    messages: [
      { role: 'system', content: `You are a dictionary. For each word, provide: 1) Definition (simple), 2) Detailed Meaning, 3) Usage example. Respond in language code: ${language}.` },
      { role: 'user', content: `Define: ${word}` }
    ],
    max_tokens: 300,
    temperature: 0.3
  });
  return completion.choices[0].message.content;
};

exports.translate = async (text, targetLanguage) => {
  if (!deepseek) return 'AI service not configured.';
  const langMap = { en: 'English', ms: 'Malay', zh: 'Mandarin', ta: 'Tamil' };
  const langName = langMap[targetLanguage] || targetLanguage;
  const completion = await deepseek.chat.completions.create({
    model,
    messages: [
      { role: 'system', content: `You are a translator. Translate to ${langName}.` },
      { role: 'user', content: text }
    ],
    max_tokens: 500,
    temperature: 0.3
  });
  return completion.choices[0].message.content;
};

exports.recommendBooks = async (query, language = 'en') => {
  if (!deepseek) return 'AI service not configured.';
  const completion = await deepseek.chat.completions.create({
    model,
    messages: [
      { role: 'system', content: `You are a children's librarian. Recommend 3-5 books based on the query. Return ONLY a JSON object with a "books" array containing objects with "title", "author", "reason" fields. Language: ${language}.` },
      { role: 'user', content: query }
    ],
    max_tokens: 500,
    temperature: 0.7
  });
  return completion.choices[0].message.content;
};

exports.generateQuiz = async (bookId, bookTitle, bookContent) => {
  if (!deepseek) return { error: 'AI service not configured.' };
  const sample = bookContent?.substring(0, 4000) || `Book titled "${bookTitle}"`;
  const completion = await deepseek.chat.completions.create({
    model,
    messages: [
      { role: 'system', content: 'Generate a 5-question multiple-choice quiz based on the book. Return ONLY a JSON object with a "questions" array: [{"question":"...","options":["A...","B...","C...","D..."],"answer":0}]. The answer field is the index of the correct option (0-3).' },
      { role: 'user', content: `Book: ${bookTitle}. Content excerpt: ${sample}` }
    ],
    max_tokens: 1000,
    temperature: 0.7
  });
  try {
    const raw = completion.choices[0].message.content;
    const cleaned = raw.replace(/^```json\s*/, '').replace(/```$/, '').trim();
    const parsed = JSON.parse(cleaned);
    const questions = parsed.questions || parsed;
    const quiz = await Quiz.create({ bookId, questions });
    return quiz;
  } catch (err) {
    console.error('Quiz parse error:', err);
    const quiz = await Quiz.create({ bookId, questions: [{ question: 'What is the main topic of this book?', options: ['A', 'B', 'C', 'D'], answer: 0 }] });
    return quiz;
  }
};

exports.textToSpeech = async (text, language = 'en') => {
  // DeepSeek does not provide TTS API.
  // Use the Web Speech API on the client side instead.
  return null;
};
