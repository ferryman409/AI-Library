import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, Button, theme, Dropdown, Space } from 'antd';
import {
  DashboardOutlined, TeamOutlined, BankOutlined, BookOutlined,
  BarChartOutlined, TrophyOutlined, UserOutlined, SettingOutlined,
  LogoutOutlined, MenuFoldOutlined, MenuUnfoldOutlined, SwapOutlined
} from '@ant-design/icons';
import { useAuth } from '../../store/AuthContext';
import { t } from '../../i18n';

const { Header, Sider, Content } = Layout;

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout, exitSwitch } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { token: { colorBgContainer } } = theme.useToken();

  const isSuper = user.role === 'super_admin' || user.switchedFrom === 'super_admin';
  const isSwitched = !!user.switchedFrom;

  const menuItems = [
    { key: '/admin/dashboard', icon: <DashboardOutlined />, label: t('dashboard') },
    ...(isSuper ? [{ key: '/admin/admins', icon: <TeamOutlined />, label: t('admins') }] : []),
    { key: '/admin/schools', icon: <BankOutlined />, label: t('schools') },
    { key: '/admin/students', icon: <TeamOutlined />, label: t('students') },
    { key: '/admin/books', icon: <BookOutlined />, label: t('books') },
    { key: '/admin/statistics', icon: <BarChartOutlined />, label: t('statistics') },
    { key: '/admin/leaderboard', icon: <TrophyOutlined />, label: t('leaderboard') },
  ];

  const userMenu = {
    items: [
      { key: 'account', icon: <UserOutlined />, label: t('profile'), onClick: () => navigate('/admin/account') },
      ...(isSwitched ? [{ key: 'exitSwitch', icon: <SwapOutlined />, label: 'Exit Role Switch', onClick: () => { exitSwitch(); navigate('/admin/dashboard'); } }] : []),
      { key: 'logout', icon: <LogoutOutlined />, label: t('logout'), danger: true, onClick: () => { logout(); navigate('/admin/login'); } },
    ]
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider trigger={null} collapsible collapsed={collapsed}>
        <div style={{ height: 32, margin: 16, color: '#fff', textAlign: 'center', fontSize: collapsed ? 14 : 16, fontWeight: 'bold', whiteSpace: 'nowrap', overflow: 'hidden' }}>
          {collapsed ? 'AIL' : t('appName')}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>
      <Layout>
        <Header style={{ padding: '0 24px', background: colorBgContainer, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Button type="text" icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />} onClick={() => setCollapsed(!collapsed)} />
          <Space>
            {isSwitched && <Button type="link" onClick={() => { exitSwitch(); navigate('/admin/dashboard'); }}>Exit Switch</Button>}
            <Dropdown menu={userMenu}>
              <Button type="text" icon={<UserOutlined />}>{user.name}</Button>
            </Dropdown>
          </Space>
        </Header>
        <Content style={{ margin: 24, padding: 24, background: colorBgContainer, borderRadius: 8, minHeight: 280 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
