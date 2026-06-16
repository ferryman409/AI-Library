import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, Button, Dropdown, Space, Input } from 'antd';
import {
  HomeOutlined, BookOutlined, TrophyOutlined, UserOutlined,
  LogoutOutlined, StarOutlined, SearchOutlined
} from '@ant-design/icons';
import { useAuth } from '../../store/AuthContext';
import LanguageSwitcher from '../../shared/components/LanguageSwitcher';
import { t } from '../../i18n';

const { Header, Content, Footer } = Layout;

export default function UserLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { key: '/', icon: <HomeOutlined />, label: t('myLibrary') },
    { key: '/browse', icon: <BookOutlined />, label: t('books') },
    { key: '/leaderboard', icon: <TrophyOutlined />, label: t('leaderboard') },
    { key: '/achievements', icon: <StarOutlined />, label: t('achievements') },
  ];

  return (
    <Layout style={{ minHeight: '100vh', background: '#f5f5f5' }}>
      <Header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', padding: '0 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <h2 style={{ margin: 0, color: '#1677ff', cursor: 'pointer' }} onClick={() => navigate('/')}>
            {t('appName')}
          </h2>
          <Menu
            mode="horizontal"
            selectedKeys={[location.pathname]}
            items={menuItems}
            onClick={({ key }) => navigate(key)}
            style={{ border: 'none' }}
          />
        </div>
        <Space>
          <Input prefix={<SearchOutlined />} placeholder={t('search') + '...'} style={{ width: 200 }}
            onPressEnter={(e) => navigate(`/browse?search=${e.target.value}`)} />
          <LanguageSwitcher />
          {user ? (
            <Dropdown menu={{
              items: [
                { key: 'profile', icon: <UserOutlined />, label: t('personalCenter'), onClick: () => navigate('/profile') },
                { key: 'logout', icon: <LogoutOutlined />, label: t('logout'), danger: true, onClick: () => { logout(); navigate('/login'); } },
              ]
            }}>
              <Button type="text" icon={<UserOutlined />}>{user.name}</Button>
            </Dropdown>
          ) : (
            <Space>
              <Button onClick={() => navigate('/login')}>{t('login')}</Button>
              <Button type="primary" onClick={() => navigate('/register')}>{t('register')}</Button>
            </Space>
          )}
        </Space>
      </Header>
      <Content style={{ padding: '24px', maxWidth: 1200, margin: '0 auto', width: '100%' }}>
        <Outlet />
      </Content>
      <Footer style={{ textAlign: 'center', background: '#fff' }}>
        AI Electronic Library System &copy; {new Date().getFullYear()}
      </Footer>
    </Layout>
  );
}
