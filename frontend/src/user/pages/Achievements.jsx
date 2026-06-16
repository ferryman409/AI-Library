import { useState, useEffect } from 'react';
import { Card, Row, Col, Progress, Tag, Empty } from 'antd';
import { TrophyOutlined, BookOutlined, ClockCircleOutlined, FireOutlined, StarOutlined } from '@ant-design/icons';
import api from '../../services/api';
import { useAuth } from '../../store/AuthContext';

const iconMap = {
  'book_worm': <BookOutlined style={{ fontSize: 32, color: '#1677ff' }} />,
  'long_reader': <ClockCircleOutlined style={{ fontSize: 32, color: '#52c41a' }} />,
  'active_reader': <FireOutlined style={{ fontSize: 32, color: '#faad14' }} />,
  'super_reader': <TrophyOutlined style={{ fontSize: 32, color: '#722ed1' }} />,
  'quiz_master': <StarOutlined style={{ fontSize: 32, color: '#ff4d4f' }} />,
};

export default function Achievements() {
  const [achievements, setAchievements] = useState([]);
  const [userAchievements, setUserAchievements] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    fetchAchievements();
    if (user) fetchUserAchievements();
  }, [user]);

  const fetchAchievements = async () => {
    try {
      const { data } = await api.get('/achievements');
      setAchievements(data);
    } catch { }
  };

  const fetchUserAchievements = async () => {
    try {
      const { data } = await api.get(`/achievements/users/${user.id}`);
      setUserAchievements(data.map(ua => ua.achievementId));
    } catch { }
  };

  if (!user) {
    return <Card><Empty description="Please login to view achievements" /></Card>;
  }

  return (
    <div>
      <h2>My Achievements</h2>
      <Row gutter={[16, 16]}>
        {achievements.map(ach => {
          const earned = userAchievements.includes(ach.id);
          return (
            <Col span={8} key={ach.id}>
              <Card hoverable style={{ opacity: earned ? 1 : 0.5, textAlign: 'center' }}>
                <div style={{ marginBottom: 12 }}>{iconMap[ach.badgeIcon] || <TrophyOutlined style={{ fontSize: 32 }} />}</div>
                <h3>{ach.name}</h3>
                <p style={{ color: '#666' }}>{ach.description}</p>
                {earned ? <Tag color="gold">Earned!</Tag> : <Tag>Locked</Tag>}
              </Card>
            </Col>
          );
        })}
      </Row>
    </div>
  );
}
