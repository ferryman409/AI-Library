import { useState, useRef, useEffect } from 'react';
import { Card, Input, Button, Spin, Space, message, Tag, Divider } from 'antd';
import { RobotOutlined, SendOutlined, AudioOutlined, SoundOutlined } from '@ant-design/icons';
import api from '../../services/api';
import { useAuth } from '../../store/AuthContext';

export default function AIAssistant({ embedded = false, bookId, bookTitle, bookLanguage = 'en' }) {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: embedded
      ? `Hi! I'm your AI reading assistant. Ask me anything about "${bookTitle || 'this book'}".`
      : "Hi! I'm your AI library assistant. Ask me about books, get recommendations, or help with reading." }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [recording, setRecording] = useState(false);
  const { user } = useAuth();
  const messagesEndRef = useRef(null);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const sendMessage = async (text = input) => {
    if (!text.trim()) return;
    if (!user) { message.info('Please login to use AI assistant'); return; }

    const userMsg = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const { data } = await api.post('/ai/chat', { message: text, bookId, bookTitle });
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, AI service is currently unavailable.' }]);
    } finally {
      setLoading(false);
    }
  };

  const startVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      message.info('Voice input is not supported in this browser');
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = bookLanguage || 'en';
    recognition.interimResults = false;
    setRecording(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      setRecording(false);
      sendMessage(transcript);
    };
    recognition.onerror = () => { setRecording(false); message.error('Voice recognition failed'); };
    recognition.onend = () => setRecording(false);
    recognition.start();
  };

  const quickActions = [
    { label: 'What is this book about?', query: `What is "${bookTitle}" about?` },
    { label: 'Recommended books', query: 'Can you recommend some interesting books for students?' },
    { label: 'Help me understand', query: 'Help me understand what I am reading' },
  ];

  return (
    <Card
      title={<span><RobotOutlined style={{ marginRight: 8 }} />AI Reading Assistant</span>}
      style={embedded ? {} : { position: 'sticky', top: 24 }}
      bodyStyle={{ padding: embedded ? 0 : undefined }}
    >
      <div style={{ height: embedded ? 'calc(100vh - 200px)' : 400, display: 'flex', flexDirection: 'column' }}>
        {/* Messages */}
        <div style={{ flex: 1, overflow: 'auto', padding: embedded ? 12 : 0, marginBottom: 12 }}>
          {messages.map((msg, i) => (
            <div key={i} style={{
              marginBottom: 12, padding: '8px 12px', borderRadius: 8,
              background: msg.role === 'user' ? '#e6f4ff' : '#f5f5f5',
              maxWidth: '90%', marginLeft: msg.role === 'user' ? 'auto' : 0
            }}>
              <strong style={{ fontSize: 12, color: '#666' }}>{msg.role === 'user' ? 'You' : 'AI'}</strong>
              <p style={{ margin: '4px 0 0 0', whiteSpace: 'pre-wrap' }}>{msg.content}</p>
            </div>
          ))}
          {loading && <Spin size="small" style={{ display: 'block', margin: 8 }} />}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Actions */}
        {embedded && (
          <div style={{ marginBottom: 8 }}>
            {quickActions.map((action, i) => (
              <Tag key={i} color="blue" style={{ cursor: 'pointer', marginBottom: 4 }}
                onClick={() => sendMessage(action.query)}>{action.label}</Tag>
            ))}
          </div>
        )}

        {/* Input */}
        <Space.Compact style={{ width: '100%' }}>
          <Button icon={<AudioOutlined />} onClick={startVoiceInput}
            type={recording ? 'primary' : 'default'} danger={recording}>
            {recording ? 'Listening...' : ''}
          </Button>
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={embedded ? `Ask about "${bookTitle || 'this book'}"...` : 'Ask me anything about reading...'}
            onPressEnter={() => sendMessage()}
          />
          <Button type="primary" icon={<SendOutlined />} onClick={() => sendMessage()} loading={loading} />
        </Space.Compact>
      </div>
    </Card>
  );
}
