import React from 'react';
import { Clapperboard, LogOut, UserCircle } from 'lucide-react';

export default function Navbar({ user, onLogout }) {
  return (
    <nav className="navbar">
      <div className="nav-inner">
        <div className="brand">
          <Clapperboard size={24} color="#c084fc" />
          <span>StudioGrid</span>
        </div>

        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
              <UserCircle size={18} color="#a1a1aa" />
              <span>{user.name}</span>
              <span className="badge badge-type">{user.role}</span>
            </div>
            <button className="btn btn-ghost" onClick={onLogout}>
              <LogOut size={16} /> Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}