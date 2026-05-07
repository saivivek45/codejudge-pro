import React from 'react';
import { Menu, Moon, Search, Sun, LogOut } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const Navbar = ({ onMenuClick, theme, onToggleTheme }) => {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <button className="icon-button mobile-only" onClick={onMenuClick} aria-label="Open menu">
        <Menu size={20} />
      </button>
      <div className="global-search">
        <Search size={18} />
        <input placeholder="Search admin resources" />
      </div>
      <div className="nav-actions">
        <button className="icon-button" onClick={onToggleTheme} aria-label="Toggle theme">
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <div className="profile-chip">
          <div className="avatar">{user?.name?.charAt(0) || 'A'}</div>
          <div>
            <strong>{user?.name}</strong>
            <span>{user?.email}</span>
          </div>
        </div>
        <button className="icon-button" onClick={logout} aria-label="Logout">
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
};

export default Navbar;
