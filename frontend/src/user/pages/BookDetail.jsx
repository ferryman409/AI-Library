import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Descriptions, Button, Spin, Tag, message, Row, Col } from 'antd';
import { ReadOutlined, HeartOutlined, HeartFilled } from '@ant-design/icons';
import api from '../../services/api';
import { useAuth } from '../../store/AuthContext';

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [favorited, setFavorited] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchBook();
    if (user) checkFavorite();
  }, [id]);

  const fetchBook = async () => {
    try {
      const { data } = await api.get(`/books/${id}`);
      setBook(data);
    } finally { setLoading(false); }
  };

  const checkFavorite = async () => {
    try {
      const { data } = await api.get('/reading/favorites');
      setFavorited(data.some(f => f.bookId === Number(id)));
    } catch { }
  };

  const toggleFavorite = async () => {
    if (!user) { message.info('Please login first'); return; }
    const { data } = await api.post('/reading/favorites', { bookId: Number(id) });
    setFavorited(data.favorited);
    message.success(data.favorited ? 'Added to favorites' : 'Removed from favorites');
  };

  const startReading = () => {
    if (!user) { message.info('Please login first'); return; }
    navigate(`/read/${id}`);
  };

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />;
  if (!book) return <div>Book not found</div>;

  return (
    <Row gutter={24}>
      <Col span={8}>
        <Card cover={book.coverPath ? <img alt={book.title} src={book.coverPath} style={{ height: 350, objectFit: 'cover' }} /> : null}>
          <Card.Meta title={book.title} description={book.author} />
          <div style={{ marginTop: 16 }}>
            <Tag>{book.format?.toUpperCase()}</Tag>
            <Tag color="blue">{book.language}</Tag>
            <Tag>{book.BookCategory?.name}</Tag>
          </div>
          <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
            <Button type="primary" icon={<ReadOutlined />} size="large" block onClick={startReading}>Read Now</Button>
            <Button icon={favorited ? <HeartFilled style={{ color: '#ff4d4f' }} /> : <HeartOutlined />}
              size="large" onClick={toggleFavorite} />
          </div>
        </Card>
      </Col>
      <Col span={16}>
        <Card title="Book Details">
          <Descriptions column={2}>
            <Descriptions.Item label="Title">{book.title}</Descriptions.Item>
            <Descriptions.Item label="Author">{book.author}</Descriptions.Item>
            <Descriptions.Item label="ISBN">{book.isbn || '-'}</Descriptions.Item>
            <Descriptions.Item label="Publisher">{book.publisher || '-'}</Descriptions.Item>
            <Descriptions.Item label="Category">{book.BookCategory?.name || '-'}</Descriptions.Item>
            <Descriptions.Item label="Language">{book.language}</Descriptions.Item>
            <Descriptions.Item label="Format">{book.format?.toUpperCase()}</Descriptions.Item>
            <Descriptions.Item label="Published">{book.publishDate}</Descriptions.Item>
          </Descriptions>
        </Card>
        <Card title="Description" style={{ marginTop: 16 }}>
          <p>{book.description || 'No description available.'}</p>
        </Card>
        {book.copyrightInfo && (
          <Card title="Copyright Information" style={{ marginTop: 16 }}>
            <p style={{ color: '#666', fontSize: 13 }}>{book.copyrightInfo}</p>
          </Card>
        )}
      </Col>
    </Row>
  );
}
