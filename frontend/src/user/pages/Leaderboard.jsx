import { useState, useEffect } from 'react';
import { Table, Select, Card, Row, Col, Tabs } from 'antd';
import { TrophyOutlined } from '@ant-design/icons';
import api from '../../services/api';

export default function Leaderboard() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [period, setPeriod] = useState('month');
  const [regionType, setRegionType] = useState('school');

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: result } = await api.get('/leaderboard', { params: { period, regionType, limit: 50 } });
      setData(result.data);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [period, regionType]);

  const columns = [
    { title: 'Rank', dataIndex: 'rank', render: (v, _, i) => {
      const colors = ['#FFD700', '#C0C0C0', '#CD7F32'];
      return <span style={{ color: i < 3 ? colors[i] : undefined, fontWeight: i < 3 ? 'bold' : 'normal', fontSize: i < 3 ? 18 : 14 }}>
        {i < 3 ? <TrophyOutlined style={{ marginRight: 4 }} /> : null}#{v}
      </span>;
    }, width: 80 },
    { title: 'Name', dataIndex: 'name' },
    { title: 'School', dataIndex: 'schoolName' },
    { title: 'Books Read', dataIndex: 'readingCount' },
    { title: 'Reading Time', render: (_, r) => Math.round((r.totalDuration || 0) / 3600) + 'h' },
    { title: 'Points', dataIndex: 'totalPoints', render: v => <strong style={{ color: '#1677ff', fontSize: 16 }}>{v}</strong> },
  ];

  return (
    <div>
      <Card title="Leaderboard" extra={
        <Row gutter={8}>
          <Col><Select value={period} onChange={setPeriod} options={[
            { label: 'Monthly', value: 'month' }, { label: 'Yearly', value: 'year' }, { label: 'All Time', value: 'all' }
          ]} /></Col>
          <Col><Select value={regionType} onChange={setRegionType} options={[
            { label: 'School', value: 'school' }, { label: 'City', value: 'city' }, { label: 'State', value: 'state' }, { label: 'National', value: 'country' }
          ]} /></Col>
        </Row>
      }>
        <Table rowKey="userId" columns={columns} dataSource={data} loading={loading} pagination={{ pageSize: 50 }} />
      </Card>
    </div>
  );
}
