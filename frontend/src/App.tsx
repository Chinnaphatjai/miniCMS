import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './store/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Layouts
import AuthLayout from './layouts/AuthLayout';
import AppLayout from './layouts/AppLayout';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import AdminUsersPage from './pages/AdminUsersPage';
import UnauthorizedPage from './pages/UnauthorizedPage';

// Phase 2 Pages
import ContestListPage from './pages/ContestListPage';
import ContestDetailPage from './pages/ContestDetailPage';
import ProblemPage from './pages/ProblemPage';
import SubmissionsPage from './pages/SubmissionsPage';
import ContestManagePage from './pages/ContestManagePage';
import ProblemManagePage from './pages/ProblemManagePage';

// Phase 3-5 Pages
import ScoreboardPage from './pages/ScoreboardPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public Auth Routes */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          {/* Secure App Routes */}
          <Route element={<AppLayout />}>
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/profile" 
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/contests" 
              element={
                <ProtectedRoute>
                  <ContestListPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/contests/:id" 
              element={
                <ProtectedRoute>
                  <ContestDetailPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/contests/:id/scoreboard" 
              element={
                <ProtectedRoute>
                  <ScoreboardPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/contests/:contestId/problems/:problemId" 
              element={
                <ProtectedRoute>
                  <ProblemPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/submissions/:id" 
              element={
                <ProtectedRoute>
                  <SubmissionsPage />
                </ProtectedRoute>
              } 
            />

            {/* Admin/Teacher Arena Management */}
            <Route 
              path="/admin/contests/create" 
              element={
                <ProtectedRoute allowedRoles={['SuperAdmin', 'Admin', 'Teacher']}>
                  <ContestManagePage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/contests/:id/edit" 
              element={
                <ProtectedRoute allowedRoles={['SuperAdmin', 'Admin', 'Teacher']}>
                  <ContestManagePage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/problems/:contestId" 
              element={
                <ProtectedRoute allowedRoles={['SuperAdmin', 'Admin', 'Teacher']}>
                  <ProblemManagePage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/users" 
              element={
                <ProtectedRoute allowedRoles={['SuperAdmin', 'Admin']}>
                  <AdminUsersPage />
                </ProtectedRoute>
              } 
            />
            <Route path="/403" element={<UnauthorizedPage />} />
          </Route>

          {/* Dynamic Fallbacks */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
