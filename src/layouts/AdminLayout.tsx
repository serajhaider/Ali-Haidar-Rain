import React from 'react';
import { Outlet, Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Calendar,
  BookOpen,
  MessageSquare,
  LogOut,
  ExternalLink,
  Stethoscope,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { DOCTOR_INFO } from '../lib/constants';

export const AdminLayout: React.FC = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate('/admin/login');
  };

  const navItems = [
    { label: 'Overview', path: '/admin', icon: LayoutDashboard, exact: true },
    { label: 'Appointments', path: '/admin/appointments', icon: Calendar },
    { label: 'Articles', path: '/admin/articles', icon: BookOpen },
    { label: 'Contact Messages', path: '/admin/messages', icon: MessageSquare },
  ];

  return (
    <div className="admin-shell">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        {/* Brand header */}
        <div className="admin-brand">
          <div className="admin-brand-mark">
            <Stethoscope size={20} />
          </div>
          <div className="admin-brand-copy">
            <div className="admin-brand-title">Doctor Admin</div>
            <div className="admin-brand-sub">{DOCTOR_INFO.name}</div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="admin-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.exact}
                className={({ isActive }) => `admin-nav-link${isActive ? ' is-active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Footer info & Logout */}
        <div className="admin-sidebar-foot">
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="admin-side-link"
          >
            <ExternalLink size={16} />
            <span>View Live Website</span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="admin-logout-btn"
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="admin-main">
        {/* Top Header */}
        <header className="admin-topbar">
          <div className="admin-topbar-user">
            Logged in as: <strong>{user?.email || 'Administrator'}</strong>
          </div>

          <div className="admin-topbar-actions">
            <Link to="/" className="btn btn-secondary btn-sm">
              <ExternalLink size={14} />
              <span>Public Website</span>
            </Link>
          </div>
        </header>

        {/* Content Outlet */}
        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
};
