import React, { useState, useEffect } from 'react';
import useAuth from '../hooks/useAuth';
import userService from '../services/userService';
import type { UserDto } from '../store/AuthContext';
import { Trash2, AlertCircle } from 'lucide-react';

export const AdminUsersPage: React.FC = () => {
  const { user: currentUser, showToast } = useAuth();
  const [users, setUsers] = useState<UserDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await userService.getUsers();
      setUsers(data);
    } catch (err: any) {
      setError(err.message || 'Failed to retrieve users directory.');
      showToast(err.message || 'Error fetching users', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDeleteUser = async (id: string, username: string) => {
    if (id === currentUser?.id) {
      showToast("Operation not permitted: You cannot delete your own account.", "warning");
      return;
    }

    if (!window.confirm(`Are you absolutely sure you want to permanently delete user "${username}"?`)) {
      return;
    }

    try {
      await userService.deleteUser(id);
      showToast(`User "${username}" successfully deleted.`, 'success');
      // Update state without full fetch for smoother experience
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (err: any) {
      showToast(err.message || 'Deletion failed', 'error');
    }
  };

  return (
    <div>
      {/* Title */}
      <div className="topbar" style={{ borderBottom: 'none', marginBottom: '1rem', paddingBottom: 0 }}>
        <div className="page-title-section">
          <h1 className="page-title">Users Directory</h1>
          <p className="page-subtitle">Administrative panel for account management</p>
        </div>
      </div>

      {error && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.12)',
          border: '1px solid rgba(239, 68, 68, 0.25)',
          color: 'var(--danger)',
          padding: '1rem',
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          marginBottom: '1.5rem'
        }}>
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h3 style={{ fontSize: '1.2rem', fontFamily: 'var(--font-heading)' }}>Registered System Accounts</h3>
          <button className="btn btn-secondary" onClick={fetchUsers} disabled={loading} style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
            Refresh List
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            Loading database accounts...
          </div>
        ) : users.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            No accounts found in database.
          </div>
        ) : (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Display Name</th>
                  <th>Username</th>
                  <th>Email</th>
                  <th>System Role</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <span style={{ fontWeight: 600 }}>{user.displayName || '—'}</span>
                    </td>
                    <td>{user.username}</td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`badge badge-${user.role.toLowerCase()}`}>
                        {user.role}
                      </span>
                    </td>
                    <td>
                      <span style={{ 
                        color: user.isActive ? 'var(--success)' : 'var(--danger)', 
                        fontWeight: 600,
                        fontSize: '0.9rem'
                      }}>
                        {user.isActive ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button 
                        onClick={() => handleDeleteUser(user.id, user.username)}
                        className="theme-toggle"
                        style={{ 
                          border: 'none', 
                          color: user.id === currentUser?.id ? 'var(--text-muted)' : 'var(--danger)',
                          margin: '0 auto',
                          cursor: user.id === currentUser?.id ? 'not-allowed' : 'pointer',
                          opacity: user.id === currentUser?.id ? 0.4 : 1
                        }}
                        disabled={user.id === currentUser?.id}
                        title={user.id === currentUser?.id ? "You cannot delete yourself" : "Delete User"}
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
export default AdminUsersPage;
