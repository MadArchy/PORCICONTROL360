import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Farms from './pages/Farms';
import Batches from './pages/Batches';
import Animals from './pages/Animals';
import Inventory from './pages/Inventory';
import Sanitary from './pages/Sanitary';
import Performance from './pages/Performance';
import QrManager from './pages/QrManager';
import CooperativePage from './pages/Cooperative';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white font-semibold">
        Cargando PorciControl 360...
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="users" element={<Users />} />
        <Route path="farms" element={<Farms />} />
        <Route path="batches" element={<Batches />} />
        <Route path="animals" element={<Animals />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="sanitary" element={<Sanitary />} />
        <Route path="performance" element={<Performance />} />
        <Route path="qr" element={<QrManager />} />
        <Route path="cooperative" element={<CooperativePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
