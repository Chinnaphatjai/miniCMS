import React, { useState } from 'react';
import useAuth from '../hooks/useAuth';
import userService from '../services/userService';

export const ProfilePage: React.FC = () => {
  const { user, updateUser, showToast } = useAuth();
  
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    setError(null);

    try {
      const updatedUser = await userService.updateUser(user.id, {
        displayName: displayName || undefined,
        email: email || undefined
      });
      
      updateUser(updatedUser);
      showToast('Profile updated successfully!', 'success');
    } catch (err: any) {
      setError(err.message || 'Failed to update profile.');
      showToast(err.message || 'Update failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getAvatarFallback = () => {
    if (!user) return 'U';
    if (user.displayName) return user.displayName.substring(0, 2).toUpperCase();
    return user.username.substring(0, 2).toUpperCase();
  };

  return (
    <div>
      {/* Title */}
      <div className="topbar" style={{ borderBottom: 'none', marginBottom: '1rem', paddingBottom: 0 }}>
        <div className="page-title-section">
          <h1 className="page-title">My Account Profile</h1>
          <p className="page-subtitle">Manage your personal information and settings</p>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'flex-start' }}>
        {/* Left Card - Form edit */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontFamily: 'var(--font-heading)' }}>Edit Personal Details</h3>

          {error && (
            <div style={{
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              color: 'var(--danger)',
              padding: '0.8rem 1rem',
              borderRadius: '8px',
              fontSize: '0.9rem',
              marginBottom: '1.5rem'
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleUpdate}>
            <div className="form-group">
              <label className="form-label" htmlFor="username">Username (Non-editable)</label>
              <input
                className="form-input"
                id="username"
                type="text"
                value={user?.username}
                disabled
                style={{ opacity: 0.6 }}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="displayName">Display Name</label>
              <input
                className="form-input"
                id="displayName"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Enter display name"
                disabled={loading}
              />
            </div>

            <div className="form-group" style={{ marginBottom: '2rem' }}>
              <label className="form-label" htmlFor="email">Email Address</label>
              <input
                className="form-input"
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email address"
                required
                disabled={loading}
              />
            </div>

            <button 
              className="btn btn-primary" 
              type="submit"
              disabled={loading}
            >
              {loading ? 'Saving Changes...' : 'Save Changes'}
            </button>
          </form>
        </div>

        {/* Right Card - Profile Visual */}
        <div className="glass-panel" style={{ padding: '3rem 2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ 
            width: '100px', 
            height: '100px', 
            borderRadius: '50%', 
            background: 'linear-gradient(135deg, var(--primary), var(--accent))', 
            color: 'white', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            fontSize: '2.5rem', 
            fontWeight: 700,
            marginBottom: '1.5rem',
            fontFamily: 'var(--font-heading)',
            boxShadow: 'var(--shadow-glow)'
          }}>
            {getAvatarFallback()}
          </div>

          <h2 style={{ fontSize: '1.5rem', marginBottom: '0.25rem', fontFamily: 'var(--font-heading)' }}>
            {user?.displayName || user?.username}
          </h2>
          
          <div style={{ marginBottom: '1.5rem' }}>
            <span className={`badge badge-${user?.role.toLowerCase()}`} style={{ fontSize: '0.75rem', padding: '0.35rem 1rem' }}>
              {user?.role}
            </span>
          </div>

          <div style={{ width: '100%', borderTop: '1px solid var(--border-glass)', padding: '1.5rem 0', display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem', textAlign: 'left' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Unique ID:</span>
              <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{user?.id}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Security Level:</span>
              <span style={{ fontWeight: 500 }}>High (JWT Signature)</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>System Access:</span>
              <span style={{ color: 'var(--success)', fontWeight: 600 }}>Enabled</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default ProfilePage;
