import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navLinks = [
  { to: '/admin', label: 'الرئيسية', icon: '🏠' },
  { to: '/admin/students', label: 'الطلاب', icon: '👥' },
  { to: '/admin/leaderboard', label: 'الترتيب', icon: '🏆' },
  { to: '/admin/payments', label: 'المدفوعات', icon: '💰' },
  { to: '/admin/settings', label: 'الإعدادات', icon: '⚙️' },
];

export default function AdminNav() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  return (
    <nav className="bg-navy-800 border-b border-gold/20 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-gold font-bold">⚙ لوحة الإدارة</span>
        </div>

        <div className="hidden md:flex items-center gap-1">
          {navLinks.map(l => (
            <Link
              key={l.to}
              to={l.to}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1 ${
                pathname === l.to
                  ? 'bg-gold/20 text-gold'
                  : 'text-gray-300 hover:text-gold hover:bg-gold/10'
              }`}
            >
              <span>{l.icon}</span>
              <span>{l.label}</span>
            </Link>
          ))}
          <button
            onClick={handleLogout}
            className="mr-2 px-3 py-1.5 rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition-colors"
          >
            خروج
          </button>
        </div>

        <button onClick={() => setOpen(!open)} className="md:hidden text-gold p-2">
          {open ? '✕' : '☰'}
        </button>
      </div>

      {open && (
        <div className="md:hidden bg-navy-900 border-t border-gold/20 px-4 py-3 flex flex-col gap-1">
          {navLinks.map(l => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className="px-4 py-2 rounded-lg text-sm font-medium text-gray-300 flex items-center gap-2"
            >
              <span>{l.icon}</span>
              <span>{l.label}</span>
            </Link>
          ))}
          <button onClick={handleLogout} className="px-4 py-2 text-red-400 text-sm text-right">
            تسجيل الخروج
          </button>
        </div>
      )}
    </nav>
  );
}
