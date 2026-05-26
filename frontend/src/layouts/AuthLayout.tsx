import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

export const AuthLayout: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return null;
  }

  // If already logged in, redirect straight to dashboard
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="animated-bg">
      <div className="auth-wrapper">
        <Outlet />
      </div>
    </div>
  );
};
export default AuthLayout;
