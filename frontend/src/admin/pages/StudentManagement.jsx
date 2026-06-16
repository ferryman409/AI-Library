import { useState, useEffect } from 'react';
import { Table, Button, Tag, Space, Select, DatePicker, message, Input } from 'antd';
import { useNavigate } from 'react-router-dom';
import { ExportOutlined, SearchOutlined } from '@ant-design/icons';
import api from '../../services/api';

export default function StudentManagement() {
  const [students, setStudents] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({});
  const navigate = useNavigate();

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/users', {
        params: { ...filters, role: 'student', page, limit: 20 }
      });
      setStudents(data.data);
      setTotal(data.total);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchStudents(); }, [page, filters]);

  const exportReport = async () => {
    message.info('Select students and date range to export');
  };

  const columns = [
    { title: 'Name', dataIndex: 'name' },
    { title: 'Email', dataIndex: 'email' },
    { title: 'School', render: (_, r) => r.School?.name || '-' },
    { title: 'Registered', render: (_, r) => new Date(r.createdAt).toLocaleDateString() },
    { title: 'Status', dataIndex: 'status', render: v => <Tag color={v === 'active' ? 'green' : 'red'}>{v}</Tag> },
    { title: 'Actions', render: (_, r) => <Button size="small" onClick={() => navigate(`/admin/students/${r.id}`)}>View</Button> }
  ];

  return (
    <div>
      <Space wrap style={{ marginBottom: 16 }}>
        <Input prefix={<SearchOutlined />} placeholder="Search name/email"
          onPressEnter={(e) => setFilters(f => ({ ...f, search: e.target.value }))} style={{ width: 200 }} />
        <Select placeholder="Status" allowClear style={{ width: 120 }}
          onChange={(v) => setFilters(f => ({ ...f, status: v }))}
          options={[{ label: 'Active', value: 'active' }, { label: 'Disabled', value: 'disabled' }]} />
        <DatePicker.RangePicker onChange={(dates) => setFilters(f => ({
          ...f, registeredFrom: dates?.[0]?.format('YYYY-MM-DD'), registeredTo: dates?.[1]?.format('YYYY-MM-DD')
        }))} />
        <Button icon={<ExportOutlined />} onClick={exportReport}>Export</Button>
      </Space>
      <Table rowKey="id" columns={columns} dataSource={students} loading={loading}
        pagination={{ current: page, total, pageSize: 20, onChange: (p) => setPage(p) }} />
    </div>
  );
}
