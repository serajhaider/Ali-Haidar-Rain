import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { RootLayout } from './layouts/RootLayout';
import { AdminLayout } from './layouts/AdminLayout';

// Public Pages
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ExperiencePage } from './pages/ExperiencePage';
import { ArticlesPage } from './pages/ArticlesPage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { AppointmentPage } from './pages/AppointmentPage';
import { ContactPage } from './pages/ContactPage';
import { NotFoundPage } from './pages/NotFoundPage';

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage';
import { OtpPage } from './pages/auth/OtpPage';
import { AuthCallbackPage } from './pages/auth/AuthCallbackPage';

// Profile Pages
import { CreateProfilePage } from './pages/profile/CreateProfilePage';
import { ProfilePage } from './pages/profile/ProfilePage';

// Admin Pages
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminAppointmentsPage } from './pages/admin/AdminAppointmentsPage';
import { AdminArticlesPage } from './pages/admin/AdminArticlesPage';
import { AdminMessagesPage } from './pages/admin/AdminMessagesPage';
import { LoadingSpinner } from './components/common/LoadingSpinner';

// Protected Admin Route Guard (Requires session AND role === 'admin')
const ProtectedAdminRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { user, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#0f172a',
        }}
      >
        <LoadingSpinner message="Verifying administrator credentials..." />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth/login?reason=admin_required" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/profile?reason=admin_forbidden" replace />;
  }

  return children;
};

// Protected Member Route Guard (Requires active session)
const ProtectedMemberRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <LoadingSpinner message="Loading account..." />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth/login?reason=auth_required" replace />;
  }

  return children;
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Website Routes inside RootLayout */}
          <Route path="/" element={<RootLayout />}>
            <Route index element={<HomePage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="experience" element={<ExperiencePage />} />
            <Route path="articles" element={<ArticlesPage />} />
            <Route path="articles/:slug" element={<ArticleDetailPage />} />
            <Route path="appointment" element={<AppointmentPage />} />
            <Route path="contact" element={<ContactPage />} />

            {/* Member Profile Routes */}
            <Route
              path="profile"
              element={
                <ProtectedMemberRoute>
                  <ProfilePage />
                </ProtectedMemberRoute>
              }
            />
            <Route
              path="profile/create"
              element={
                <ProtectedMemberRoute>
                  <CreateProfilePage />
                </ProtectedMemberRoute>
              }
            />

            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Authentication Routes */}
          <Route path="/auth/login" element={<LoginPage />} />
          <Route path="/login" element={<Navigate to="/auth/login" replace />} />
          <Route path="/auth/otp" element={<OtpPage />} />
          <Route path="/auth/callback" element={<AuthCallbackPage />} />
          <Route path="/auth/profile-create" element={<Navigate to="/profile/create" replace />} />
          <Route path="/admin/login" element={<Navigate to="/auth/login?reason=admin_required" replace />} />

          {/* Protected Admin Dashboard Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedAdminRoute>
                <AdminLayout />
              </ProtectedAdminRoute>
            }
          >
            <Route index element={<AdminDashboardPage />} />
            <Route path="appointments" element={<AdminAppointmentsPage />} />
            <Route path="articles" element={<AdminArticlesPage />} />
            <Route path="messages" element={<AdminMessagesPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
