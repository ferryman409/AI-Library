import { Card, Tag } from 'antd';
import { BookOutlined } from '@ant-design/icons';

export default function BookCard({ book, onClick }) {
  return (
    <Card
      hoverable
      onClick={onClick}
      cover={book.coverPath ? (
        <img alt={book.title} src={book.coverPath} style={{ height: 200, objectFit: 'cover' }} />
      ) : (
        <div style={{ height: 200, background: '#f0f2f5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <BookOutlined style={{ fontSize: 48, color: '#bfbfbf' }} />
        </div>
      )}
      bodyStyle={{ padding: 12 }}
    >
      <Card.Meta
        title={<span style={{ fontSize: 14, lineHeight: '20px' }}>{book.title}</span>}
        description={
          <div>
            <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>{book.author || 'Unknown'}</div>
            <Tag color="blue" style={{ fontSize: 11 }}>{book.language}</Tag>
            <Tag style={{ fontSize: 11 }}>{book.format?.toUpperCase()}</Tag>
          </div>
        }
      />
    </Card>
  );
}
