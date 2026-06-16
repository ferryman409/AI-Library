import { useState, useEffect } from 'react';
import { Row, Col, Card, Statistic, Spin, Table, DatePicker, message } from 'antd';
import { UserOutlined, BankOutlined, BookOutlined, TeamOutlined, SafetyOutlined, ReadOutlined, ClockCircleOutlined } from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import api from '../../services/api';
import { useAuth } from '../../store/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const isSuper = user.role === 'super_admin';

  useEffect(() => {
    fetchData();
  }, [user.role]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const ep = isSuper ? '/dashboard/super-admin' : '/dashboard/school-admin';
      const { data } = await api.get(ep);
      setData(data);
    } catch (err) {
      message.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const fetchDetails = async (dates) => {
    if (!dates) return;
    try {
      const { data } = await api.get('/dashboard/super-admin/details', {
        params: { startDate: dates[0]?.format('YYYY-MM-DD'), endDate: dates[1]?.format('YYYY-MM-DD') }
      });
      setDetails(data);
    } catch { }
  };

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />;

  if (isSuper && data) {
    const { cards, metrics } = data;
    return (
      <div>
        <Row gutter={[16, 16]}>
          {[{ title: 'Total Students', value: cards.studentCount, icon: <UserOutlined />, color: '#1677ff' },
            { title: 'Total Schools', value: cards.schoolCount, icon: <BankOutlined />, color: '#52c41a' },
            { title: 'Total Books', value: cards.bookCount, icon: <BookOutlined />, color: '#faad14' },
            { title: 'Total Admins', value: cards.adminCount, icon: <TeamOutlined />, color: '#722ed1' },
            { title: 'Compliance Rate', value: cards.complianceRate + '%', icon: <SafetyOutlined />, color: '#13c2c2' },
          ].map((item, i) => (
            <Col span={4} key={i}>
              <Card><Statistic title={item.title} value={item.value} prefix={item.icon} valueStyle={{ color: item.color }} /></Card>
            </Col>
          ))}
        </Row>
        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
          {[{ title: 'Reading Sessions', value: metrics.sessionCount, icon: <ReadOutlined /> },
            { title: 'Active Users', value: metrics.activeUsers, icon: <UserOutlined /> },
            { title: 'Total Reading Time', value: Math.round(metrics.totalReadingSeconds / 3600) + 'h', icon: <ClockCircleOutlined /> },
            { title: 'Book Reading Rate', value: metrics.readingRate + '%', icon: <BookOutlined /> },
          ].map((item, i) => (
            <Col span={6} key={i}>
              <Card><Statistic title={item.title} value={item.value} prefix={item.icon} /></Card>
            </Col>
          ))}
        </Row>
        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
          <Col span={12}>
            <Card title="Reading Trend (60 days)">
              <ReactECharts option={{
                xAxis: { type: 'category', data: data.readingTrend?.map(i => i.date) || [] },
                yAxis: { type: 'value' },
                series: [{ data: data.readingTrend?.map(i => i.count) || [], type: 'line', smooth: true }],
                tooltip: { trigger: 'axis' }
              }} style={{ height: 300 }} />
            </Card>
          </Col>
          <Col span={12}>
            <Card title="Category Reading Breakdown">
              <ReactECharts option={{
                tooltip: { trigger: 'item' },
                series: [{
                  type: 'pie', radius: ['40%', '70%'],
                  data: data.categoryBreakdown?.map(i => ({ name: i.name, value: i.bookCount })) || []
                }]
              }} style={{ height: 300 }} />
            </Card>
          </Col>
        </Row>
        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
          <Col span={24}>
            <Card title="School Details (select date range)" extra={
              <DatePicker.RangePicker onChange={fetchDetails} />
            }>
              <Table dataSource={details || []} rowKey="id" columns={[
                { title: 'School', dataIndex: 'name' },
                { title: 'Student Count', dataIndex: 'studentCount' },
                { title: 'Registered', dataIndex: 'registeredCount' },
                { title: 'Registration Rate', dataIndex: 'registrationRate', render: v => v + '%' },
              ]} size="small" pagination={false} />
            </Card>
          </Col>
        </Row>
      </div>
    );
  }

  return (
    <Row gutter={[16, 16]}>
      {data && Object.entries({
        'Students': data.studentCount,
        'Registration Rate': data.registrationRate + '%',
        'Total Reading Duration': Math.round(data.totalReadingDuration / 3600) + 'h',
        'Reading Sessions': data.sessionCount,
        'Book Reading Rate': data.readingRate + '%'
      }).map(([k, v], i) => (
        <Col span={4} key={i}><Card><Statistic title={k} value={v} /></Card></Col>
      ))}
    </Row>
  );
}
