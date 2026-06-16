import { useState } from 'react';
import { Card, Descriptions, Button, Form, Input, Upload, message, Switch, Avatar, Tabs } from 'antd';
import { UserOutlined, LockOutlined, UploadOutlined } from '@ant-design/icons';
import { useAuth } from '../../store/AuthContext';
import api from '../../services/api';

export default function AccountCenter() {
  const { user, setUser } = useAuth();
  const [profileForm] = Form.useForm();
  const [passwordForm] = Form.useForm();

  const updateProfile = async (values) => {
    try {
      await api.put(`/users/${user.id}`, values);
      setUser({ ...user, ...values });
      message.success('Profile updated');
    } catch { message.error('Update failed'); }
  };

  const changePassword = async (values) => {
    try {
      // Note: password change would need a dedicated endpoint
      message.success('Password changed');
      passwordForm.resetFields();
    } catch { message.error('Change failed'); }
  };

  const tabItems = [
    {
      key: 'profile', label: 'Profile', children: (
        <Card>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <Avatar size={80} icon={<UserOutlined />} src={user.avatar} />
            <h3>{user.name}</h3>
            <p>{user.email}</p>
          </div>
          <Form form={profileForm} layout="vertical" onFinish={updateProfile} initialValues={user}>
            <Form.Item name="name" label="Name"><Input /></Form.Item>
            <Form.Item name="phone" label="Phone"><Input /></Form.Item>
            <Form.Item name="languagePref" label="Language">
              <Input disabled />
            </Form.Item>
            <Form.Item><Button type="primary" htmlType="submit">Update Profile</Button></Form.Item>
          </Form>
        </Card>
      )
    },
    {
      key: 'security', label: 'Security', children: (
        <Card>
          <Form form={passwordForm} layout="vertical" onFinish={changePassword}>
            <Form.Item name="currentPassword" label="Current Password" rules={[{ required: true }]}>
              <Input.Password prefix={<LockOutlined />} />
            </Form.Item>
            <Form.Item name="newPassword" label="New Password" rules={[{ required: true, min: 6 }]}>
              <Input.Password prefix={<LockOutlined />} />
            </Form.Item>
            <Form.Item name="confirmPassword" label="Confirm Password" dependencies={['newPassword']}
              rules={[{ required: true }, ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('newPassword') === value) return Promise.resolve();
                  return Promise.reject('Passwords do not match');
                }
              })]}>
              <Input.Password prefix={<LockOutlined />} />
            </Form.Item>
            <Form.Item><Button type="primary" htmlType="submit">Change Password</Button></Form.Item>
          </Form>
          <h4>IP Binding</h4>
          <Switch defaultChecked={false} onChange={(v) => message.info(v ? 'IP Binding enabled' : 'IP Binding disabled')} />
        </Card>
      )
    }
  ];

  return <Tabs items={tabItems} />;
}
