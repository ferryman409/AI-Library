import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const u = localStorage.getItem('user');
    return u ? JSON.parse(u) : null;
  });

  const login = async (email, password, role) => {
    const { data } = await api.post('/auth/login', { email, password, role });
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const register = async (form) => {
    const { data } = await api.post('/auth/register', form);
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const switchRole = (targetUser) => {
    // super_admin switches to school_admin view
    const switched = { ...user, switchedFrom: user.role, effectiveRole: targetUser.role, effectiveSchoolId: targetUser.schoolId };
    setUser(switched);
    return switched;
  };

  const exitSwitch = () => {
    const restored = { ...user };
    delete restored.switchedFrom;
    delete restored.effectiveRole;
    delete restored.effectiveSchoolId;
    setUser(restored);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, login, register, logout, switchRole, exitSwitch }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
