import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import contestService, { type ContestListDto } from '../services/contestService';
import { 
  Trophy, 
  Calendar, 
  Plus, 
  Settings, 
  Info,
  Clock,
  Play
} from 'lucide-react';

export const ContestListPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [contests, setContests] = useState<ContestListDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isAdmin = user?.role === 'SuperAdmin' || user?.role === 'Admin' || user?.role === 'Teacher';

  useEffect(() => {
    const fetchContests = async () => {
      try {
        const data = await contestService.getContests();
        setContests(data);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load contests.');
      } finally {
        setLoading(false);
      }
    };
    fetchContests();
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Running':
        return <span className="badge badge-success" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}><Play size={10} /> Running</span>;
      case 'Active':
        return <span className="badge badge-active">Active</span>;
      case 'Draft':
        return <span className="badge badge-muted">Draft</span>;
      case 'Finished':
        return <span className="badge badge-student">Finished</span>;
      case 'Paused':
        return <span className="badge badge-warning">Paused</span>;
      default:
        return <span className="badge badge-muted">{status}</span>;
    }
  };

  const getContestModeBadge = (mode: string) => {
    switch (mode) {
      case 'ICPC':
        return <span className="badge" style={{ background: 'rgba(99, 102, 241, 0.15)', color: '#818cf8', border: '1px solid rgba(99, 102, 241, 0.25)' }}>ICPC</span>;
      case 'IOI':
        return <span className="badge" style={{ background: 'rgba(236, 72, 153, 0.15)', color: '#f472b6', border: '1px solid rgba(236, 72, 153, 0.25)' }}>IOI</span>;
      case 'School':
        return <span className="badge" style={{ background: 'rgba(6, 182, 212, 0.15)', color: '#22d3ee', border: '1px solid rgba(6, 182, 212, 0.25)' }}>School</span>;
      default:
        return <span className="badge badge-muted">{mode}</span>;
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Loading contests...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Topbar / Title */}
      <div className="topbar" style={{ borderBottom: 'none', marginBottom: '1.5rem', paddingBottom: 0 }}>
        <div className="page-title-section">
          <h1 className="page-title">Contests Arena</h1>
          <p className="page-subtitle">Participate in scheduled programming contests or practice coding tasks</p>
        </div>
        {isAdmin && (
          <Link to="/admin/contests/create" className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Plus size={16} /> Create Contest
          </Link>
        )}
      </div>

      {error && (
        <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: '4px solid var(--danger)', marginBottom: '1.5rem', color: 'var(--danger)' }}>
          {error}
        </div>
      )}

      {contests.length === 0 ? (
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
          <Trophy size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem', opacity: 0.6 }} />
          <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem' }}>No Contests Available</h3>
          <p style={{ color: 'var(--text-secondary)' }}>There are no contests created or available for your account yet.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {contests.map((contest) => (
            <div key={contest.id} className="glass-panel hover-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '220px', transition: 'all 0.2s' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {getStatusBadge(contest.status)}
                    {getContestModeBadge(contest.contestMode)}
                  </div>
                  {!contest.isPublic && (
                    <span className="badge badge-muted" style={{ fontSize: '0.65rem' }}>Private</span>
                  )}
                </div>

                <h3 style={{ fontSize: '1.15rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-main)' }}>
                  {contest.title}
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Calendar size={14} style={{ color: 'var(--text-muted)' }} />
                    <span>Start: {new Date(contest.startTime).toLocaleString()}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Clock size={14} style={{ color: 'var(--text-muted)' }} />
                    <span>Duration: {Math.round((new Date(contest.endTime).getTime() - new Date(contest.startTime).getTime()) / 60000)} mins</span>
                  </div>
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  <span><strong>{contest.problemCount}</strong> Problems</span>
                  <span>•</span>
                  <span><strong>{contest.submissionCount}</strong> Subs</span>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {isAdmin && (
                    <Link to={`/admin/contests/${contest.id}/edit`} className="btn btn-secondary" style={{ padding: '0.4rem 0.6rem' }} title="Contest Management">
                      <Settings size={14} />
                    </Link>
                  )}
                  <Link to={`/contests/${contest.id}`} className="btn btn-primary" style={{ padding: '0.4rem 1rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.85rem' }}>
                    <Info size={14} /> Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ContestListPage;
