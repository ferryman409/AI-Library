import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './store/AuthContext';
import AdminLayout from './admin/layouts/AdminLayout';
import UserLayout from './user/layouts/UserLayout';
import AdminLogin from './admin/pages/Login';
import UserLogin from './user/pages/Login';
import UserRegister from './user/pages/Register';
import Dashboard from './admin/pages/Dashboard';
import AdminManagement from './admin/pages/AdminManagement';
import SchoolManagement from './admin/pages/SchoolManagement';
import StudentManagement from './admin/pages/StudentManagement';
import StudentDetail from './admin/pages/StudentDetail';
import BookManagement from './admin/pages/BookManagement';
import Statistics from './admin/pages/Statistics';
import Leaderboard from './admin/pages/Leaderboard';
import AccountCenter from './admin/pages/AccountCenter';
import UserHome from './user/pages/Home';
import UserBookBrowse from './user/pages/BookBrowse';
import UserBookDetail from './user/pages/BookDetail';
import UserBookReader from './user/pages/BookReader';
import UserPersonalCenter from './user/pages/PersonalCenter';
import UserLeaderboard from './user/pages/Leaderboard';
import UserAchievements from './user/pages/Achievements';

function ProtectedRoute({ children, roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role) && !roles.includes(user.effectiveRole)) {
    return <Navigate to="/" />;
  }
  return children;
}

export default function App() {
  return (
    <Routes>
      {/* Admin routes */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={
        <ProtectedRoute roles={['super_admin', 'school_admin']}>
          <AdminLayout />
        </ProtectedRoute>
      }>
        <Route index element={<Dashboard />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="admins" element={<AdminManagement />} />
        <Route path="schools" element={<SchoolManagement />} />
        <Route path="students" element={<StudentManagement />} />
        <Route path="students/:id" element={<StudentDetail />} />
        <Route path="books" element={<BookManagement />} />
        <Route path="statistics" element={<Statistics />} />
        <Route path="leaderboard" element={<Leaderboard />} />
        <Route path="account" element={<AccountCenter />} />
      </Route>

      {/* User (前台) routes */}
      <Route path="/login" element={<UserLogin />} />
      <Route path="/register" element={<UserRegister />} />
      <Route path="/" element={<UserLayout />}>
        <Route index element={<UserHome />} />
        <Route path="browse" element={<UserBookBrowse />} />
        <Route path="books/:id" element={<UserBookDetail />} />
        <Route path="read/:id" element={<UserBookReader />} />
        <Route path="profile" element={<UserPersonalCenter />} />
        <Route path="leaderboard" element={<UserLeaderboard />} />
        <Route path="achievements" element={<UserAchievements />} />
      </Route>

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
