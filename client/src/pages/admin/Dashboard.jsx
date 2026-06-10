import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import GradeBadge from '../../components/GradeBadge';

const GRADE_SCORE = { excellent: 4, very_good: 3, good: 2, repeat: 1 };
const MONTH_NAMES = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];

function getCurrentMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export default function Dashboard() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const currentMonth = getCurrentMonth();
  const [toggling, setToggling] = useState(null);

  const load = () => {
    api.get('/students').then(r => { setStudents(r.data); setLoading(false); });
  };

  useEffect(() => { load(); }, []);

  const totalStudents = students.length;
  const paidCount = students.filter(s => s.current_month_paid).length;

  const allSessions = students.reduce((acc, s) => acc + (s.sessions_count || 0), 0);

  const settings = { subscription_fee: 200 };
  const [fee, setFee] = useState(200);
  useEffect(() => {
    api.get('/settings').then(r => setFee(Number(r.data.subscription_fee) || 200));
  }, []);

  const expected = totalStudents * fee;
  const collected = paidCount * fee;
  const remaining = expected - collected;

  // Top 5 leaderboard (compute from students sessions)
  const [leaderboard, setLeaderboard] = useState([]);
  useEffect(() => {
    api.get('/public/leaderboard').then(r => setLeaderboard(r.data.slice(0, 5)));
  }, []);

  // Recent sessions
  const [recentSessions, setRecentSessions] = useState([]);
  useEffect(() => {
    api.get('/students').then(async r => {
      const all = r.data;
      const sessions = [];
      for (const s of all.slice(0, 8)) {
        const detail = await api.get(`/students/${s.id}`);
        detail.data.sessions.slice(0, 2).forEach(sess => {
          sessions.push({ ...sess, studentName: s.name });
        });
      }
      sessions.sort((a, b) => b.date.localeCompare(a.date));
      setRecentSessions(sessions.slice(0, 6));
    });
  }, []);

  const togglePayment = async (studentId) => {
    setToggling(studentId);
    await api.put(`/payments/${studentId}/${currentMonth}`);
    setToggling(null);
    load();
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-gold text-xl">جاري التحميل...</div>
    </div>
  );

  const monthLabel = MONTH_NAMES[new Date().getMonth()];

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
      <h1 className="text-2xl font-bold text-white">لوحة المتابعة</h1>

      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'إجمالي الطلاب', value: totalStudents, icon: '👥', color: 'text-blue-400' },
          { label: `مدفوعات ${monthLabel}`, value: `${paidCount}/${totalStudents}`, icon: '💰', color: 'text-green-400' },
          { label: 'إجمالي الجلسات', value: allSessions, icon: '📚', color: 'text-purple-400' },
          { label: 'تقييمات ممتاز', value: '—', icon: '⭐', color: 'text-gold' },
        ].map(card => (
          <div key={card.label} className="bg-navy-800 border border-gold/20 rounded-xl p-4">
            <div className={`text-2xl font-bold ${card.color}`}>{card.value}</div>
            <div className="text-gray-400 text-sm mt-1">{card.label}</div>
          </div>
        ))}
      </div>

      {/* Payment summary */}
      <div className="bg-navy-800 border border-gold/20 rounded-xl p-5">
        <h2 className="text-gold font-semibold mb-4">ملخص المدفوعات — {monthLabel}</h2>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-white font-bold text-xl">{expected.toLocaleString()} ج.م</div>
            <div className="text-gray-400 text-xs mt-1">المتوقع</div>
          </div>
          <div>
            <div className="text-green-400 font-bold text-xl">{collected.toLocaleString()} ج.م</div>
            <div className="text-gray-400 text-xs mt-1">المحصّل</div>
          </div>
          <div>
            <div className="text-red-400 font-bold text-xl">{remaining.toLocaleString()} ج.م</div>
            <div className="text-gray-400 text-xs mt-1">المتبقي</div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Leaderboard */}
        <div className="bg-navy-800 border border-gold/20 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-gold font-semibold">🏆 أفضل الطلاب</h2>
            <Link to="/admin/leaderboard" className="text-gray-400 text-xs hover:text-gold">عرض الكل</Link>
          </div>
          <div className="space-y-2">
            {leaderboard.map((s, i) => (
              <div key={s.id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{['🥇','🥈','🥉','4️⃣','5️⃣'][i]}</span>
                  <Link to={`/admin/students/${s.id}`} className="text-white text-sm hover:text-gold transition-colors">{s.name}</Link>
                </div>
                <span className="text-gold text-sm">{'★'.repeat(Math.round(s.avg))}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent sessions */}
        <div className="bg-navy-800 border border-gold/20 rounded-xl p-5">
          <h2 className="text-gold font-semibold mb-4">📋 آخر الجلسات</h2>
          <div className="space-y-2">
            {recentSessions.map(s => (
              <div key={s.id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                <div>
                  <div className="text-white text-sm">{s.studentName}</div>
                  <div className="text-gray-400 text-xs">{s.surah} · {s.date}</div>
                </div>
                <GradeBadge grade={s.grade} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick payment toggles */}
      <div className="bg-navy-800 border border-gold/20 rounded-xl p-5">
        <h2 className="text-gold font-semibold mb-4">💳 تحديث سريع للمدفوعات — {monthLabel}</h2>
        <div className="flex flex-wrap gap-2">
          {students.map(s => (
            <button
              key={s.id}
              onClick={() => togglePayment(s.id)}
              disabled={toggling === s.id}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
                s.current_month_paid
                  ? 'bg-green-500/20 border-green-500/40 text-green-400 hover:bg-red-500/20 hover:border-red-500/40 hover:text-red-400'
                  : 'bg-red-500/10 border-red-500/30 text-red-400 hover:bg-green-500/20 hover:border-green-500/40 hover:text-green-400'
              }`}
            >
              {toggling === s.id ? '...' : `${s.name.split(' ')[0]} ${s.current_month_paid ? '✓' : '✗'}`}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
