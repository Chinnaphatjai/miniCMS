import React from 'react';
import useAuth from '../hooks/useAuth';
import { 
  Users, 
  ShieldCheck, 
  Cpu, 
  Calendar 
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();

  const getRoleWelcome = () => {
    switch (user?.role) {
      case 'SuperAdmin': return 'System Master. You have absolute administrative control.';
      case 'Admin': return 'Administrator. Manage users, security parameters, and course structures.';
      case 'Teacher': return 'Educator. Create contests, configure auto-grading rules, and review scores.';
      case 'Student': return 'Student. View contests, submit code files, and track grade progress.';
      case 'JudgeWorker': return 'Grading Engine node. Processing code submissions concurrently.';
      default: return 'Authenticated user.';
    }
  };

  return (
    <div>
      {/* Page Title */}
      <div className="topbar" style={{ borderBottom: 'none', marginBottom: '1rem', paddingBottom: 0 }}>
        <div className="page-title-section">
          <h1 className="page-title">Workspace Dashboard</h1>
          <p className="page-subtitle">Real-time status overview of miniCMS Platform</p>
        </div>
      </div>

      {/* Greeting Banner */}
      <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.08), rgba(6, 182, 212, 0.08))' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 600 }}>
          Hello, {user?.displayName || user?.username}! 👋
        </h2>
        <p style={{ color: 'var(--text-secondary)' }}>
          {getRoleWelcome()}
        </p>
      </div>

      {/* Grid Statistics */}
      <div className="stat-grid">
        <div className="glass-panel stat-card">
          <div className="stat-icon">
            <Users size={22} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Active Users</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>248</div>
          </div>
        </div>

        <div className="glass-panel stat-card">
          <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.12)', color: 'var(--success)' }}>
            <ShieldCheck size={22} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Security Status</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--success)' }}>SSL Secure</div>
          </div>
        </div>

        <div className="glass-panel stat-card">
          <div className="stat-icon" style={{ background: 'rgba(6, 182, 212, 0.12)', color: 'var(--accent)' }}>
            <Cpu size={22} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Grading Nodes</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--accent)' }}>3 Active</div>
          </div>
        </div>

        <div className="glass-panel stat-card">
          <div className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.12)', color: 'var(--warning)' }}>
            <Calendar size={22} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Current Time</div>
            <div style={{ fontSize: '1rem', fontWeight: 700 }}>{new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</div>
          </div>
        </div>
      </div>

      {/* Grid 2 Column */}
      <div className="grid-2">
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.5rem' }}>
            System Core Specs
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '1rem', lineHeight: '1.6' }}>
            miniCMS is a highly distributed Contest Management & Automated Grading platform designed for educational institutions and programming contests. Submissions are dispatched to sandboxed compiler nodes where they are evaluated against test cases using secure environment boundaries.
          </p>
          <ul style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', paddingLeft: '1.25rem', lineHeight: '1.8' }}>
            <li>Isolated compiler execution sandbox</li>
            <li>Real-time sub-millisecond CPU tracking</li>
            <li>Memory limits enforcement up to 512MB</li>
            <li>Robust role authorization filters</li>
          </ul>
        </div>

        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.5rem' }}>
            My Session Profile
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.95rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Username:</span>
              <span style={{ fontWeight: 500 }}>{user?.username}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Registered Email:</span>
              <span style={{ fontWeight: 500 }}>{user?.email}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>System Role:</span>
              <span className={`badge badge-${user?.role.toLowerCase()}`} style={{ fontSize: '0.7rem' }}>
                {user?.role}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Status:</span>
              <span style={{ color: 'var(--success)', fontWeight: 600 }}>Active</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default DashboardPage;
