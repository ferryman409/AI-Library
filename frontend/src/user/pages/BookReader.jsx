import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, Spin, Slider, Input, message, Space, Drawer, Popover, Select, Tooltip } from 'antd';
import {
  ArrowLeftOutlined, ZoomInOutlined, ZoomOutOutlined, BookOutlined,
  HighlightOutlined, EditOutlined, SearchOutlined, StarOutlined,
  RobotOutlined, SoundOutlined, StarFilled
} from '@ant-design/icons';
import api from '../../services/api';
import { useAuth } from '../../store/AuthContext';
import AIAssistant from '../../shared/components/AIAssistant';

export default function BookReader() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [scale, setScale] = useState(1.2);
  const [favorited, setFavorited] = useState(false);
  const [aiDrawer, setAiDrawer] = useState(false);
  const [selectedText, setSelectedText] = useState('');
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [popoverPos, setPopoverPos] = useState({ x: 0, y: 0 });
  const [aiResult, setAiResult] = useState('');
  const [bookmarks, setBookmarks] = useState([]);
  const [highlights, setHighlights] = useState([]);
  const sessionRef = useRef(null);
  const startTimeRef = useRef(Date.now());

  useEffect(() => {
    fetchBook();
    return () => { if (sessionRef.current) endSession(); };
  }, [id]);

  const fetchBook = async () => {
    try {
      const { data } = await api.get(`/books/${id}`);
      setBook(data);
      setTotalPages(50); // Default for demo
      startSession(data);
      fetchBookmarks();
      fetchHighlights();
    } finally { setLoading(false); }
  };

  const startSession = async (bookData) => {
    try {
      const { data } = await api.post('/reading/sessions', { bookId: Number(id), currentPage: 1, totalPages: 50 });
      sessionRef.current = data;
      startTimeRef.current = Date.now();
    } catch { }
  };

  const endSession = async () => {
    if (!sessionRef.current) return;
    try {
      const duration = Math.round((Date.now() - startTimeRef.current) / 1000);
      await api.put('/reading/sessions', { sessionId: sessionRef.current.id, currentPage: page, durationSeconds: duration });
    } catch { }
  };

  const handlePageChange = (newPage) => {
    const p = Math.max(1, Math.min(totalPages, newPage));
    setPage(p);
    endSession();
    startSession(book);
  };

  const fetchBookmarks = async () => {
    try {
      const { data } = await api.get(`/reading/bookmarks/${id}`);
      setBookmarks(data);
    } catch { }
  };

  const addBookmark = async () => {
    try {
      await api.post('/reading/bookmarks', { bookId: Number(id), page, label: `Page ${page}` });
      message.success('Bookmark added');
      fetchBookmarks();
    } catch { message.error('Failed to add bookmark'); }
  };

  const fetchHighlights = async () => {
    try {
      const { data } = await api.get(`/reading/highlights/${id}`);
      setHighlights(data);
    } catch { }
  };

  const addHighlight = async (color = '#FFEB3B') => {
    if (!selectedText) return;
    try {
      await api.post('/reading/highlights', { bookId: Number(id), text: selectedText, color, page });
      message.success('Highlight added');
      setSelectedText('');
      setPopoverOpen(false);
      fetchHighlights();
    } catch { message.error('Failed to add highlight'); }
  };

  const addNote = async () => {
    const note = prompt('Enter your note:');
    if (!note) return;
    try {
      await api.post('/reading/notes', { bookId: Number(id), content: note, page });
      message.success('Note added');
    } catch { message.error('Failed to add note'); }
  };

  const handleTextSelect = () => {
    const selection = window.getSelection();
    const text = selection?.toString().trim();
    if (text && text.length > 0) {
      setSelectedText(text);
      setPopoverPos({ x: 400, y: 300 });
      setPopoverOpen(true);
    }
  };

  const toggleFavorite = async () => {
    const { data } = await api.post('/reading/favorites', { bookId: Number(id) });
    setFavorited(data.favorited);
    message.success(data.favorited ? 'Added to favorites' : 'Removed from favorites');
  };

  const askAI = async (mode) => {
    setAiDrawer(true);
    setAiResult('Loading...');
    try {
      let res;
      if (mode === 'explain') {
        res = await api.post('/ai/explain', { text: selectedText, language: book?.language || 'en', audience: 'children' });
      } else if (mode === 'define') {
        res = await api.post('/ai/define', { word: selectedText, language: book?.language || 'en' });
      } else if (mode === 'tts') {
        if ('speechSynthesis' in window) {
          const utterance = new SpeechSynthesisUtterance(selectedText);
          const langMap = { en: 'en-US', ms: 'ms-MY', zh: 'zh-CN', ta: 'ta-IN' };
          utterance.lang = langMap[book?.language] || 'en-US';
          window.speechSynthesis.speak(utterance);
          setAiResult('Playing audio via browser...');
        } else {
          setAiResult('Text-to-speech not supported in this browser.');
        }
        return;
      }
      setAiResult(res.data.reply || 'No response');
    } catch { setAiResult('AI service unavailable'); }
  };

  const completeBook = async () => {
    try {
      const { data } = await api.post('/reading/complete', { bookId: Number(id) });
      if (data.canEarnPoints) {
        message.info('Book completed! Take the quiz to earn points.');
        navigate(`/books/${id}`);
      } else {
        message.success('Book marked as completed!');
      }
    } catch { }
  };

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />;
  if (!book) return <div>Book not found</div>;

  return (
    <div style={{ height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column', background: '#2c2c2c', borderRadius: 8, overflow: 'hidden' }}>
      {/* Toolbar */}
      <div style={{ background: '#3c3c3c', padding: '8px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <Space>
          <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate(`/books/${id}`)} style={{ color: '#fff' }}>Back</Button>
          <span style={{ color: '#fff' }}>{book.title}</span>
        </Space>
        <Space>
          <Tooltip title="Add Bookmark"><Button type="text" icon={<BookOutlined />} onClick={addBookmark} style={{ color: '#fff' }} /></Tooltip>
          <Tooltip title="Add Note"><Button type="text" icon={<EditOutlined />} onClick={addNote} style={{ color: '#fff' }} /></Tooltip>
          <Tooltip title="AI Assistant"><Button type="text" icon={<RobotOutlined />} onClick={() => setAiDrawer(true)} style={{ color: '#fff' }} /></Tooltip>
          <Tooltip title="Favorite"><Button type="text" icon={favorited ? <StarFilled style={{ color: '#faad14' }} /> : <StarOutlined />} onClick={toggleFavorite} style={{ color: favorited ? '#faad14' : '#fff' }} /></Tooltip>
          <Tooltip title="Complete Book"><Button size="small" onClick={completeBook} style={{ color: '#fff' }}>Complete</Button></Tooltip>
          <ZoomOutOutlined style={{ color: '#fff' }} />
          <Slider min={0.5} max={2.5} step={0.1} value={scale} onChange={setScale} style={{ width: 100 }} />
          <ZoomInOutlined style={{ color: '#fff' }} />
        </Space>
      </div>

      {/* Reader Area */}
      <div style={{ flex: 1, overflow: 'auto', display: 'flex', justifyContent: 'center', background: '#404040' }}
        onMouseUp={handleTextSelect}>
        <div style={{
          width: `${60 * scale}%`, background: '#fff', padding: '40px 60px', margin: '20px 0',
          minHeight: '800px', boxShadow: '0 4px 20px rgba(0,0,0,0.3)', borderRadius: 4, fontSize: `${16 * scale}px`
        }}>
          <h2>{book.title}</h2>
          <p style={{ color: '#666' }}>By {book.author}</p>
          <hr />
          <p style={{ marginTop: 24 }}>
            This is the electronic book content. In the full version, the actual book content will be displayed here,
            supporting both PDF and EPUB formats with full-text search capability.
          </p>
          <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
            Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.</p>
          <p>Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.
            Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.</p>
          <p>Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium,
            totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.</p>

          {/* Highlights display */}
          {highlights.filter(h => h.page === page).map(h => (
            <div key={h.id} style={{ position: 'absolute', background: h.color || '#FFEB3B', opacity: 0.3, pointerEvents: 'none' }} />
          ))}

          {/* Bookmark indicators */}
          {bookmarks.map(bm => (
            <div key={bm.id} style={{ position: 'absolute', right: 10, top: bm.page * 20, color: '#1677ff' }}>
              <BookOutlined /> Page {bm.page}
            </div>
          ))}
        </div>
      </div>

      {/* Page Navigation */}
      <div style={{ background: '#3c3c3c', padding: '8px 16px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16 }}>
        <Button size="small" disabled={page <= 1} onClick={() => handlePageChange(page - 1)}>Previous</Button>
        <span style={{ color: '#fff' }}>Page {page} of {totalPages}</span>
        <Input size="small" style={{ width: 60 }} placeholder="Go to"
          onPressEnter={(e) => handlePageChange(Number(e.target.value))} />
        <Button size="small" disabled={page >= totalPages} onClick={() => handlePageChange(page + 1)}>Next</Button>
      </div>

      {/* Text selection popover */}
      {popoverOpen && selectedText && (
        <div style={{ position: 'fixed', top: popoverPos.y, left: popoverPos.x, background: '#fff', padding: 8, borderRadius: 8, boxShadow: '0 4px 12px rgba(0,0,0,0.2)', zIndex: 1000 }}>
          <Space>
            <Button size="small" icon={<HighlightOutlined />} onClick={() => addHighlight('#FFEB3B')}>Highlight</Button>
            <Button size="small" icon={<RobotOutlined />} onClick={() => askAI('explain')}>Explain</Button>
            <Button size="small" icon={<SoundOutlined />} onClick={() => askAI('tts')}>Read Aloud</Button>
            <Button size="small" onClick={() => setPopoverOpen(false)}>Close</Button>
          </Space>
        </div>
      )}

      {/* AI Drawer */}
      <Drawer title="AI Assistant" open={aiDrawer} onClose={() => setAiDrawer(false)} width={400}>
        <AIAssistant embedded bookId={id} bookTitle={book.title} bookLanguage={book.language} />
      </Drawer>
    </div>
  );
}
