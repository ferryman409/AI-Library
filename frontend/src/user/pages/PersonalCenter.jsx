import { useState, useEffect } from 'react';
import { Card, Avatar, Descriptions, Table, Statistic, Row, Col, Tag, Tabs, DatePicker, Button, message, List } from 'antd';
import { UserOutlined, BookOutlined, ClockCircleOutlined, StarOutlined, EditOutlined, HighlightOutlined } from '@ant-design/icons';
import api from '../../services/api';
import { useAuth } from '../../store/AuthContext';

export default function PersonalCenter() {
  const { user } = useAuth();
  const [readingRecords, setReadingRecords] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [highlights, setHighlights] = useState([]);
  const [notes, setNotes] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) fetchAll();
  }, [user]);

  const fetchAll = async () => {
    try {
      const [records, favs, hls, nts, ach] = await Promise.all([
        api.get('/reading/records'),
        api.get('/reading/favorites'),
        api.get('/reading/highlights'),
        api.get('/reading/notes'),
        api.get(`/achievements/users/${user.id}`)
      ]);
      setReadingRecords(records.data);
      setFavorites(favs.data);
      setHighlights(hls.data);
      setNotes(nts.data);
      setAchievements(ach.data);
    } catch { } finally { setLoading(false); }
  };

  const totalBooks = readingRecords.length;
  const totalDuration = readingRecords.reduce((s, r) => s + (r.totalDuration || 0), 0);
  const completedBooks = readingRecords.filter(r => r.status === 'completed').length;

  const tabItems = [
    {
      key: 'overview', label: 'Reading Overview', children: (
        <div>
          <Row gutter={16}>
            <Col span={8}><Card><Statistic title="Books Read" value={totalBooks} prefix={<BookOutlined />} /></Card></Col>
            <Col span={8}><Card><Statistic title="Completed" value={completedBooks} prefix={<StarOutlined />} /></Card></Col>
            <Col span={8}><Card><Statistic title="Reading Time" value={Math.round(totalDuration / 3600) + 'h'} prefix={<ClockCircleOutlined />} /></Card></Col>
          </Row>
          <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
            <Col span={12}>
              <Card title="Recent Reading"><Table rowKey="id" dataSource={readingRecords.slice(0, 10)} size="small" pagination={false} columns={[
                { title: 'Book', render: (_, r) => r.Book?.title }, { title: 'Progress', dataIndex: 'progressPercent', render: v => v + '%' },
                { title: 'Status', dataIndex: 'status', render: v => <Tag color={v === 'completed' ? 'green' : 'blue'}>{v}</Tag> }
              ]} /></Card>
            </Col>
            <Col span={12}>
              <Card title="My Achievements">
                {achievements.length === 0 ? <p style={{ color: '#999' }}>No achievements yet. Keep reading!</p> :
                  achievements.map(ua => (
                    <Tag key={ua.id} color="gold" style={{ margin: 4 }}>{ua.Achievement?.name}</Tag>
                  ))}
              </Card>
            </Col>
          </Row>
        </div>
      )
    },
    {
      key: 'history', label: 'Reading History', children: (
        <Table rowKey="id" dataSource={readingRecords} columns={[
          { title: 'Book', render: (_, r) => r.Book?.title },
          { title: 'Author', render: (_, r) => r.Book?.author },
          { title: 'Duration', render: (_, r) => Math.round((r.totalDuration || 0) / 60) + ' min' },
          { title: 'Progress', dataIndex: 'progressPercent', render: v => v + '%' },
          { title: 'Status', dataIndex: 'status', render: v => <Tag color={v === 'completed' ? 'green' : 'blue'}>{v}</Tag> },
          { title: 'Last Read', render: (_, r) => new Date(r.updatedAt).toLocaleDateString() }
        ]} />
      )
    },
    {
      key: 'favorites', label: 'Favorites', children: (
        <Row gutter={[16, 16]}>
          {favorites.map(f => (
            <Col span={6} key={f.id}>
              <Card hoverable cover={f.Book?.coverPath ? <img alt={f.Book?.title} src={f.Book.coverPath} style={{ height: 200, objectFit: 'cover' }} /> : null}>
                <Card.Meta title={f.Book?.title} description={f.Book?.author} />
              </Card>
            </Col>
          ))}
        </Row>
      )
    },
    {
      key: 'annotations', label: 'Notes & Highlights', children: (
        <Tabs items={[
          { key: 'highlights', label: 'Highlights', children: (
            <List dataSource={highlights} renderItem={h => (
              <List.Item><div><div style={{ background: h.color || '#FFEB3B', padding: '4px 8px', borderRadius: 4, marginBottom: 4 }}>{h.text}</div>
                <small style={{ color: '#999' }}>Book ID: {h.bookId}, Page: {h.page}</small></div></List.Item>
            )} />
          )},
          { key: 'notes', label: 'Notes', children: (
            <List dataSource={notes} renderItem={n => (
              <List.Item><div><p>{n.content}</p><small style={{ color: '#999' }}>Book ID: {n.bookId}, Page: {n.page}</small></div></List.Item>
            )} />
          )}
        ]} />
      )
    }
  ];

  return (
    <div>
      <Card>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginBottom: 24 }}>
          <Avatar size={80} icon={<UserOutlined />} />
          <div>
            <h2>{user?.name}</h2>
            <p>{user?.email} | School: {user?.School?.name || '-'}</p>
          </div>
        </div>
        <Descriptions column={3}>
          <Descriptions.Item label="Phone">{user?.phone || '-'}</Descriptions.Item>
          <Descriptions.Item label="Language">{user?.languagePref || 'en'}</Descriptions.Item>
          <Descriptions.Item label="Member Since">{new Date(user?.createdAt).toLocaleDateString()}</Descriptions.Item>
        </Descriptions>
      </Card>
      <Card style={{ marginTop: 16 }}>
        <Tabs items={tabItems} />
      </Card>
    </div>
  );
}
