import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Row, Col, Card, Spin, Input, Select, Button, Tag, message } from 'antd';
import { SearchOutlined, BookOutlined, ClockCircleOutlined, TrophyOutlined } from '@ant-design/icons';
import BookCard from '../../shared/components/BookCard';
import AIAssistant from '../../shared/components/AIAssistant';
import api from '../../services/api';
import { useAuth } from '../../store/AuthContext';

export default function Home() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchBooks();
    if (user) fetchStats();
  }, [user]);

  const fetchBooks = async () => {
    try {
      const { data } = await api.get('/books', { params: { limit: 8, sort: 'recent' } });
      setBooks(data.data);
    } finally { setLoading(false); }
  };

  const fetchStats = async () => {
    try {
      const { data } = await api.get('/reading/records');
      const totalBooks = data.length;
      const totalDuration = data.reduce((s, r) => s + (r.totalDuration || 0), 0);
      setStats({ totalBooks, totalDuration });
    } catch { }
  };

  return (
    <div>
      {/* Welcome Section */}
      <Card style={{ marginBottom: 24, background: 'linear-gradient(135deg, #1677ff 0%, #0958d9 100%)', color: '#fff' }}>
        <Row align="middle">
          <Col span={16}>
            <h1 style={{ color: '#fff', margin: 0 }}>Welcome{user ? `, ${user.name}` : ''}!</h1>
            <p style={{ color: 'rgba(255,255,255,0.8)', marginTop: 8, fontSize: 16 }}>
              Explore our digital library. Read, learn, and earn achievements with AI-powered reading assistance.
            </p>
            <Input.Search
              placeholder="Search books by title, author, or keyword..."
              enterButton={<><SearchOutlined /> Search</>}
              size="large"
              onSearch={(v) => navigate(`/browse?search=${v}`)}
              style={{ maxWidth: 500, marginTop: 12 }}
            />
          </Col>
          <Col span={8} style={{ textAlign: 'right' }}>
            {stats && (
              <div>
                <div style={{ fontSize: 40, fontWeight: 'bold' }}>{stats.totalBooks}</div>
                <div>Books Read</div>
                <div style={{ marginTop: 8, fontSize: 24 }}>{Math.round(stats.totalDuration / 3600)}h</div>
                <div>Reading Time</div>
              </div>
            )}
          </Col>
        </Row>
      </Card>

      <Row gutter={24}>
        {/* Main Content */}
        <Col span={16}>
          <Card title="Recently Added Books" extra={<Button type="link" onClick={() => navigate('/browse')}>View All</Button>}>
            {loading ? <Spin /> : (
              <Row gutter={[16, 16]}>
                {books.map(book => (
                  <Col span={6} key={book.id}>
                    <BookCard book={book} onClick={() => navigate(`/books/${book.id}`)} />
                  </Col>
                ))}
              </Row>
            )}
          </Card>

          <Row gutter={16} style={{ marginTop: 16 }}>
            <Col span={12}>
              <Card hoverable onClick={() => navigate('/leaderboard')}>
                <TrophyOutlined style={{ fontSize: 32, color: '#faad14' }} />
                <h3>Leaderboard</h3>
                <p>See top readers and compete with friends</p>
              </Card>
            </Col>
            <Col span={12}>
              <Card hoverable onClick={() => navigate('/achievements')}>
                <BookOutlined style={{ fontSize: 32, color: '#52c41a' }} />
                <h3>Achievements</h3>
                <p>Earn badges and track your reading milestones</p>
              </Card>
            </Col>
          </Row>
        </Col>

        {/* AI Assistant Sidebar */}
        <Col span={8}>
          <AIAssistant />
        </Col>
      </Row>
    </div>
  );
}
