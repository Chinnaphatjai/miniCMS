import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

export const UnauthorizedPage: React.FC = () => {
  return (
    <div style={{
      minHeight: '80vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      padding: '2rem'
    }}>
      <div style={{
        background: 'rgba(239, 68, 68, 0.1)',
        color: 'var(--danger)',
        padding: '1.5rem',
        borderRadius: '50%',
        marginBottom: '1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 0 30px rgba(239, 68, 68, 0.15)'
      }}>
        <ShieldAlert size={60} />
      </div>

      <h1 style={{ fontSize: '3rem', fontFamily: 'var(--font-heading)', marginBottom: '0.5rem', fontWeight: 800 }}>403</h1>
      <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', fontFamily: 'var(--font-heading)' }}>Security Access Revoked</h2>
      <p style={{ color: 'var(--text-secondary)', maxWidth: '480px', marginBottom: '2rem', lineHeight: '1.6' }}>
        You do not have the required security credentials or role permissions to view the requested administration directory. Please contact your system SuperAdmin if this is a mistake.
      </p>

      <div style={{ display: 'flex', gap: '1rem' }}>
        <Link to="/dashboard" className="btn btn-primary">
          Back to Dashboard
        </Link>
        <Link to="/login" className="btn btn-secondary">
          Switch User Account
        </Link>
      </div>
    </div>
  );
};
export default UnauthorizedPage;
