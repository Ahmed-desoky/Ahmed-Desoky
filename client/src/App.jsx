import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import Navbar from './components/Navbar';
import AdminNav from './components/AdminNav';

import Home from './pages/public/Home';
import Leaderboard from './pages/public/Leaderboard';
import Progress from './pages/public/Progress';
import Contact from './pages/public/Contact';

import Login from './pages/admin/Login';
import Dashboard from './pages/admin/Dashboard';
import Students from './pages/admin/Students';
import StudentDetail from './pages/admin/StudentDetail';
import AdminLeaderboard from './pages/admin/AdminLeaderboard';
import Payments from './pages/admin/Payments';
import Settings from './pages/admin/Settings';

function PublicLayout() {
  return (
    <div className="min-h-screen bg-navy-900 text-white">
      <Navbar />
      <Outlet />
      <footer className="bg-navy-800 border-t border-gold/20 py-6 text-center text-gray-500 text-sm">
        دار تحفيظ القرآن الكريم &copy; {new Date().getFullYear()}
      </footer>
    </div>
  );
}

function AdminLayout() {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen bg-navy-900 flex items-center justify-center">
      <div className="text-gold text-xl">جاري التحميل...</div>
    </div>
  );
  if (!isAuthenticated) return <Navigate to="/admin/login" replace />;
  return (
    <div className="min-h-screen bg-navy-900 text-white">
      <AdminNav />
      <Outlet />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/contact" element={<Contact />} />
          </Route>

          {/* Admin login (standalone) */}
          <Route path="/admin/login" element={<Login />} />

          {/* Admin protected routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="students" element={<Students />} />
            <Route path="students/:id" element={<StudentDetail />} />
            <Route path="leaderboard" element={<AdminLeaderboard />} />
            <Route path="payments" element={<Payments />} />
            <Route path="settings" element={<Settings />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
