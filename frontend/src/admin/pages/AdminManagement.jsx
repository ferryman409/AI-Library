import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, message, Space, Tag, Popconfirm } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import api from '../../services/api';

export default function AdminManagement() {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();
  const [schools, setSchools] = useState([]);

  const fetchAdmins = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/users', { params: { role: 'school_admin', limit: 100 } });
      setAdmins(data.data);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchAdmins(); fetchSchools(); }, []);

  const fetchSchools = async () => {
    const { data } = await api.get('/schools');
    setSchools(data);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    try {
      if (editing) {
        await api.put(`/users/${editing.id}`, values);
        message.success('Admin updated');
      } else {
        await api.post('/users', { ...values, role: 'school_admin' });
        message.success('Admin created');
      }
      setModalOpen(false);
      form.resetFields();
      setEditing(null);
      fetchAdmins();
    } catch (err) {
      message.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const toggleStatus = async (admin) => {
    await api.patch(`/users/${admin.id}/status`);
    message.success('Status updated');
    fetchAdmins();
  };

  const openEdit = (admin) => {
    setEditing(admin);
    form.setFieldsValue(admin);
    setModalOpen(true);
  };

  const columns = [
    { title: 'Name', dataIndex: 'name' },
    { title: 'Email', dataIndex: 'email' },
    { title: 'School', render: (_, r) => r.School?.name || '-' },
    { title: 'Status', dataIndex: 'status', render: v => <Tag color={v === 'active' ? 'green' : 'red'}>{v}</Tag> },
    {
      title: 'Actions', render: (_, r) => (
        <Space>
          <Button size="small" onClick={() => openEdit(r)}>Edit</Button>
          <Popconfirm title={`${r.status === 'active' ? 'Disable' : 'Enable'} this admin?`} onConfirm={() => toggleStatus(r)}>
            <Button size="small" danger={r.status === 'active'}>{r.status === 'active' ? 'Disable' : 'Enable'}</Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div>
      <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditing(null); form.resetFields(); setModalOpen(true); }}>
        Add Admin
      </Button>
      <Table rowKey="id" columns={columns} dataSource={admins} loading={loading} style={{ marginTop: 16 }} />
      <Modal title={editing ? 'Edit Admin' : 'Add Admin'} open={modalOpen} onOk={handleSubmit} onCancel={() => setModalOpen(false)}>
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}><Input /></Form.Item>
          {!editing && <Form.Item name="password" label="Password" rules={[{ required: true, min: 6 }]}><Input.Password /></Form.Item>}
          <Form.Item name="schoolId" label="School"><Select options={schools.map(s => ({ label: s.name, value: s.id }))} /></Form.Item>
          <Form.Item name="phone" label="Phone"><Input /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
