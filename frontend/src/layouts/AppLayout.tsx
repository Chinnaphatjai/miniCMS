import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import useTheme from '../hooks/useTheme';
import {
  LayoutDashboard,
  User,
  Users,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  BookOpen,
  Trophy
} from 'lucide-react';

export const AppLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const { toggleTheme, isDark } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const getAvatarFallback = () => {
    if (!user) return 'U';
    if (user.displayName) return user.displayName.substring(0, 2).toUpperCase();
    return user.username.substring(0, 2).toUpperCase();
  };

  const isAccessToAdmin = user && (user.role === 'SuperAdmin' || user.role === 'Admin');

  return (
    <div className="dashboard-layout">
      {/* Sidebar for Navigation */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <BookOpen size={24} style={{ color: 'var(--primary)' }} />
          <span className="brand-title">miniCMS</span>
          <button
            className="theme-toggle"
            style={{ marginLeft: 'auto', border: 'none', width: '32px', height: '32px' }}
            onClick={() => setSidebarOpen(false)}
            title="Close menu"
          >
            <X size={18} className="md:hidden" />
          </button>
        </div>

        <nav style={{ flexGrow: 1 }}>
          <ul className="sidebar-menu">
            <li>
              <NavLink
                to="/dashboard"
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <LayoutDashboard size={18} />
                <span>Dashboard</span>
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/contests"
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <Trophy size={18} />
                <span>Contests Arena</span>
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/profile"
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <User size={18} />
                <span>My Profile</span>
              </NavLink>
            </li>

            {isAccessToAdmin && (
              <>
                <li style={{ padding: '0.5rem 1rem 0.25rem 1rem', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Administration
                </li>
                <li>
                  <NavLink
                    to="/admin/users"
                    className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <Users size={18} />
                    <span>Users Directory</span>
                  </NavLink>
                </li>
              </>
            )}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <button onClick={handleLogout} className="btn btn-secondary" style={{ width: '100%', justifyContent: 'flex-start', padding: '0.6rem 1rem', color: 'var(--danger)' }}>
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Panel */}
      <div className="main-content">
        {/* Topbar */}
        <header className="topbar">
          <button
            className="theme-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            style={{ display: 'flex', border: 'none' }}
            title="Toggle Sidebar"
          >
            <Menu size={20} />
          </button>

          <div className="user-menu">
            {/* Dark/Light Toggle */}
            <button className="theme-toggle" onClick={toggleTheme} title="Toggle theme">
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Profile Brief */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                  {user?.displayName || user?.username}
                </span>
                <span className={`badge badge-${user?.role.toLowerCase()}`}>
                  {user?.role}
                </span>
              </div>
              <div className="avatar">
                {getAvatarFallback()}
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Nested Content */}
        <main style={{ flexGrow: 1 }}>
          <Outlet />
        </main>

        <footer style={{ marginTop: '3rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-glass)', display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          <span>© 2026 miniCMS System. All rights reserved.</span>
          <span>miniCMS v2.0</span>
        </footer>
      </div>
    </div>
  );
};
export default AppLayout;
