import React from 'react';
import { NavLink } from 'react-router-dom';
import { Code2 } from 'lucide-react';
import { adminRoutes } from '../routes';

const Sidebar = ({ open, onClose }) => (
  <aside className={`sidebar ${open ? 'open' : ''}`}>
    <div className="brand">
      <Code2 />
      <div>
        <strong>CodeJudge</strong>
        <span>Admin Console</span>
      </div>
    </div>
    <nav>
      {adminRoutes.map((route) => {
        const Icon = route.icon;
        return (
          <NavLink key={route.path} to={route.path} onClick={onClose} className={({ isActive }) => (isActive ? 'active' : '')}>
            <Icon size={18} />
            <span>{route.label}</span>
          </NavLink>
        );
      })}
    </nav>
  </aside>
);

export default Sidebar;
