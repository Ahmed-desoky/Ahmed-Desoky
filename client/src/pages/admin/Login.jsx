import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(password);
      navigate('/admin');
    } catch (err) {
      setError(err.response?.data?.error || 'خطأ في تسجيل الدخول');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-900 geometric-bg flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="text-gold text-5xl mb-3">☪</div>
          <h1 className="text-2xl font-bold text-white">لوحة إدارة الدار</h1>
          <p className="text-gray-400 text-sm mt-2">أدخل كلمة المرور للدخول</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-navy-800 border border-gold/20 rounded-2xl p-8">
          <div className="mb-5">
            <label className="block text-gold text-sm font-medium mb-2">كلمة المرور</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-navy-900 border border-gold/20 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-gold/60 transition-colors placeholder:text-gray-600"
              required
            />
          </div>

          {error && (
            <div className="mb-4 text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-2">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gold hover:bg-gold-light disabled:opacity-50 text-navy-900 font-bold py-3 rounded-xl transition-colors"
          >
            {loading ? 'جاري الدخول...' : 'دخول'}
          </button>
        </form>
      </div>
    </div>
  );
}
