import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Card, Form, Input, Button, Select, message } from 'antd';
import { MailOutlined, LockOutlined, UserOutlined, IdcardOutlined } from '@ant-design/icons';
import { useAuth } from '../../store/AuthContext';
import api from '../../services/api';

export default function Register() {
  const [loading, setLoading] = useState(false);
  const [schools, setSchools] = useState([]);
  const { register } = useAuth();
  const navigate = useNavigate();

  const fetchSchools = async () => {
    try {
      const { data } = await api.get('/schools');
      setSchools(data.map(s => ({ label: s.name, value: s.id })));
    } catch { }
  };

  const onFinish = async (values) => {
    setLoading(true);
    try {
      await register(values);
      message.success('Registration successful');
      navigate('/');
    } catch (err) {
      message.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      <Card style={{ width: 420, borderRadius: 12 }}>
        <h2 style={{ textAlign: 'center', marginBottom: 24 }}>Create Account</h2>
        <Form onFinish={onFinish} layout="vertical">
          <Form.Item name="name" rules={[{ required: true }]}>
            <Input prefix={<UserOutlined />} placeholder="Full Name" size="large" />
          </Form.Item>
          <Form.Item name="email" rules={[{ required: true, type: 'email' }]}>
            <Input prefix={<MailOutlined />} placeholder="Email" size="large" />
          </Form.Item>
          <Form.Item name="icNumber" rules={[{ required: true, message: 'IC number is required for registration' }]}>
            <Input prefix={<IdcardOutlined />} placeholder="IC Number" size="large" />
          </Form.Item>
          <Form.Item name="password" rules={[{ required: true, min: 6 }]}>
            <Input.Password prefix={<LockOutlined />} placeholder="Password" size="large" />
          </Form.Item>
          <Form.Item name="confirmPassword" dependencies={['password']}
            rules={[{ required: true }, ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('password') === value) return Promise.resolve();
                return Promise.reject('Passwords do not match');
              }
            })]}>
            <Input.Password prefix={<LockOutlined />} placeholder="Confirm Password" size="large" />
          </Form.Item>
          <Form.Item name="schoolId" label="School">
            <Select placeholder="Select your school" options={schools} onFocus={fetchSchools} size="large" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block size="large" loading={loading}>Register</Button>
          </Form.Item>
          <div style={{ textAlign: 'center' }}>
            Already have an account? <Link to="/login">Login</Link>
          </div>
        </Form>
      </Card>
    </div>
  );
}
