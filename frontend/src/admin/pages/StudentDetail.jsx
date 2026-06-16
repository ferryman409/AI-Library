import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Card, Descriptions, Table, Spin, Statistic, Row, Col, DatePicker, Button, message, Tag } from 'antd';
import { BookOutlined, ClockCircleOutlined, ExportOutlined } from '@ant-design/icons';
import api from '../../services/api';

export default function StudentDetail() {
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState(null);

  useEffect(() => {
    fetchStudent();
  }, [id]);

  const fetchStudent = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/users/${id}`);
      setStudent(data);
      if (data.readingStats) setRecords(data.readingStats.readingRecords || []);
    } finally { setLoading(false); }
  };

  const fetchFilteredRecords = async () => {
    if (!dateRange) return fetchStudent();
    try {
      const { data } = await api.get(`/reading/records/${id}`, {
        params: { startDate: dateRange[0]?.format('YYYY-MM-DD'), endDate: dateRange[1]?.format('YYYY-MM-DD') }
      });
      setRecords(data);
    } catch { message.error('Failed to fetch records'); }
  };

  const exportReport = async () => {
    try {
      await api.post('/statistics/export', {
        userIds: [Number(id)],
        ...(dateRange ? {
          startDate: dateRange[0]?.format('YYYY-MM-DD'),
          endDate: dateRange[1]?.format('YYYY-MM-DD')
        } : {})
      });
      message.success('Export started');
    } catch { message.error('Export failed'); }
  };

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />;
  if (!student) return <div>Student not found</div>;

  return (
    <div>
      <Card title={student.name}>
        <Descriptions column={3}>
          <Descriptions.Item label="Email">{student.email}</Descriptions.Item>
          <Descriptions.Item label="School">{student.School?.name || '-'}</Descriptions.Item>
          <Descriptions.Item label="Registered">{new Date(student.createdAt).toLocaleDateString()}</Descriptions.Item>
          <Descriptions.Item label="Status"><Tag color={student.status === 'active' ? 'green' : 'red'}>{student.status}</Tag></Descriptions.Item>
          <Descriptions.Item label="Phone">{student.phone || '-'}</Descriptions.Item>
          <Descriptions.Item label="IC Number">{student.icNumber || '-'}</Descriptions.Item>
        </Descriptions>
      </Card>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col span={8}>
          <Card><Statistic title="Books Read" value={student.readingStats?.totalBooks || 0} prefix={<BookOutlined />} /></Card>
        </Col>
        <Col span={8}>
          <Card><Statistic title="Total Reading Time" value={Math.round((student.readingStats?.totalDuration || 0) / 3600) + 'h'} prefix={<ClockCircleOutlined />} /></Card>
        </Col>
        <Col span={8}>
          <Card>
            <DatePicker.RangePicker onChange={(v) => setDateRange(v)} style={{ width: '100%' }} />
            <Button type="primary" onClick={fetchFilteredRecords} style={{ marginTop: 8, width: '100%' }}>Filter</Button>
            <Button icon={<ExportOutlined />} onClick={exportReport} style={{ marginTop: 8, width: '100%' }}>Export Report</Button>
          </Card>
        </Col>
      </Row>

      <Card title="Reading Records" style={{ marginTop: 16 }}>
        <Table rowKey="id" dataSource={records} columns={[
          { title: 'Book', render: (_, r) => r.Book?.title || '-' },
          { title: 'Author', render: (_, r) => r.Book?.author || '-' },
          { title: 'Duration', render: (_, r) => Math.round((r.totalDuration || 0) / 60) + ' min' },
          { title: 'Progress', dataIndex: 'progressPercent', render: v => v + '%' },
          { title: 'Status', dataIndex: 'status', render: v => <Tag color={v === 'completed' ? 'green' : 'blue'}>{v}</Tag> },
          { title: 'Last Updated', render: (_, r) => new Date(r.updatedAt || r.createdAt).toLocaleDateString() },
        ]} size="small" pagination={false} />
      </Card>
    </div>
  );
}
