import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './services/AuthContext';
import Home from './pages/Home';
import LandingPage from './pages/LandingPage';
import ThreatMapPage from './pages/ThreatMapPage';
import AlertsPage from './pages/AlertsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import AuthTest from './pages/AuthTest';

import AnalyticsPage from './pages/AnalyticsPage';
import PlaybooksPage from './pages/PlaybooksPage';
import PlaybookViewerPage from './pages/PlaybookViewerPage';
import HuntingPage from './pages/HuntingPage';
import IncidentsPage from './pages/IncidentsPage';
import IntegrationsPage from './pages/IntegrationsPage';
import SettingsPage from './pages/SettingsPage';
import ProfilePage from './pages/ProfilePage';
import CompliancePage from './pages/CompliancePage';
import AIInsightsPage from './pages/AIInsightsPage';
import LogExplorerPage from './pages/LogExplorerPage';
import SIEMIntegrationPage from './pages/SIEMIntegrationPage';

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = window.location.pathname;
  
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }
  
  return isAuthenticated ? children : <Navigate to="/login" state={{ from: location }} replace />;
}

function PublicRoute({ children, redirectTo = "/" }) {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }
  
  return isAuthenticated ? <Navigate to={redirectTo} replace /> : children;
}

function RootRoute() {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }
  
  return isAuthenticated ? <Home /> : <LandingPage />;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RootRoute />} />
          <Route path="/landing" element={<LandingPage />} />
          <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
          <Route path="/forgot-password" element={<PublicRoute><ForgotPasswordPage /></PublicRoute>} />
          <Route path="/reset-password/:token" element={<PublicRoute><ResetPasswordPage /></PublicRoute>} />
          
          <Route path="/threat-map" element={<ProtectedRoute><ThreatMapPage /></ProtectedRoute>} />
          <Route path="/alerts" element={<ProtectedRoute><AlertsPage /></ProtectedRoute>} />
          <Route path="/analytics" element={<ProtectedRoute><AnalyticsPage /></ProtectedRoute>} />
          <Route path="/playbooks" element={<ProtectedRoute><PlaybooksPage /></ProtectedRoute>} />
          <Route path="/playbooks/:id/view" element={<ProtectedRoute><PlaybookViewerPage /></ProtectedRoute>} />
          <Route path="/hunting" element={<ProtectedRoute><HuntingPage /></ProtectedRoute>} />
          <Route path="/incidents" element={<ProtectedRoute><IncidentsPage /></ProtectedRoute>} />
          <Route path="/integrations" element={<ProtectedRoute><IntegrationsPage /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/account-settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
          <Route path="/preferences" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
          <Route path="/compliance" element={<ProtectedRoute><CompliancePage /></ProtectedRoute>} />
          <Route path="/ai-insights" element={<ProtectedRoute><AIInsightsPage /></ProtectedRoute>} />
          <Route path="/logs" element={<ProtectedRoute><LogExplorerPage /></ProtectedRoute>} />
          <Route path="/siem-integration" element={<ProtectedRoute><SIEMIntegrationPage /></ProtectedRoute>} />
          
          <Route path="/auth-test" element={<AuthTest />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;