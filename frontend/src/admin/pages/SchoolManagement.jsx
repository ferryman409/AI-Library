import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, message, Space, Tag, Popconfirm } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import api from '../../services/api';

export default function SchoolManagement() {
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  const fetchSchools = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/schools');
      setSchools(data);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchSchools(); }, []);

  const handleSubmit = async () => {
    const values = await form.validateFields();
    try {
      if (editing) {
        await api.put(`/schools/${editing.id}`, values);
        message.success('School updated');
      } else {
        await api.post('/schools', values);
        message.success('School created');
      }
      setModalOpen(false);
      form.resetFields();
      setEditing(null);
      fetchSchools();
    } catch (err) {
      message.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const toggleStatus = async (school) => {
    await api.patch(`/schools/${school.id}/status`);
    message.success('Status updated');
    fetchSchools();
  };

  const columns = [
    { title: 'Name', dataIndex: 'name' },
    { title: 'State', dataIndex: 'state' },
    { title: 'City', dataIndex: 'city' },
    { title: 'Students', dataIndex: 'studentCount' },
    { title: 'Admins', dataIndex: 'adminCount' },
    { title: 'Status', dataIndex: 'status', render: v => <Tag color={v === 'active' ? 'green' : 'red'}>{v}</Tag> },
    {
      title: 'Actions', render: (_, r) => (
        <Space>
          <Button size="small" onClick={() => { setEditing(r); form.setFieldsValue(r); setModalOpen(true); }}>Edit</Button>
          <Popconfirm title={`${r.status === 'active' ? 'Disable' : 'Enable'} this school?`} onConfirm={() => toggleStatus(r)}>
            <Button size="small" danger={r.status === 'active'}>{r.status === 'active' ? 'Disable' : 'Enable'}</Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div>
      <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditing(null); form.resetFields(); setModalOpen(true); }}>
        Add School
      </Button>
      <Table rowKey="id" columns={columns} dataSource={schools} loading={loading} style={{ marginTop: 16 }} />
      <Modal title={editing ? 'Edit School' : 'Add School'} open={modalOpen} onOk={handleSubmit} onCancel={() => setModalOpen(false)}>
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="School Name" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="state" label="State"><Input /></Form.Item>
          <Form.Item name="city" label="City"><Input /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
