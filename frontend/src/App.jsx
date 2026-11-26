import React, { useState } from 'react';
import Navbar from './components/Navbar';
import AuthPage from './components/AuthPage';
import CreatorDashboard from './components/CreatorDashboard';
import OwnerDashboard from './components/OwnerDashboard';
import AdminDashboard from './components/AdminDashboard';

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('studiogrid_user');
    return saved ? JSON.parse(saved) : null;
  });

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('studiogrid_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('studiogrid_user');
  };

  return (
    <div>
      <Navbar user={user} onLogout={handleLogout} />
      {!user && <AuthPage onLogin={handleLogin} />}
      {user?.role === 'CREATOR' && <CreatorDashboard user={user} />}
      {user?.role === 'OWNER' && <OwnerDashboard user={user} />}
      {user?.role === 'ADMIN' && <AdminDashboard />}
    </div>
  );
}