import { useState, useEffect } from 'react';
import { Table, Select, Card, Row, Col, message } from 'antd';
import { TrophyOutlined } from '@ant-design/icons';
import api from '../../services/api';

export default function Leaderboard() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [period, setPeriod] = useState('all');
  const [regionType, setRegionType] = useState('school');

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: result } = await api.get('/leaderboard', { params: { period, regionType, limit: 100 } });
      setData(result.data);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [period, regionType]);

  const columns = [
    { title: 'Rank', dataIndex: 'rank', render: (v, _, i) => {
      const colors = ['#FFD700', '#C0C0C0', '#CD7F32'];
      return <span style={{ color: i < 3 ? colors[i] : undefined, fontWeight: i < 3 ? 'bold' : 'normal' }}>
        {i < 3 ? <TrophyOutlined style={{ marginRight: 4 }} /> : null}#{v}
      </span>;
    }, width: 80 },
    { title: 'Name', dataIndex: 'name' },
    { title: 'School', dataIndex: 'schoolName' },
    { title: 'Books Read', dataIndex: 'readingCount' },
    { title: 'Reading Time', render: (_, r) => Math.round((r.totalDuration || 0) / 3600) + 'h' },
    { title: 'Points', dataIndex: 'totalPoints', render: v => <strong>{v}</strong> },
  ];

  return (
    <div>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col>
          <Select value={period} onChange={setPeriod} options={[
            { label: 'All Time', value: 'all' }, { label: 'Monthly', value: 'month' }, { label: 'Yearly', value: 'year' }
          ]} />
        </Col>
        <Col>
          <Select value={regionType} onChange={setRegionType} options={[
            { label: 'By School', value: 'school' }, { label: 'By City', value: 'city' },
            { label: 'By State', value: 'state' }, { label: 'National', value: 'country' }
          ]} />
        </Col>
      </Row>
      <Table rowKey="userId" columns={columns} dataSource={data} loading={loading}
        pagination={{ pageSize: 50 }} />
    </div>
  );
}
