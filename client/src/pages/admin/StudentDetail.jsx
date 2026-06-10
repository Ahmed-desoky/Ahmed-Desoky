import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import GradeBadge from '../../components/GradeBadge';

const GRADE_LABELS = { excellent: 'ممتاز', very_good: 'جيد جداً', good: 'جيد', repeat: 'إعادة' };
const GRADE_COLORS = { excellent: 'bg-green-500', very_good: 'bg-blue-500', good: 'bg-amber-500', repeat: 'bg-red-500' };

function getLast6Months() {
  const months = [];
  const now = new Date();
  for (let i = 0; i < 6; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }
  return months;
}

const MONTH_AR = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];

export default function StudentDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [showSession, setShowSession] = useState(false);
  const [sessionForm, setSessionForm] = useState({ date: new Date().toISOString().split('T')[0], surah: '', grade: '', notes: '' });
  const [saving, setSaving] = useState(false);

  const load = () => api.get(`/students/${id}`).then(r => setData(r.data));
  useEffect(() => { load(); }, [id]);

  const handleAddSession = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      await api.post('/sessions', { ...sessionForm, student_id: id });
      setShowSession(false);
      setSessionForm({ date: new Date().toISOString().split('T')[0], surah: '', grade: '', notes: '' });
      load();
    } finally { setSaving(false); }
  };

  const handleDeleteSession = async (sessionId) => {
    if (!confirm('حذف هذه الجلسة؟')) return;
    await api.delete(`/sessions/${sessionId}`);
    load();
  };

  const handleTogglePayment = async (month) => {
    await api.put(`/payments/${id}/${month}`);
    load();
  };

  if (!data) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-gold text-xl">جاري التحميل...</div>
    </div>
  );

  const months = getLast6Months();
  const paymentMap = {};
  data.payments.forEach(p => { paymentMap[p.month] = p; });

  const gradeMap = {};
  data.gradeStats.forEach(g => { gradeMap[g.grade] = g.count; });

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <Link to="/admin/students" className="text-gray-400 hover:text-gold text-sm transition-colors">← الطلاب</Link>
      </div>

      {/* Student card */}
      <div className="bg-navy-800 border border-gold/20 rounded-2xl p-6 flex flex-wrap gap-6 items-start">
        <div className="w-16 h-16 rounded-full bg-gold/20 border-2 border-gold/40 flex items-center justify-center text-gold font-bold text-2xl">
          {data.avatar_letter}
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold text-white">{data.name}</h1>
          <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-400">
            {data.group_name && <span>📚 {data.group_name}</span>}
            {data.phone && <span dir="ltr">📞 {data.phone}</span>}
            {data.join_date && <span>📅 {data.join_date}</span>}
            {data.age && <span>🎂 {data.age} سنة</span>}
          </div>
        </div>
      </div>

      {/* Grade stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {['excellent', 'very_good', 'good', 'repeat'].map(g => (
          <div key={g} className="bg-navy-800 border border-gold/20 rounded-xl p-4 text-center">
            <div className={`text-2xl font-bold text-white`}>{gradeMap[g] || 0}</div>
            <div className="mt-1"><GradeBadge grade={g} /></div>
          </div>
        ))}
      </div>

      {/* Sessions */}
      <div className="bg-navy-800 border border-gold/20 rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-gold font-semibold">سجل الجلسات ({data.sessions.length})</h2>
          <button
            onClick={() => setShowSession(true)}
            className="bg-gold hover:bg-gold-light text-navy-900 font-bold px-4 py-1.5 rounded-xl text-sm transition-colors"
          >
            + إضافة جلسة
          </button>
        </div>
        {data.sessions.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-8">لا توجد جلسات بعد</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[400px]">
              <thead>
                <tr className="border-b border-gold/10">
                  <th className="py-2 px-3 text-right text-gold text-xs font-semibold">التاريخ</th>
                  <th className="py-2 px-3 text-right text-gold text-xs font-semibold">السورة / الجزء</th>
                  <th className="py-2 px-3 text-right text-gold text-xs font-semibold">التقييم</th>
                  <th className="py-2 px-3 text-right text-gold text-xs font-semibold hidden sm:table-cell">ملاحظات</th>
                  <th className="py-2 px-3"></th>
                </tr>
              </thead>
              <tbody>
                {data.sessions.map(s => (
                  <tr key={s.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="py-2.5 px-3 text-gray-300 text-sm whitespace-nowrap">{s.date}</td>
                    <td className="py-2.5 px-3 text-white text-sm">{s.surah}</td>
                    <td className="py-2.5 px-3"><GradeBadge grade={s.grade} /></td>
                    <td className="py-2.5 px-3 text-gray-400 text-xs hidden sm:table-cell">{s.notes || '—'}</td>
                    <td className="py-2.5 px-3">
                      <button onClick={() => handleDeleteSession(s.id)} className="text-red-400 text-xs hover:text-red-300 transition-colors">حذف</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Payments */}
      <div className="bg-navy-800 border border-gold/20 rounded-2xl p-5">
        <h2 className="text-gold font-semibold mb-4">سجل المدفوعات</h2>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
          {months.map(month => {
            const [y, m] = month.split('-');
            const p = paymentMap[month];
            const isPaid = p?.paid;
            return (
              <button
                key={month}
                onClick={() => handleTogglePayment(month)}
                className={`p-3 rounded-xl border text-center transition-all ${
                  isPaid
                    ? 'bg-green-500/20 border-green-500/40 hover:bg-red-500/20 hover:border-red-500/40'
                    : 'bg-red-500/10 border-red-500/30 hover:bg-green-500/20 hover:border-green-500/40'
                }`}
              >
                <div className={`text-xs font-medium ${isPaid ? 'text-green-400' : 'text-red-400'}`}>
                  {MONTH_AR[Number(m) - 1]}
                </div>
                <div className="text-lg mt-1">{isPaid ? '✓' : '✗'}</div>
                <div className="text-gray-500 text-xs">{y}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Add Session Modal */}
      {showSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-navy-800 border border-gold/20 rounded-2xl w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between p-5 border-b border-gold/20">
              <h3 className="text-white font-bold text-lg">إضافة جلسة تسميع</h3>
              <button onClick={() => setShowSession(false)} className="text-gray-400 hover:text-white text-xl">✕</button>
            </div>
            <form onSubmit={handleAddSession}>
              <div className="p-5 space-y-4">
                <div>
                  <label className="block text-gold text-sm font-medium mb-1.5">التاريخ</label>
                  <input type="date" value={sessionForm.date} onChange={e => setSessionForm(f => ({ ...f, date: e.target.value }))} required
                    className="w-full bg-navy-900 border border-gold/20 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/60 text-sm" />
                </div>
                <div>
                  <label className="block text-gold text-sm font-medium mb-1.5">السورة / الجزء</label>
                  <input value={sessionForm.surah} onChange={e => setSessionForm(f => ({ ...f, surah: e.target.value }))} required placeholder="البقرة ١-٢٠"
                    className="w-full bg-navy-900 border border-gold/20 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/60 text-sm placeholder:text-gray-600" />
                </div>
                <div>
                  <label className="block text-gold text-sm font-medium mb-2">التقييم</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { value: 'excellent', label: 'ممتاز', color: 'border-green-500/50 hover:bg-green-500/20 text-green-400' },
                      { value: 'very_good', label: 'جيد جداً', color: 'border-blue-500/50 hover:bg-blue-500/20 text-blue-400' },
                      { value: 'good', label: 'جيد', color: 'border-amber-500/50 hover:bg-amber-500/20 text-amber-400' },
                      { value: 'repeat', label: 'إعادة', color: 'border-red-500/50 hover:bg-red-500/20 text-red-400' },
                    ].map(opt => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setSessionForm(f => ({ ...f, grade: opt.value }))}
                        className={`py-2.5 rounded-xl border-2 font-semibold text-sm transition-all ${opt.color} ${
                          sessionForm.grade === opt.value ? 'ring-2 ring-gold/40 scale-105' : 'border-opacity-30'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-gold text-sm font-medium mb-1.5">ملاحظات (اختياري)</label>
                  <textarea value={sessionForm.notes} onChange={e => setSessionForm(f => ({ ...f, notes: e.target.value }))} rows={2} placeholder="أي ملاحظات..."
                    className="w-full bg-navy-900 border border-gold/20 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/60 text-sm placeholder:text-gray-600 resize-none" />
                </div>
              </div>
              <div className="p-5 border-t border-gold/10 flex gap-3 justify-end">
                <button type="button" onClick={() => setShowSession(false)} className="px-4 py-2 rounded-lg text-gray-400 hover:text-white text-sm">إلغاء</button>
                <button type="submit" disabled={saving || !sessionForm.grade}
                  className="px-6 py-2 bg-gold hover:bg-gold-light text-navy-900 font-bold rounded-lg text-sm disabled:opacity-50 transition-colors">
                  {saving ? 'جاري الحفظ...' : 'حفظ الجلسة'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
